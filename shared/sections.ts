/**
 * 页面骨架挂载接口（SectionMountSlot / SECTION_SLOTS / RESERVED_SLOTS / SsrRenderContract）。
 *
 * 挂载顺序即页面骨架顺序：顶部导航 → 主视觉 → 关于大会 → 直播 → 新闻 → 报名 → 嘉宾。
 * 主办单位与联系我们为预留挂载位（RESERVED_SLOTS）：有内容即挂载、无内容留空位，
 * 不阻塞六个保留板块的装配，也不进入顶部锚点菜单。
 *
 * 每个槽位同时声明其 DOM 锚点 id（导航菜单据此生成）与首屏直出要求：
 * SSR 首屏 HTML 必须已包含该板块正文，客户端只做水合。
 */

/** 六个保留板块的槽位标识。 */
export type SectionMountSlot = 'hero' | 'about' | 'live' | 'news' | 'register' | 'speaker'

/** 预留挂载位：不属于保留板块，由内容决定是否填充。 */
export type ReservedMountSlot = 'organizer' | 'contact'

/** 附加板块：需求明确要求、但不进入顶部导航菜单（日程）。 */
export type SupplementaryMountSlot = 'schedule'

export interface SectionSlotDef {
  readonly slot: SectionMountSlot
  /** DOM 锚点 id，同为主导航菜单目标 */
  readonly anchor: string
  /** SSR 首屏必须直出完整内容 */
  readonly firstScreen: boolean
}

/** 保留板块挂载顺序：逐字固定，不得调换。 */
export const SECTION_SLOTS: readonly SectionSlotDef[] = Object.freeze([
  { slot: 'hero', anchor: 'hero', firstScreen: true },
  { slot: 'about', anchor: 'about', firstScreen: true },
  { slot: 'live', anchor: 'live', firstScreen: true },
  { slot: 'news', anchor: 'news', firstScreen: true },
  { slot: 'register', anchor: 'register', firstScreen: false },
  { slot: 'speaker', anchor: 'speakers', firstScreen: false },
])

/** 预留挂载位：仅占位与声明，不参与导航菜单。 */
export const RESERVED_SLOTS: readonly ReservedMountSlot[] = Object.freeze(['organizer', 'contact'])

/** 附加板块挂载点：日程按日期切换议程，不入导航菜单。 */
export const SUPPLEMENTARY_SLOTS: readonly { slot: SupplementaryMountSlot; anchor: string }[] = Object.freeze([
  { slot: 'schedule', anchor: 'schedule' },
])

/** 导航菜单可达的槽位（六个保留板块，顺序同 SECTION_SLOTS）。 */
export const NAV_SLOTS: readonly string[] = Object.freeze(SECTION_SLOTS.map((def) => def.slot))

/** 页面实际渲染顺序：保留板块 + 附加板块 + 预留位。 */
export const PAGE_ORDER: readonly string[] = Object.freeze([
  'top-nav',
  ...SECTION_SLOTS.map((def) => def.slot),
  ...SUPPLEMENTARY_SLOTS.map((def) => def.slot),
  ...RESERVED_SLOTS,
])

/** SSR 首屏直出判据，供冒烟、审计与执行子进程共用。 */
export const SsrRenderContract = Object.freeze({
  /** 渲染模式：服务端直出 HTML */
  mode: 'ssr' as const,
  /** 首屏 HTML 必须包含的锚点 id（顺序与 SECTION_SLOTS 一致） */
  requiredAnchors: SECTION_SLOTS.map((def) => def.anchor),
  /** 页面全部锚点（含日程与两个预留位） */
  allAnchors: [
    ...SECTION_SLOTS.map((def) => def.anchor),
    ...SUPPLEMENTARY_SLOTS.map((def) => def.anchor),
    'organizers',
    'contact',
  ],
  /** 首屏判据：HTML 中已存在 h1 与上述保留锚点，且可见正文长度超过该阈值 */
  minVisibleTextLength: 400,
})

/** 锚点 id → 槽位，供滚动定位与审计反查。 */
export const SLOT_BY_ANCHOR: Readonly<Record<string, string>> = Object.freeze({
  ...Object.fromEntries(SECTION_SLOTS.map((def) => [def.anchor, def.slot])),
  ...Object.fromEntries(SUPPLEMENTARY_SLOTS.map((def) => [def.anchor, def.slot])),
  organizers: 'organizer',
  contact: 'contact',
})