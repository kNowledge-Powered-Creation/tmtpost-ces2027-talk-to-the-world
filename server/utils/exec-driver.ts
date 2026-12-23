/**
 * 执行驱动：把一条执行指令交给真实子进程运行，并把子进程的真实输出回收成协议封装。
 *
 * 安全边界（刻意收窄）：
 * - 不接受自由命令行字符串，只接受已登记的任务名 + 参数数组，永不经过 shell；
 * - 子进程以固定解释器 + 固定入口脚本启动，参数经 JSON 传入；
 * - 超时即杀掉整个子进程组，避免僵留。
 *
 * 协议：POST /api/exec
 *   请求  { "job": "pages.audit", "args": ["http://127.0.0.1:3000"], "timeoutMs": 30000 }
 *   响应  { ok, job, childPid, exitCode, signal, startedAt, durationMs, stdout, stderr }
 *
 * 子进程入口的定位：构建产物（`.output/`）交付到任意机器上都必须能跑，因此入口脚本
 * 由构建钩子随之拷贝到 `.output/server/workers/`，运行时自模块所在目录向上查找
 * `server/workers/executor.mjs`；源码树里直接运行时命中工程根的同名路径。
 */
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { dirname, join, resolve } from 'node:path'
import { existsSync } from 'node:fs'

export interface ExecJobRequest {
  job?: string
  args?: unknown
  timeoutMs?: unknown
}

export interface ExecJobResult {
  ok: boolean
  job: string
  args: string[]
  childPid: number | null
  exitCode: number | null
  signal: string | null
  startedAt: string
  durationMs: number
  stdout: string
  stderr: string
  error?: string
}

/** 已登记任务：名字 → 说明。未登记的名字一律拒绝，避免变成任意命令执行口。 */
export const REGISTERED_JOBS: Readonly<Record<string, string>> = Object.freeze({
  'pages.audit': '逐页拉取站点页面，回报状态码、字节数、首屏是否直出、英文页中文残留数',
  echo: '回显参数，用于验证执行链路本身',
})

const DEFAULT_TIMEOUT_MS = 30_000
const MAX_TIMEOUT_MS = 120_000
const MAX_OUTPUT_BYTES = 512 * 1024

const WORKER_RELATIVE = join('server', 'workers', 'executor.mjs')

/**
 * 自当前模块所在目录逐级向上查找执行子进程入口：
 * 源码运行时命中 `<工程根>/server/workers/executor.mjs`；
 * 打包运行（Nitro 把本模块放进 `.output/server/chunks/...`）时命中
 * `.output/server/workers/executor.mjs`（由 `nuxt.config.ts` 的构建钩子拷贝）。
 */
function resolveWorkerEntry(): string {
  const fromCwd = resolve(process.cwd(), WORKER_RELATIVE)
  if (existsSync(fromCwd)) return fromCwd

  let dir = dirname(fileURLToPath(import.meta.url))
  for (let depth = 0; depth < 8; depth += 1) {
    const candidate = join(dir, WORKER_RELATIVE)
    if (existsSync(candidate)) return candidate
    const parent = dirname(dir)
    if (parent === dir) break
    dir = parent
  }
  // 找不到时返回预期路径：spawn 会以 ENOENT 失败并把原因写进 stderr，不会静默成功。
  return fromCwd
}

export async function runExecJob(job: string, args: string[], timeoutMs: number): Promise<ExecJobResult> {
  const startedAt = new Date()
  const startedMs = Date.now()

  const result: ExecJobResult = {
    ok: false,
    job,
    args,
    childPid: null,
    exitCode: null,
    signal: null,
    startedAt: startedAt.toISOString(),
    durationMs: 0,
    stdout: '',
    stderr: '',
  }

  if (!REGISTERED_JOBS[job]) {
    result.error = `unknown job: ${job}`
    result.durationMs = Date.now() - startedMs
    return result
  }

  const bounded = Number.isFinite(timeoutMs) && timeoutMs > 0 ? Math.min(timeoutMs, MAX_TIMEOUT_MS) : DEFAULT_TIMEOUT_MS

  const child = spawn(process.execPath, [resolveWorkerEntry(), JSON.stringify({ job, args })], {
    cwd: process.cwd(),
    stdio: ['ignore', 'pipe', 'pipe'],
    // 独立进程组：超时时整组回收，不留孙进程
    detached: true,
    env: { ...process.env, NODE_ENV: process.env.NODE_ENV ?? 'production' },
  })

  result.childPid = child.pid ?? null

  const collect = (stream: NodeJS.ReadableStream, key: 'stdout' | 'stderr') => {
    stream.setEncoding('utf8')
    stream.on('data', (chunk: string) => {
      if (result[key].length < MAX_OUTPUT_BYTES) result[key] += chunk
    })
  }
  collect(child.stdout, 'stdout')
  collect(child.stderr, 'stderr')

  const timer = setTimeout(() => {
    result.error = `timeout after ${bounded}ms`
    if (child.pid) {
      try {
        process.kill(-child.pid, 'SIGKILL')
      } catch {
        child.kill('SIGKILL')
      }
    }
  }, bounded)

  const closed = await new Promise<{ code: number | null; signal: NodeJS.Signals | null }>((resolveClose) => {
    child.on('error', (error: Error) => {
      result.error = error.message
      resolveClose({ code: null, signal: null })
    })
    child.on('close', (code, signal) => resolveClose({ code, signal }))
  })

  clearTimeout(timer)
  result.exitCode = closed.code
  result.signal = closed.signal ?? null
  result.durationMs = Date.now() - startedMs
  result.ok = closed.code === 0 && !result.error
  return result
}