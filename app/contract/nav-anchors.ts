/**
 * 导航锚点与语言切换接口（NavAnchor / NAV_ANCHORS / scrollToAnchor / localeSwitchHref / LOGO_GROUP_STYLE）。
 *
 * 要点：
 *  - 锚点菜单只指向六个保留板块（主视觉、关于大会、直播、新闻、报名、嘉宾）；
 *    日程、主办单位、联系我们虽是页面板块，但不得出现在导航菜单中。
 *  - 语言切换复用 `localizePath`，保留当前路径、query 与 hash。
 *  - 多 Logo 组按三档布局渲染，每档只约束高度、宽度按原图比例推导，
 *    因此任意宽度下都不会溢出容器（窄屏额外允许换行并隐藏分隔线）。
 */
import type { Locale } from './nav'
import { localizePath } from '../lib/locale-path'
import { SECTION_SLOTS, SUPPLEMENTARY_SLOTS, RESERVED_SLOTS } from '../../shared/sections'

/** 单个导航锚点：槽位、文案键、目标锚点 id 与菜单顺序。 */
export interface NavAnchor {
  /** 骨架槽位，与 `SECTION_SLOTS[].slot` 一致 */
  readonly slot: string
  /** 锚点 id，即目标板块的 DOM id */
  readonly anchor: string
  /** 文案键（`nav.labels.*`），菜单文字由双语文案包提供 */
  readonly labelKey: 'home' | 'about' | 'live' | 'news' | 'register' | 'speakers'
  /** 菜单顺序，10 递增 */
  readonly order: number
}

/** 导航菜单的锚点集合：仅六个保留板块，顺序同页面骨架。 */
export const NAV_ANCHORS: readonly NavAnchor[] = Object.freeze([
  { slot: 'hero', anchor: 'hero', labelKey: 'home', order: 10 },
  { slot: 'about', anchor: 'about', labelKey: 'about', order: 20 },
  { slot: 'live', anchor: 'live', labelKey: 'live', order: 30 },
  { slot: 'news', anchor: 'news', labelKey: 'news', order: 40 },
  { slot: 'register', anchor: 'register', labelKey: 'register', order: 50 },
  { slot: 'speaker', anchor: 'speakers', labelKey: 'speakers', order: 60 },
])

/** 不得进入导航菜单的板块（存在于页面，但非锚点目标）。 */
export const NON_NAV_ANCHORS: readonly string[] = Object.freeze([
  ...SUPPLEMENTARY_SLOTS.map((def) => def.anchor),
  ...RESERVED_SLOTS.map((slot) => (slot === 'organizer' ? 'organizers' : slot)),
])

/** Logo 组三档布局：高度与分隔线随宽度档位收放，宽度始终按原图比例推导。 */
export const LOGO_GROUP_STYLE = Object.freeze({
  /** 各档位的 Logo 渲染高度（CSS px） */
  heights: { wide: 34, medium: 27, narrow: 21 } as Readonly<Record<'wide' | 'medium' | 'narrow', number>>,
  /** 仅宽屏与中屏渲染分隔线 */
  separators: { wide: true, medium: true, narrow: false } as Readonly<Record<'wide' | 'medium' | 'narrow', boolean>>,
  /** 宽度约束：容器可收缩、图片不拉伸，因此不会溢出 */
  overflow: { groupWrap: 'wrap', imageSizing: 'height-driven', maxWidth: '100%' } as const,
  /** 断点：≥1280 宽屏、768–1279 中屏、<768 窄屏 */
  breakpoints: { wide: 1280, medium: 768 } as const,
})

/**
 * 锚点定位的滚动目标：扣除固定导航实际高度，避免板块标题被导航遮住。
 * 返回规范化后的像素值（不为负）。
 */
export function scrollToAnchor(sectionTop: number, headerHeight: number): number {
  const top = sectionTop - headerHeight
  return top > 0 ? Math.round(top) : 0
}

/** 锚点菜单目标集合（供冒烟与回归脚本断言，来源与渲染同源）。 */
export const NAV_ANCHOR_IDS: readonly string[] = Object.freeze(NAV_ANCHORS.map((item) => item.anchor))

/** 语言切换目标地址（保留路径、query 与 hash）。 */
export function localeSwitchHref(currentPath: string, to: Locale): string {
  return localizePath(currentPath, to)
}

/** 页面骨架中允许出现锚点的槽位全集（含非导航板块），供审计反查。 */
export const ALL_PAGE_ANCHORS: readonly string[] = Object.freeze([
  ...SECTION_SLOTS.map((def) => def.anchor),
  ...NON_NAV_ANCHORS,
])