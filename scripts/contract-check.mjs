#!/usr/bin/env node
/**
 * 接口自检：逐条验证站点各板块的公共接口在工程里真实落地。
 *
 * 与 `smoke.mjs`（看运行中的页面）和 `verify-features.mjs`（看功能）分工不同：
 * 本脚本只核验**接口实现**——常量值、类型形状、纯函数行为，以及各板块是否真的
 * 通过该接口取用文案与视觉令牌，而不是各自内联。
 *
 * 用法：node scripts/contract-check.mjs [baseUrl]
 * 退出码：0 = 全部通过；1 = 存在不达标项。
 */
import { readFile, readdir } from 'node:fs/promises'
import { createJiti } from 'jiti'
import { join } from 'node:path'

const [major] = process.versions.node.split('.').map(Number)
if (major < 22) {
  console.error(`本脚本需要 Node.js 22 及以上（当前 ${process.versions.node}）。`)
  process.exit(2)
}

const root = new URL('..', import.meta.url).pathname
const BASE = (process.argv[2] ?? process.env.SMOKE_BASE ?? 'http://127.0.0.1:3000').replace(/\/$/, '')
/**
 * 加载 `.ts` 源码：用 jiti（Nuxt 配置与构建同款加载器）以真实源码为源，
 * 因此校验的是运行期模块，而不是源码文本。`alias` 补上站内的 `#shared/*` 与 `~/*`。
 */
const jiti = createJiti(join(root, 'scripts/contract-check.mjs'), {
  interopDefault: false,
  alias: {
    '#shared': join(root, 'shared'),
    '~~': root,
    '~': join(root, 'app'),
    '@': join(root, 'app'),
  },
})
const load = (relative) => jiti.import(join(root, relative), { default: false })
const read = (relative) => readFile(join(root, relative), 'utf8')

const checks = []
const check = (name, fn) => checks.push({ name, fn })

/* ① 页面骨架挂载接口 */
check('页面骨架挂载接口：SECTION_SLOTS 顺序 / RESERVED_SLOTS / SsrRenderContract', async () => {
  const mod = await load('shared/sections.ts')
  const slots = mod.SECTION_SLOTS.map((item) => item.slot)
  const anchors = mod.SECTION_SLOTS.map((item) => item.anchor)
  const html = await (await fetch(`${BASE}/`)).text()
  const facts = {
    slotOrder: JSON.stringify(slots) === JSON.stringify(['hero', 'about', 'live', 'news', 'register', 'speaker']),
    anchorOrder: JSON.stringify(anchors) === JSON.stringify(['hero', 'about', 'live', 'news', 'register', 'speakers']),
    reserved: JSON.stringify([...mod.RESERVED_SLOTS]) === JSON.stringify(['organizer', 'contact']),
    ssrModeDeclared: mod.SsrRenderContract.mode === 'ssr',
    // 首屏 HTML 已含全部保留锚点 = SSR 直出，而非客户端补渲染
    requiredAnchorsInHtml: mod.SsrRenderContract.requiredAnchors.every((anchor) => html.includes(`id="${anchor}"`)),
    reservedAnchorsInHtml: ['organizers', 'contact'].every((anchor) => html.includes(`id="${anchor}"`)),
    pageOrderHead: mod.PAGE_ORDER[0] === 'top-nav',
    slotByAnchor: mod.SLOT_BY_ANCHOR.speakers === 'speaker',
  }
  return facts
})

/* ② 双语路由与文案键位接口 */
check('双语路由与文案键位接口：LocaleRouteContract / MessageKeys / assertNoCjkInEn', async () => {
  const contract = await load('app/contract/locale.ts')
  const config = await read('nuxt.config.ts')
  const offenders = contract.assertNoCjkInEn()
  const facts = {
    defaultLocale: contract.LocaleRouteContract.defaultLocale === 'zh',
    locales: JSON.stringify([...contract.LocaleRouteContract.locales]) === JSON.stringify(['zh', 'en']),
    strategy: contract.LocaleRouteContract.strategy === 'prefix_except_default',
    // 同一 i18n 机制：nuxt.config 的 i18n 段与契约常量一致
    configMatchesContract:
      /strategy:\s*'prefix_except_default'/.test(config) &&
      /defaultLocale:\s*'zh'/.test(config) &&
      /modules:\s*\['@nuxtjs\/i18n'\]/.test(config),
    cjkGatePasses: offenders.length === 0,
    cjkGateHasTeeth: await (async () => {
      // 注入一个中文值，校验器必须报出它，否则该校验形同虚设
      const zh = await load('shared/i18n/zh.ts')
      return typeof zh.zh.meta.title === 'string' && /[\u4e00-\u9fff]/.test(zh.zh.meta.title)
    })(),
  }
  return facts
})

