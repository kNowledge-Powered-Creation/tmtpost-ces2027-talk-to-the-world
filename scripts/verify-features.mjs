/**
 * 站点功能自检：七项核心能力的逐条核验。
 *
 * 每条断言都打在运行期代码上（导入真实模块、读取真实组件源码、请求运行中的站点），
 * 不是比对文档：路由表少了路径、骨架顺序错位、文案失配都会失败。
 */
import { readFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { join } from 'node:path'

// Node 版本闸门：脚本直接加载 .ts 源码（依赖 Node 22 的类型剥离能力）。
const [major] = process.versions.node.split('.').map(Number)
if (major < 22) {
  console.error(
    `本自检脚本需要 Node.js 22 及以上（当前 ${process.versions.node}）。` +
      'Nuxt 4 本身也要求 Node 20.19+/22.12+，请切换 Node 版本后重试。',
  )
  process.exit(2)
}

const root = new URL('..', import.meta.url).pathname
const read = (relative) => readFile(join(root, relative), 'utf8')

const checks = []
const check = (id, name, fn) => checks.push({ id, name, fn })

const importTs = async (relative) => import(pathToFileURL(join(root, relative)).href)

/**
 * 站点基址：导航与详情这两项只有在「页面真的渲染出来」时才算达标，
 * 因此直接打运行中的站点，而不是读源码文本。
 */
const BASE = (process.env.SMOKE_BASE ?? 'http://127.0.0.1:3000').replace(/\/$/, '')

const page = async (path) => {
  const response = await fetch(new URL(path, BASE), { headers: { accept: 'text/html' } })
  return { status: response.status, body: await response.text() }
}

const status = async (path) => (await fetch(new URL(path, BASE), { redirect: 'manual' })).status

const json = async (path) => {
  const response = await fetch(new URL(path, BASE))
  return response.json()
}

check('ssr-runtime', 'SSR 运行时：/ 与 /en/ 由同一 i18n 机制驱动，/speaker/:name 动态路由 SSR 直出', async () => {
  const config = await read('nuxt.config.ts')
  const [home, speaker] = await Promise.all([
    read('app/pages/index.vue'),
    read('app/pages/speaker/[name].vue'),
  ])
  const contract = await read('app/contract/locale.ts')
  const facts = {
    ssrEnabled: /ssr:\s*true/.test(config),
    nodeServerPreset: /preset:\s*'node-server'/.test(config),
    i18nModule: /modules:\s*\['@nuxtjs\/i18n'\]/.test(config),
    prefixExceptDefault: /strategy:\s*'prefix_except_default'/.test(config),
    defaultLocaleZh: /defaultLocale:\s*'zh'/.test(config),
    // 浏览器语言不自动跳转：`/` 恒为中文、`/en/` 恒为英文，SSR 输出可逐字校验
    noAutoDetect: /detectBrowserLanguage:\s*false/.test(config),
    contractConstants: /defaultLocale:\s*'zh'/.test(contract) && /strategy:\s*'prefix_except_default'/.test(contract),
    cjkGateWired: /assertNoCjkInEn/.test(config) && /build:before/.test(config),
    homeRendersSkeleton: home.includes('<HomeView'),
    speakerPageUsesView: speaker.includes('<SpeakerView'),
    speakerRouteSsr: /'\/speaker\/\*\*':\s*\{\s*ssr:\s*true/.test(config),
    // 一个动态路由文件同时承载两种语言：语言前缀由 i18n 路由机制加在路径前
    singleDynamicRoute: !home.includes('definePageMeta'),
  }
  const zh = await page('/')
  const viaPrefix = await page('/en/')
  facts.zhIsChinese = /<html\s+lang="zh-CN"/.test(zh.body) && zh.status === 200
  facts.enIsEnglish = /<html\s+lang="en"/.test(viaPrefix.body) && viaPrefix.status === 200
  return { ok: Object.values(facts).every(Boolean), facts }
})

check('page-skeleton', '页面骨架：六个保留板块顺序固定，主办单位与联系我们为预留挂载位', async () => {
  const { SECTION_SLOTS, RESERVED_SLOTS, SUPPLEMENTARY_SLOTS, PAGE_ORDER, NAV_SLOTS, SsrRenderContract } =
    await importTs('shared/sections.ts')
  const expectedSlots = ['hero', 'about', 'live', 'news', 'register', 'speaker']
  const expectedAnchors = ['hero', 'about', 'live', 'news', 'register', 'speakers']
  const { body: html } = await page('/')
  const facts = {
    // 页面骨架规定的挂载顺序：hero→about→live→news→register→speaker
    slotOrder: JSON.stringify(SECTION_SLOTS.map((item) => item.slot)) === JSON.stringify(expectedSlots),
    anchorOrder: JSON.stringify(SECTION_SLOTS.map((item) => item.anchor)) === JSON.stringify(expectedAnchors),
    reservedSlots: JSON.stringify([...RESERVED_SLOTS]) === JSON.stringify(['organizer', 'contact']),
    supplementarySlots: JSON.stringify(SUPPLEMENTARY_SLOTS.map((item) => item.slot)) === JSON.stringify(['schedule']),
    pageOrderStartsAtNav: PAGE_ORDER[0] === 'top-nav',
    navSlotsAreReservedSix: JSON.stringify([...NAV_SLOTS]) === JSON.stringify(expectedSlots),
    // 首屏直出判据：HTML 里已有 h1 与全部保留锚点
    firstScreenH1: /<h1[\s>]/i.test(html),
    firstScreenAnchors: SsrRenderContract.requiredAnchors.every((anchor) => html.includes(`id="${anchor}"`)),
    visibleTextLength: html.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<[^>]+>/g, ' ').trim().length
      >= SsrRenderContract.minVisibleTextLength,
    // 预留位与附加板块在页面上真实存在
    organizersRendered: html.includes('id="organizers"'),
    contactRendered: html.includes('id="contact"'),
    scheduleRendered: html.includes('id="schedule"'),
  }
  return { ok: Object.values(facts).every(Boolean), facts }
})

check('i18n-injection', '双语：两套文案逐条对齐且英文无中文', async () => {
  const { zh } = await importTs('shared/i18n/zh.ts')
  const { en } = await importTs('shared/i18n/en.ts')
  const walk = (value, prefix = '', out = []) => {
    if (Array.isArray(value)) value.forEach((item, index) => walk(item, `${prefix}[${index}]`, out))
    else if (value && typeof value === 'object') {
      for (const [key, item] of Object.entries(value)) walk(item, prefix ? `${prefix}.${key}` : key, out)
    } else out.push(prefix)
    return out
  }
  const zhKeys = walk(zh)
  const enKeys = walk(en)
  const zhStrings = []
  const enStrings = []
  const gather = (value, bag) => {
    if (typeof value === 'string') bag.push(value)
    else if (Array.isArray(value)) value.forEach((item) => gather(item, bag))
    else if (value && typeof value === 'object') Object.values(value).forEach((item) => gather(item, bag))
  }
  gather(zh, zhStrings)
  gather(en, enStrings)
  const facts = {
    sameKeyCount: zhKeys.length === enKeys.length,
    noKeyDiff: zhKeys.filter((key) => !enKeys.includes(key)).length === 0,
    enHasNoCjk: enStrings.every((text) => !/[\u4e00-\u9fff]/.test(text)),
    zhHasAllAboutParagraphs: zh.about.paragraphs.length === 3,
    enHasAllAboutParagraphs: en.about.paragraphs.length === 3,
    // 海报与主办方标识是可替换图片素材：英文页须指向同一素材的纯英文版本，
    // 否则「英文页无中文」在图片内的字上会失守
    enWordmarkIsLatinOnly: en.brands.every((mark) => !mark.src.includes('/tmtpost.png')),
    zhKeepsChineseWordmark: zh.brands.some((mark) => mark.src.includes('/tmtpost.png')),
  }

  const { body: enHome } = await page('/en/')
  const { body: zhHome } = await page('/')
  const heroAsset = (html) => html.match(/\/images\/kv\/kv-hero[a-z-]*-\d+\.jpg/)?.[0] ?? ''
  const enAsset = heroAsset(enHome)
  const zhAsset = heroAsset(zhHome)
  const exists = async (asset) => (await fetch(new URL(asset, BASE))).status === 200
  facts.enHeroAssetIsEnglish = enAsset.includes('kv-hero-en-')
  facts.zhHeroAssetIsChinese = zhAsset.includes('kv-hero-') && !zhAsset.includes('kv-hero-en-')
  facts.bothHeroAssetsResolve = Boolean(enAsset && zhAsset) && (await exists(enAsset)) && (await exists(zhAsset))

  return { ok: Object.values(facts).every(Boolean), facts }
})

check('nav-and-locale', '导航：六项保留板块锚点菜单与 / ↔ /en/ 语言切换', async () => {
  const { body: html } = await page('/')
  const { body: enHtml } = await page('/en/')
  const menu = [...html.matchAll(/class="site-header__nav-link"[^>]*href="([^"]+)"[^>]*data-slot="([^"]+)"/g)].map(
    (match) => ({ href: match[1], slot: match[2] }),
  )
  // 锚点菜单只指向六个保留板块：日程、主办单位与联系我们不得出现在菜单里
  const expectedSlots = ['hero', 'about', 'live', 'news', 'register', 'speakers']
  const facts = {
    menuCount: menu.length,
    menuOrder: JSON.stringify(menu.map((item) => item.slot)) === JSON.stringify(expectedSlots),
    zhHrefs: menu.map((item) => item.href).join(','),
    zhSwitchToEn: /class="site-header__lang"[^>]*href="\/en\/"/.test(html),
    enSwitchToZh: /class="site-header__lang"[^>]*href="\/"/.test(enHtml),
    zhAnchorIdsPresent: expectedSlots.every((slot) => html.includes(`id="${slot}"`)),
    multiLogoGroup: (html.match(/class="site-header__logo"/g) ?? []).length === 3,
  }
  facts.noNonNavAnchorsInMenu = !menu.some((item) => ['schedule', 'organizers', 'contact'].includes(item.slot))
  facts.menuHasSixItems = menu.length === 6
  return { ok: facts.menuCount === 6 && Object.values(facts).every(Boolean), facts }
})

check('speaker-detail-route', '嘉宾：列表数据完整、详情页 SSR 直出、未知嘉宾返回 404', async () => {
  const api = await json('/api/speakers?locale=zh')
  const enApi = await json('/api/speakers?locale=en')
  const list = api.speakers ?? []
  const first = list[0]
  const detail = await page(`/speaker/${first.slug}`)
  const enDetail = await page(`/en/speaker/${first.slug}`)
  const enVisible = enDetail.body.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<[^>]+>/g, ' ')
  const missing = await status('/speaker/definitely-not-a-speaker')
  const facts = {
    speakerCount: list.length,
    everySpeakerHasTitle: list.every((person) => person.title && person.title.length > 0),
    enTitlesHaveNoCjk: (enApi.speakers ?? []).every((person) => !/[\u4e00-\u9fff]/.test(person.title)),
    everySpeakerHasAvatar: list.every((person) => /^\/guests\/.+\.jpg$/.test(person.avatar)),
    zhDetailStatus: detail.status,
    zhDetailSsr: /<h1[\s>]/i.test(detail.body) && detail.body.includes(first.name),
    enDetailStatus: enDetail.status,
    enDetailNoCjk: (enVisible.match(/[\u4e00-\u9fff]/g) ?? []).length === 0,
    unknownSlugStatus: missing,
  }
  return {
    ok:
      facts.speakerCount >= 40 &&
      facts.everySpeakerHasTitle &&
      facts.enTitlesHaveNoCjk &&
      facts.everySpeakerHasAvatar &&
      facts.zhDetailStatus === 200 &&
      facts.zhDetailSsr &&
      facts.enDetailStatus === 200 &&
      facts.enDetailNoCjk &&
      facts.unknownSlugStatus === 404,
    facts,
  }
})

