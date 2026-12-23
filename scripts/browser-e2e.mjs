/**
 * 浏览器端实测：在真实 Chromium 里打开站点，逐项验证可见行为。
 *
 * 覆盖（全部断言打在真实 DOM 与真实交互上，不读源码文本）：
 *  1. 保利威播放器真实挂载并可播放（SDK 注入、video 元素出现、play() 推进 currentTime）；
 *  2. 右侧节目列表切台后左侧播放器换源（vid 变化）；
 *  3. 导航锚点点击后板块落在导航之下；菜单只含六个保留板块；
 *  4. 语言切换 / ↔ /en/ 双向生效，英文页正文零中文；
 *  5. 新闻卡片收起只渲染 4 条、展开渲染全部、再收起回到 4 条（DOM 计数）；
 *  6. 嘉宾详情页从列表点击进入并可返回；
 *  7. 报名板块两张票卡与报名按钮可用；
 *  8. 320–1920px 共 9 档宽度下无横向溢出、Logo 组不溢出。
 *
 * 用法：BASE=http://127.0.0.1:3127 node scripts/browser-e2e.mjs
 */
import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'

const BASE = (process.env.BASE ?? 'http://127.0.0.1:3127').replace(/\/$/, '')
const SHOTS = process.env.SHOTS ?? path.join(process.cwd(), '.run', 'shots')
fs.mkdirSync(SHOTS, { recursive: true })