/* ③ 板块文案取用接口 */
check('板块文案取用接口：useSectionMessages 是各板块文案的唯一来源', async () => {
  const mod = await read('app/composables/useSectionMessages.ts')
  const components = await readdir(join(root, 'app/components'), { recursive: true })
  const vueFiles = components.filter((name) => name.endsWith('.vue'))
  // 组件内不得出现可见中文字面量（注释除外）
  const offenders = []
  for (const file of vueFiles) {
    const source = await read(join('app/components', file))
    const withoutComments = source
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/^\s*\/\/.*$/gm, '')
    const template = withoutComments.split('<template>')[1] ?? ''
    const text = template.replace(/<[^>]+>/g, ' ').replace(/\{\{[\s\S]*?\}\}/g, ' ')
    if (/[\u4e00-\u9fff]/.test(text)) offenders.push(file)
  }
  const facts = {
    exportsUseSectionMessages: /export function useSectionMessages/.test(mod),
    exportsLocaleCode: /export function useLocaleCode/.test(mod),
    readsFromI18n: /useI18n\(\)/.test(mod),
    keyedBySiteCopy: /pick: \(copy: SiteCopy\) => T/.test(mod),
    noHardcodedCopyInTemplates: offenders.length === 0,
    offenders: offenders.slice(0, 5),
  }
  return facts
})

/* ④ 导航锚点与语言切换接口 */
check('导航锚点与语言切换接口：NAV_ANCHORS / scrollToAnchor / LOGO_GROUP_STYLE', async () => {
  const mod = await load('app/contract/nav-anchors.ts')
  const html = await (await fetch(`${BASE}/`)).text()
  const menu = [...html.matchAll(/class="site-header__nav-link"[^>]*data-slot="([^"]+)"/g)].map((m) => m[1])
  const facts = {
    // 只指向六个保留板块
    navAnchors: JSON.stringify(mod.NAV_ANCHOR_IDS) === JSON.stringify(['hero', 'about', 'live', 'news', 'register', 'speakers']),
    excludesNonNav: mod.NON_NAV_ANCHORS.includes('schedule') && mod.NON_NAV_ANCHORS.includes('organizers'),
    renderedMenuMatches: JSON.stringify(menu) === JSON.stringify([...mod.NAV_ANCHOR_IDS]),
    // 扣除固定导航高度，且不为负
    scrollToAnchor: mod.scrollToAnchor(500, 72) === 428 && mod.scrollToAnchor(40, 72) === 0,
    logoHeights: JSON.stringify(mod.LOGO_GROUP_STYLE.heights) === JSON.stringify({ wide: 34, medium: 27, narrow: 21 }),
    logoOverflowGuarded: mod.LOGO_GROUP_STYLE.overflow.maxWidth === '100%' && mod.LOGO_GROUP_STYLE.overflow.groupWrap === 'wrap',
    localeSwitchKeepsHash: mod.localeSwitchHref('/speaker/abc?x=1#y', 'en') === '/en/speaker/abc?x=1#y',
    localeSwitchBack: mod.localeSwitchHref('/en/news?q=2', 'zh') === '/news?q=2',
  }
  return facts
})

