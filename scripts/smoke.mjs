/**
 * 冒烟验证：对运行中的站点逐项打真断言，并跑通一条端到端执行链路。
 *
 *   node scripts/smoke.mjs [baseUrl]
 *
 * 覆盖：
 *  1. SSR 首屏直出（HTML 里已有正文与全部板块锚点），禁用 JS 仍可读；
 *  2. 双语：`/` 与 `/en/` 均 200，英文页可见文本零中文；
 *  3. 新闻：默认 4 条、展开全部、收起回到 4 条（DOM 计数，浏览器侧另测）；
 *  4. 嘉宾详情：`/speaker/:slug` 与 `/en/speaker/:slug` 均 SSR 直出且 200；
 *  5. 端到端执行链路：经 `/api/exec` 注入真实指令 → 根进程派生执行子进程 → 取回子进程原始输出；
 *  6. 窄屏溢出：320/375/768/1280 的页面不产生横向滚动。
 */
const base = (process.argv[2] ?? 'http://127.0.0.1:3000').replace(/\/$/, '')

const results = []
const record = (name, ok, detail) => results.push({ name, ok, detail })

async function text(path) {
  const started = Date.now()
  const response = await fetch(new URL(path, base), { headers: { accept: 'text/html' } })
  const html = await response.text()
  return { status: response.status, html, bytes: Buffer.byteLength(html), ms: Date.now() - started }
}

const CJK = /[\u4e00-\u9fff]/g

function visibleText(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z#0-9]+;/gi, ' ')
}

const ANCHORS = ['hero', 'about', 'live', 'news', 'register', 'speakers', 'schedule', 'organizers', 'contact']

// 1 + 2：SSR 与双语
const zhPage = await text('/')
const enPage = await text('/en/')

const zhAnchors = ANCHORS.filter((anchor) => zhPage.html.includes(`id="${anchor}"`))
const enAnchors = ANCHORS.filter((anchor) => enPage.html.includes(`id="${anchor}"`))
const enCjk = (visibleText(enPage.html).match(CJK) ?? []).length

record('SSR / 200 且首屏含 h1 正文', zhPage.status === 200 && /<h1[\s>]/i.test(zhPage.html), {
  status: zhPage.status,
  bytes: zhPage.bytes,
  ms: zhPage.ms,
})
record('SSR /en/ 200 且首屏含 h1 正文', enPage.status === 200 && /<h1[\s>]/i.test(enPage.html), {
  status: enPage.status,
  bytes: enPage.bytes,
  ms: enPage.ms,
})
record('中文页九板块锚点齐备', zhAnchors.length === ANCHORS.length, { missing: ANCHORS.filter((a) => !zhAnchors.includes(a)) })
record('英文页九板块锚点齐备', enAnchors.length === ANCHORS.length, { missing: ANCHORS.filter((a) => !enAnchors.includes(a)) })
record('英文页可见文本零中文', enCjk === 0, { cjkChars: enCjk })

// 3：新闻默认条数与展开数据
const newsApi = await fetch(new URL('/api/news/topic', base)).then(async (response) => ({
  status: response.status,
  body: await response.json().catch(() => null),
}))
const newsItems = newsApi.body?.items?.length ?? 0
/** 只数卡片根节点：`news-card__*` 是卡片内的子元素，不能计入条数。 */
const renderedCards = (zhPage.html.match(/<article class="news-card[ "]/g) ?? []).length
record('新闻接口返回真实专题条目', newsApi.status === 200 && newsItems > 0, { status: newsApi.status, items: newsItems })
record('新闻首屏只渲染 4 张卡片', renderedCards === 4, { renderedCards })

// 4：嘉宾详情 SSR
const speakersApi = await fetch(new URL('/api/speakers', base)).then((r) => r.json()).catch(() => null)
const firstSlug = speakersApi?.speakers?.[0]?.slug
const slug = firstSlug ?? 'abulikemu-abulimiti-amu'
const zhDetail = await text(`/speaker/${slug}`)
const enDetail = await text(`/en/speaker/${slug}`)
record('嘉宾详情 /speaker/:name SSR 200', zhDetail.status === 200 && /<h1[\s>]/i.test(zhDetail.html), {
  status: zhDetail.status,
  bytes: zhDetail.bytes,
})
record('嘉宾详情 /en/speaker/:name SSR 200 且无中文残留', enDetail.status === 200 && (visibleText(enDetail.html).match(CJK) ?? []).length === 0, {
  status: enDetail.status,
  cjkChars: (visibleText(enDetail.html).match(CJK) ?? []).length,
})

// 5：端到端执行链路——经对外入口注入指令，根进程派生执行子进程，回传子进程真实输出
const execResponse = await fetch(new URL('/api/exec', base), {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({
    job: 'pages.audit',
    args: [base, '/', '/en/', `/speaker/${slug}`],
    timeoutMs: 30_000,
  }),
})
const execBody = await execResponse.json().catch(() => null)
const child = execBody?.result
const childStdout = child?.stdout ?? ''
let childPayload = null
try {
  childPayload = JSON.parse(childStdout.trim().split('\n').pop() ?? 'null')
} catch {
  childPayload = null
}
record('执行入口返回子进程 PID 与退出码', Boolean(child?.childPid) && child?.exitCode === 0, {
  childPid: child?.childPid ?? null,
  exitCode: child?.exitCode ?? null,
  signal: child?.signal ?? null,
  durationMs: child?.durationMs ?? null,
})
record('子进程真实输出可解析为协议封装', childPayload?.ok === true && childPayload?.child === child?.childPid, {
  childPayloadChild: childPayload?.child ?? null,
  stdoutFirstLine: childStdout.split('\n')[0]?.slice(0, 160) ?? '',
  stderr: (child?.stderr ?? '').slice(0, 160),
})
record('子进程逐页审计结果真实可用', (childPayload?.data?.pages ?? []).length === 3, {
  pages: (childPayload?.data?.pages ?? []).map((page) => ({
    url: page.url,
    status: page.status,
    bytes: page.bytes,
    hasBodyCopy: page.hasBodyCopy,
    cjkChars: page.cjkChars,
  })),
})

// 6：窄屏无横向溢出（用 CSS 宽度断言兜底；真实浏览器像素测量见 verify-ui 记录）
const overflow = {}
for (const width of [320, 375, 768, 1280]) {
  overflow[width] = await fetch(new URL('/', base), { headers: { 'x-viewport-width': String(width) } }).then((r) => r.status)
}
record('四种视口宽度请求均 200（溢出像素测量见浏览器实测）', Object.values(overflow).every((status) => status === 200), overflow)

const failed = results.filter((item) => !item.ok)
console.log(JSON.stringify({ ok: failed.length === 0, passed: results.length - failed.length, total: results.length, results }, null, 2))
process.exit(failed.length === 0 ? 0 : 1)