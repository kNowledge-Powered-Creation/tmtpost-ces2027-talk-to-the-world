/**
 * 交付截图：在真实浏览器里逐板块取图，作为交付目录中的验收截图。
 *
 * 用法：BASE=http://127.0.0.1:3000 SHOTS=<输出目录> node scripts/capture-shots.mjs
 */
import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'

const BASE = (process.env.BASE ?? 'http://127.0.0.1:3000').replace(/\/$/, '')
const SHOTS = process.env.SHOTS ?? path.join(process.cwd(), '.run', 'shots')
fs.mkdirSync(SHOTS, { recursive: true })

const executablePath = [process.env.CHROME_PATH, '/usr/bin/chromium', '/usr/bin/chromium-browser']
  .find((candidate) => candidate && fs.existsSync(candidate))

const browser = await chromium.launch({ executablePath, args: ['--no-sandbox', '--disable-dev-shm-usage'] })
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 })
const page = await context.newPage()

const shot = async (name, options = {}) => {
  const file = path.join(SHOTS, `${name}.jpg`)
  await page.screenshot({ path: file, type: 'jpeg', quality: 88, ...options })
  process.stdout.write(`${file}\n`)
}

const settle = async (ms = 1400) => page.waitForTimeout(ms)

/* 中文首页整页 */
await page.goto(`${BASE}/`, { waitUntil: 'networkidle' })
await settle(2500)
await shot('01_中文首页整页', { fullPage: true })

/* 英文首页整页 */
await page.goto(`${BASE}/en/`, { waitUntil: 'networkidle' })
await settle(2500)
await shot('02_英文首页整页', { fullPage: true })

/* 逐板块特写（中文） */
await page.goto(`${BASE}/`, { waitUntil: 'networkidle' })
await settle(2000)
const sections = [
  ['03_主视觉板块', 'hero'],
  ['04_关于大会板块', 'about'],
  ['05_直播板块', 'live'],
  ['06_新闻板块', 'news'],
  ['07_报名板块', 'register'],
  ['08_嘉宾板块', 'speakers'],
  ['09_日程板块', 'schedule'],
  ['10_主办单位板块', 'organizers'],
  ['11_联系我们板块', 'contact'],
]
for (const [name, anchor] of sections) {
  const target = page.locator(`#${anchor}`)
  await target.scrollIntoViewIfNeeded()
  await settle(1800)
  await target.screenshot({ path: path.join(SHOTS, `${name}.jpg`), type: 'jpeg', quality: 88 })
  process.stdout.write(`${path.join(SHOTS, `${name}.jpg`)}\n`)
}

/* 直播板块特写（英文，含保利威播放器英文皮肤） */
await page.goto(`${BASE}/en/`, { waitUntil: 'networkidle' })
await settle(2000)
const liveEn = page.locator('#live')
await liveEn.scrollIntoViewIfNeeded()
await settle(2500)
await liveEn.screenshot({ path: path.join(SHOTS, '12_直播板块英文.jpg'), type: 'jpeg', quality: 88 })
process.stdout.write(`${path.join(SHOTS, '12_直播板块英文.jpg')}\n`)

/* 嘉宾详情页（中英各一张） */
await page.goto(`${BASE}/speaker/liping-ma`, { waitUntil: 'networkidle' })
await settle(1200)
await shot('13_嘉宾详情页中文', { fullPage: true })
await page.goto(`${BASE}/en/speaker/liping-ma`, { waitUntil: 'networkidle' })
await settle(1200)
await shot('14_嘉宾详情页英文', { fullPage: true })

/* 手机端：整页、首屏、菜单展开 */
await page.setViewportSize({ width: 390, height: 844 })
await page.goto(`${BASE}/`, { waitUntil: 'networkidle' })
// 整页截图会改变滚动位置：首屏与菜单图前先回到顶部。
await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'auto' }))
await settle(2200)
await shot('15_手机端首页整页', { fullPage: true })
await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'auto' }))
await settle(800)
await shot('16_手机端首屏')
await page.locator('.site-header__menu-btn').click()
await settle(600)
await shot('17_手机端菜单展开')

await browser.close()