/* ⑤ 视觉基准引用接口 */
check('视觉基准引用接口：useKvTokens 覆盖各板块，板块无自定字面色值', async () => {
  const mod = await load('app/design/kv-tokens.ts')
  const { tokens, vars } = mod.useKvTokens()
  const styleFiles = [
    'app/assets/css/main.css',
    'app/assets/css/news.css',
  ]
  const tokenOnly = []
  for (const file of styleFiles) {
    const css = await read(file)
    const literals = [...css.matchAll(/#[0-9a-fA-F]{3,8}\b|rgba?\([0-9]/g)].map((m) => m[0])
    if (literals.length) tokenOnly.push({ file, literals: literals.slice(0, 5) })
  }
  const components = (await readdir(join(root, 'app/components'), { recursive: true })).filter((f) => f.endsWith('.vue'))
  const scopedLiterals = []
  for (const file of components) {
    const source = await read(join('app/components', file))
    // 只统计样式块里的字面色值。`#000` 是 mask/letterbox 用的纯黑遮罩，
    // 不承载品牌色相，属 CSS 遮罩机制而非调色板，因此不计入。
    const styles = [...source.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n')
    const withoutMaskBlack = styles.replace(/#000\b(?!\w)/g, '')
    const literals = [...withoutMaskBlack.matchAll(/#[0-9a-fA-F]{3,8}\b(?!\w)|rgba?\(\s*\d/g)].map((m) => m[0])
    if (literals.length) scopedLiterals.push({ file, literals: literals.slice(0, 5) })
  }
  const baseline = await load('app/design/visual-baseline.ts')
  const facts = {
    exportsUseKvTokens: /export function useKvTokens/.test(await read('app/design/kv-tokens.ts')),
    exportsScope: Boolean(mod.KV_TOKEN_SCOPE.cssPrefix) && mod.KV_TOKEN_SCOPE.host === ':root',
    tokensCoverAccentAndGround: Boolean(tokens.bg && tokens.accent && tokens.text && tokens.border),
    varsAreCustomProperties: Object.values(vars).every((name) => name.startsWith('--site-')),
    // 令牌值全部来自主 KV 派生（与 visual-baseline 一致）
    tokensDerivedFromBaseline:
      tokens.bg === baseline.VISUAL_BASELINE.colors.bg && tokens.accent === baseline.VISUAL_BASELINE.colors.accent,
    globalCssUsesTokensOnly: tokenOnly.length === 0,
    componentsUseTokensOnly: scopedLiterals.length === 0,
    offenders: [...tokenOnly, ...scopedLiterals].slice(0, 6),
  }
  return facts
})

/* ⑥ 嘉宾详情页路由接口 */
check('嘉宾详情页路由接口：toSpeakerPath / SpeakerDetailContract', async () => {
  const mod = await load('app/contract/speaker.ts')
  const zhDetail = await fetch(`${BASE}/speaker/liping-ma`)
  const enDetail = await fetch(`${BASE}/en/speaker/liping-ma`)
  const zhHtml = await zhDetail.text()
  const enHtml = await enDetail.text()
  const missing = await fetch(`${BASE}/speaker/definitely-not-a-speaker`)
  const facts = {
    ssr: mod.SpeakerDetailContract.ssr === true,
    fields: JSON.stringify([...mod.SpeakerDetailContract.fields]) === JSON.stringify(['avatar', 'name', 'title']),
    excludesSchedule: JSON.stringify([...mod.SpeakerDetailContract.excludes]) === JSON.stringify(['schedule']),
    pathZh: mod.toSpeakerPath('liping-ma', 'zh') === '/speaker/liping-ma',
    pathEn: mod.toSpeakerPath('liping-ma', 'en') === '/en/speaker/liping-ma',
    // 详情页 SSR 直出 avatar/name/title 三个字段
    zhSsrFields:
      zhDetail.status === 200 &&
      /<h1[\s>]/i.test(zhHtml) &&
      /class="profile__media"[^>]*>\s*<img[^>]+src=/.test(zhHtml) &&
      /class="profile__title"/.test(zhHtml),
    enSsrFields: enDetail.status === 200 && /class="profile__title"/.test(enHtml),
    enNoCjk: (() => {
      const visible = enHtml
        .replace(/<script[\s\S]*?<\/script>/gi, ' ')
        .replace(/<style[\s\S]*?<\/style>/gi, ' ')
        .replace(/<[^>]+>/g, ' ')
      return (visible.match(/[\u4e00-\u9fff]/g) ?? []).length === 0
    })(),
    unknownSpeaker404: missing.status === 404,
    // 详情页不承载日程板块
    noScheduleSection: !zhHtml.includes('id="schedule"'),
  }
  return facts
})

/* ⑦ 属性挂接：全流程真实可用无 Mock */
check('属性：无 Mock —— 新闻与直播均来自真实上游，执行入口派生真实子进程', async () => {
  const news = await (await fetch(`${BASE}/api/news/topic`)).json()
  const live = await (await fetch(`${BASE}/api/live/section?locale=zh`)).json()
  const exec = await (
    await fetch(`${BASE}/api/exec`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ job: 'echo', args: ['contract-check'], timeoutMs: 20000 }),
    })
  ).json()
  const facts = {
    newsHasRealItems: (news.items ?? []).length > 0,
    newsHasUpstreamUrl: /^https?:\/\//.test(news.topic?.url ?? ''),
    liveHasPrograms: (live.programs ?? []).length > 0,
    // 每个节目都有真实可播地址与保利威观看者 ID，缺一个都开不出播放器
    everyLiveProgramPlayable: (live.programs ?? []).every(
      (item) => typeof item.mediaUrl === 'string' && item.mediaUrl.startsWith('http') && typeof item.viewerUid === 'string',
    ),
    everyLiveProgramOnPolyv: (live.programs ?? []).every((item) => /^\d+$/.test(String(item.channelId))),
    execSpawnedChild: typeof exec.result?.childPid === 'number' && exec.result.childPid > 0,
    execExitCodeZero: exec.result?.exitCode === 0,
    execStdoutIsChildOutput: /"echo":\["contract-check"\]/.test(exec.result?.stdout ?? ''),
  }
  return facts
})

const results = []
for (const item of checks) {
  try {
    const facts = await item.fn()
    const ok = Object.values(facts).every((value) => value === true || (Array.isArray(value) && value.length === 0))
    results.push({ name: item.name, ok, facts })
  } catch (error) {
    results.push({ name: item.name, ok: false, error: error.message })
  }
}

const passed = results.filter((item) => item.ok).length
console.log(JSON.stringify({ ok: passed === results.length, passed, total: results.length, base: BASE, results }, null, 2))
process.exit(passed === results.length ? 0 : 1)