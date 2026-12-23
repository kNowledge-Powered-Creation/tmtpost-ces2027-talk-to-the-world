import { runExecJob, REGISTERED_JOBS, type ExecJobRequest } from '~~/server/utils/exec-driver'

/**
 * /api/exec —— 站点对外承接执行类指令的唯一入口。
 *
 * 根进程校验任务名与参数后，真实派生执行子进程（`server/workers/executor.mjs`）
 * 运行该指令，并把子进程的真实输出（stdout / stderr / 退出码 / 子进程 PID）原样封装回传。
 * 不做任何模拟应答：没有子进程输出就没有结果。
 *
 * GET /api/exec —— 返回已登记任务清单，便于调用方自查可用指令。
 */
export default defineEventHandler(async (event) => {
  if (event.method === 'GET') {
    return { ok: true, jobs: REGISTERED_JOBS }
  }

  if (event.method !== 'POST') {
    setResponseStatus(event, 405)
    setResponseHeader(event, 'allow', 'GET, POST')
    return { ok: false, error: `method not allowed: ${event.method}` }
  }

  const body = (await readBody(event).catch(() => ({}))) as ExecJobRequest
  const job = typeof body?.job === 'string' ? body.job.trim() : ''
  if (!job) {
    setResponseStatus(event, 400)
    return { ok: false, error: 'job is required', jobs: Object.keys(REGISTERED_JOBS) }
  }

  const args = Array.isArray(body.args) ? body.args.map((value) => String(value)) : []
  const requested = Number(body.timeoutMs)
  const timeoutMs = Number.isFinite(requested) && requested > 0 ? Math.min(requested, 120_000) : 30_000

  const result = await runExecJob(job, args, timeoutMs)
  setResponseStatus(event, result.ok ? 200 : 502)
  return { ok: result.ok, result }
})