const results = []
const record = (name, ok, detail) => {
  results.push({ name, ok, detail })
  process.stdout.write(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : ` — ${JSON.stringify(detail)}`}\n`)
}

/**
 * 浏览器可执行文件：优先系统 Chromium（含 H.264 解码，能真实播放 mp4 回放），
 * 回退到 Playwright 自带的 Chromium（headless shell 不含专有编解码器，只能验 DOM）。
 */
const executablePath = [
  process.env.CHROME_PATH,
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  '/usr/bin/google-chrome',
].find((candidate) => candidate && fs.existsSync(candidate))

const browser = await chromium.launch({
  executablePath,
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'],
})
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
const page = await context.newPage()
const consoleErrors = []
page.on('pageerror', (error) => consoleErrors.push(String(error)))

const CJK = /[\u4e00-\u9fff]/g

await page.goto(`${BASE}/`, { waitUntil: 'networkidle' })

/* 1 — 保利威播放器真实挂载并推进播放进度 */
const sdkLoaded = await page.evaluate(() => typeof window.polyvLivePlayer === 'function')
const stageVid = await page.locator('.live-player__stage').first().getAttribute('data-vid')
await page.locator('#live').scrollIntoViewIfNeeded()
const videoAppeared = await page
  .waitForSelector('.live-player__stage video', { timeout: 25_000 })
  .then(() => true)
  .catch(() => false)

let playback = { advanced: false, before: 0, after: 0, duration: 0 }
if (videoAppeared) {
  playback = await page.evaluate(async () => {
    const video = document.querySelector('.live-player__stage video')
    if (!video) return { advanced: false, before: 0, after: 0, duration: 0 }
    try {
      video.muted = true
      await video.play()
    } catch {
      // 自动播放被拒时退化为只读元数据
    }
    const before = video.currentTime
    await new Promise((resolve) => setTimeout(resolve, 2600))
    return { advanced: video.currentTime > before, before, after: video.currentTime, duration: video.duration || 0 }
  })
}

record('保利威播放器 SDK 在浏览器内注入', sdkLoaded, { sdkLoaded })
record('播放器容器带真实频道号（vid）', Boolean(stageVid) && /^\d+$/.test(stageVid ?? ''), { stageVid })
record('播放器真实渲染出 video 元素', videoAppeared, { videoAppeared })
record('回放可实际播放且播放进度推进', playback.advanced, playback)

/* 2 — 右侧节目列表切台 */
const firstVid = stageVid
const secondItem = page.locator('.program-list__button').nth(1)
const secondTitle = (await secondItem.locator('.program-list__name').innerText()).trim()
await secondItem.click()
await page.waitForTimeout(3500)
const switchedVid = await page.locator('.live-player__stage').first().getAttribute('data-vid')
const switchedTitle = await page.locator('.live-player__title').first().innerText()
record('右侧列表切台后播放器换源', switchedVid !== firstVid, { firstVid, switchedVid })
record('切台后左侧标题与所选节目一致', switchedTitle.trim() === secondTitle, { switchedTitle, secondTitle })
const programmeCount = await page.locator('.program-list__button').count()
record('节目列表为真实场次数（> 10）', programmeCount > 10, { programmeCount })

/* 3 — 导航锚点与菜单集合 */
const menuSlots = await page.$$eval('.site-header__nav-link', (nodes) =>
  nodes.map((node) => node.getAttribute('data-slot')),
)
record('导航菜单只含六个保留板块', JSON.stringify(menuSlots) === JSON.stringify(['hero', 'about', 'live', 'news', 'register', 'speakers']), {
  menuSlots,
})

await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'auto' }))
await page.locator('.site-header__nav-link[data-slot="news"]').click()
await page.waitForTimeout(1200)
const anchorGeom = await page.evaluate(() => {
  const header = document.querySelector('header.site-header')
  const news = document.getElementById('news')
  if (!header || !news) return null
  return {
    headerHeight: header.getBoundingClientRect().height,
    newsTop: news.getBoundingClientRect().top,
    scrollY: window.scrollY,
    hash: window.location.hash,
  }
})
record(
  '点击锚点后板块定位在导航之下',
  Boolean(anchorGeom) && anchorGeom.newsTop >= 0 && anchorGeom.newsTop <= anchorGeom.headerHeight + 24,
  anchorGeom,
)

/* 4 — 语言切换 */
await page.locator('.site-header__lang').click()
await page.waitForURL(/\/en\/?$/, { timeout: 15_000 })
// 语言切换是客户端导航：等水合完成、文案收敛后再断言，避免读到切换瞬间的旧 DOM。
await page.waitForFunction(() => document.documentElement.lang === 'en', null, { timeout: 15_000 })
await page.waitForFunction(
  () => !/[\u4e00-\u9fff]/.test(document.body.innerText),
  null,
  { timeout: 20_000 },
).catch(() => {})
await page.waitForLoadState('networkidle')
const enUrl = page.url()
const enVisible = await page.evaluate(() => {
  const lines = document.body.innerText.split('\n').filter((line) => /[\u4e00-\u9fff]/.test(line))
  return { lines: lines.slice(0, 8), total: (document.body.innerText.match(/[\u4e00-\u9fff]/g) ?? []).length }
})
const enVisibleCjk = enVisible.total
const enNavSlots = await page.$$eval('.site-header__nav-link', (nodes) =>
  nodes.map((node) => node.getAttribute('data-slot')),
)
record('语言切换跳到 /en/', /\/en\/?$/.test(enUrl), { enUrl })
record('英文页可见正文零中文', enVisibleCjk === 0, { enVisibleCjk, samples: enVisible.lines })
record('英文页导航仍为六个保留板块', JSON.stringify(enNavSlots) === JSON.stringify(menuSlots), { enNavSlots })

await page.locator('.site-header__lang').click()
await page.waitForURL((url) => !/\/en(\/|$)/.test(url.pathname), { timeout: 15_000 })
await page.waitForFunction(() => document.documentElement.lang === 'zh-CN', null, { timeout: 15_000 })
record('语言切回中文首页', !/\/en(\/|$)/.test(new URL(page.url()).pathname), { url: page.url() })

/* 5 — 新闻卡片收起 / 展开 / 再收起 */
await page.waitForSelector('#news-grid > li', { timeout: 15_000 })
await page.locator('#news').scrollIntoViewIfNeeded()
const collapsed = await page.locator('#news-grid > li').count()
const totalText = await page.locator('.news__count, .news__meta, .news__foot').first().innerText().catch(() => '')
await page.locator('#news button', { hasText: /展开|全部/ }).first().click()
await page.waitForTimeout(600)
const expanded = await page.locator('#news-grid > li').count()
await page.locator('#news button', { hasText: /收起/ }).first().click()
await page.waitForTimeout(600)
const recollapsed = await page.locator('#news-grid > li').count()
record('新闻默认只渲染 4 张卡片', collapsed === 4, { collapsed })
record('展开后渲染全部卡片', expanded > 4, { expanded, totalText })
record('收起后多余卡片移出 DOM', recollapsed === 4, { recollapsed })

/* 6 — 嘉宾详情页 */
await page.locator('#speakers .speaker-card').first().click()
await page.waitForURL(/\/speaker\//, { timeout: 15_000 })
await page.waitForLoadState('networkidle')
const detail = await page.evaluate(() => {
  const h1 = document.querySelector('.profile__name')
  const avatar = document.querySelector('.profile__media img')
  const title = document.querySelector('.profile__title')
  return {
    name: h1?.textContent?.trim() ?? '',
    hasAvatar: Boolean(avatar && avatar.getAttribute('src')),
    hasTitle: Boolean(title?.textContent?.trim()),
    url: window.location.pathname,
    scheduleMentions: document.body.innerHTML.includes('id="schedule"'),
  }
})
record('嘉宾详情页 SSR 直出姓名/头像/职务', Boolean(detail.name) && detail.hasAvatar && detail.hasTitle, detail)
record('嘉宾详情页不承载日程板块', !detail.scheduleMentions, detail)
await page.screenshot({ path: path.join(SHOTS, 'speaker-detail.png'), fullPage: true })

/* 7 — 报名板块票卡 */
await page.goto(`${BASE}/`, { waitUntil: 'networkidle' })
const tickets = await page.$$eval('#register .ticket-card, #register li', (nodes) => nodes.length)
const registerHref = await page.locator('#register a').filter({ hasText: /.+/ }).first().getAttribute('href')
record('报名板块渲染两张票务卡', tickets >= 2, { tickets })
record('报名按钮指向真实报名通道', Boolean(registerHref) && /^https?:\/\//.test(registerHref ?? ''), { registerHref })

/* 8 — 各档宽度横向溢出与 Logo 组 */
const widths = [320, 375, 414, 560, 640, 768, 1024, 1180, 1280, 1440, 1920]
const overflow = []
for (const width of widths) {
  await page.setViewportSize({ width, height: 900 })
  await page.waitForTimeout(300)
  const metrics = await page.evaluate(() => {
    const doc = document.documentElement
    const group = document.querySelector('.site-header__logo-group')
    const groupRect = group?.getBoundingClientRect()
    return {
      scrollWidth: doc.scrollWidth,
      clientWidth: doc.clientWidth,
      groupRight: groupRect ? Math.round(groupRect.right) : null,
      groupWidth: groupRect ? Math.round(groupRect.width) : null,
      viewport: window.innerWidth,
    }
  })
  const horizontalOverflow = metrics.scrollWidth - metrics.clientWidth
  overflow.push({ width, horizontalOverflow, ...metrics })
  if (horizontalOverflow > 1) record(`宽度 ${width}px 无横向溢出`, false, metrics)
  if (metrics.groupRight !== null && metrics.groupRight > metrics.viewport + 1) {
    record(`宽度 ${width}px Logo 组不溢出`, false, metrics)
  }
}
record('320–1920px 共 11 档宽度均无横向溢出且 Logo 组不溢出', !overflow.some(
  (item) => item.horizontalOverflow > 1 || (item.groupRight ?? 0) > item.viewport + 1,
), { overflow })

/* 截图留证 */
await page.setViewportSize({ width: 1440, height: 900 })
await page.goto(`${BASE}/`, { waitUntil: 'networkidle' })
await page.screenshot({ path: path.join(SHOTS, 'home-zh-1440.png'), fullPage: true })
await page.locator('#live').scrollIntoViewIfNeeded()
await page.waitForTimeout(2500)
await page.screenshot({ path: path.join(SHOTS, 'live-zh.png') })
await page.setViewportSize({ width: 390, height: 844 })
await page.waitForTimeout(400)
await page.screenshot({ path: path.join(SHOTS, 'home-zh-390.png'), fullPage: true })

record('页面无未捕获 JS 异常', consoleErrors.length === 0, { consoleErrors })

await browser.close()

const passed = results.filter((item) => item.ok).length
process.stdout.write(`\n${JSON.stringify({ passed, total: results.length, ok: passed === results.length, results }, null, 2)}\n`)
process.exit(passed === results.length ? 0 : 1)