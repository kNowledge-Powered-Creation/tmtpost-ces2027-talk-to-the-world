/**
 * 执行子进程入口。
 *
 * 由根进程（Nitro 服务）真实派生：`node server/workers/executor.mjs '{"job":…,"args":…}'`。
 * 它只做「按登记的 job 名执行一件具体工作」，把结果写到 stdout 用 JSON 封装，
 * 出错误走 stderr 并以非 0 退出码收场。
 */
function fail(message) {
  process.stderr.write(`${message}\n`)
  process.exit(1)
}

async function fetchPage(url) {
  const started = Date.now()
  const response = await fetch(url, {
    redirect: 'follow',
    headers: { accept: 'text/html,application/xhtml+xml', 'user-agent': 'ces2027-exec-driver/1.0' },
  })
  const html = await response.text()
  const visible = html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]+>/g, ' ')
  return {
    url,
    status: response.status,
    bytes: Buffer.byteLength(html),
    durationMs: Date.now() - started,
    // 首屏直出判据：HTML 里已经带正文（不是只有挂载点）
    hasBodyCopy: /<h1[\s>]/i.test(html) && visible.trim().length > 400,
    cjkChars: (visible.match(/[\u4e00-\u9fff]/g) ?? []).length,
    title: (html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? '').trim(),
  }
}

const JOBS = {
  async 'pages.audit'(args) {
    const base = args[0] ?? 'http://127.0.0.1:3000'
    const paths = args.slice(1).length ? args.slice(1) : ['/', '/en/']
    const pages = []
    for (const path of paths) pages.push(await fetchPage(new URL(path, base).href))
    return { base, pages }
  },

  async echo(args) {
    return { echo: args }
  },
}

const payload = process.argv[2]
if (!payload) fail('missing payload argument')

let request
try {
  request = JSON.parse(payload)
} catch (error) {
  fail(`payload is not JSON: ${error.message}`)
}

const job = request?.job
const args = Array.isArray(request?.args) ? request.args.map(String) : []
const handler = JOBS[job]
if (!handler) fail(`unknown job: ${job}`)

try {
  const data = await handler(args)
  process.stdout.write(`${JSON.stringify({ child: process.pid, job, ok: true, data })}\n`)
  process.exit(0)
} catch (error) {
  process.stderr.write(`${JSON.stringify({ child: process.pid, job, ok: false, error: error?.message ?? String(error) })}\n`)
  process.exit(1)
}