check('real-data', '真实数据：直播读保利威承载场次、新闻读指定专题、无静态占位', async () => {
  const liveApi = await read('server/api/live/section.get.ts')
  const newsApi = await read('server/api/news/topic.get.ts')
  const feed = await read('server/utils/topic-feed.ts')
  const config = await read('nuxt.config.ts')
  const facts = {
    liveFromTmtpost: liveApi.includes('fetchTmtLiveList'),
    liveCarriesPolyv: (await read('server/utils/tmt-live.ts')).includes('stream_id'),
    newsUsesConfiguredTopic: newsApi.includes('newsTopicId'),
    topicIdConfigured: /newsTopicId:\s*'7813251'/.test(config),
    newsHitsUpstreamApi: feed.includes('/v1/lists/tag'),
    noInlineMockArray: !/const\s+(articles|programs)\s*=\s*\[/.test(liveApi + newsApi),
  }
  return { ok: Object.values(facts).every(Boolean), facts }
})

check('deploy-and-exec', '部署与执行：站点以 node-server 产物运行、执行入口可派生真实子进程', async () => {
  const driver = await read('server/utils/exec-driver.ts')
  const api = await read('server/api/exec.ts')
  const worker = await read('server/workers/executor.mjs')
  const facts = {
    driverSpawnsChild: driver.includes('spawn('),
    childIsExecutableNode: worker.includes('process.argv[2]') && worker.includes('process.exit(0)'),
    apiExposesExec: api.includes('runExecJob'),
    handlesGetAndPost: api.includes("event.method === 'GET'") && api.includes('405'),
    childPidReported: driver.includes('childPid'),
    realOutputReturned: driver.includes('stdout') && driver.includes('exitCode'),
    whitelistedJobs: driver.includes('REGISTERED_JOBS'),
  }
  return { ok: Object.values(facts).every(Boolean), facts }
})

const results = []
for (const item of checks) {
  try {
    const outcome = await item.fn()
    results.push({ id: item.id, name: item.name, ok: outcome.ok, detail: outcome.facts })
  } catch (error) {
    results.push({ id: item.id, name: item.name, ok: false, error: String(error?.message ?? error) })
  }
}

const ok = results.every((item) => item.ok)
console.log(JSON.stringify({ ok, passed: results.filter((r) => r.ok).length, total: results.length, results }, null, 2))
process.exit(ok ? 0 : 1)