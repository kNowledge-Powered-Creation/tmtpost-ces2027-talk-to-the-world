import type { Locale } from '../contract/nav'
import { NAV_ANCHORS } from '../contract/nav-anchors'
import type { SiteCopy } from '#shared/i18n/types'
import { COPIES } from '#shared/i18n'


/** 单个 Logo。原图宽高已知时传入 `width`/`height` 预留比例；未知时按固定高度自适应，靠 `max-width: 100%` 保证不溢出。 */
export interface LogoAsset {
  readonly id: string
  readonly src: string
  readonly alt: string
  readonly width?: number
  readonly height?: number
}

/** 界面文案。内置中英两套，可由父级覆盖以对齐全站文案包。 */
export interface SiteHeaderLabels {
  readonly home: string
  readonly menu: string
  readonly closeMenu: string
  readonly share: string
  readonly shareCopied: string
  readonly shareFailed: string
  readonly langSwitch: string
  readonly langSwitchLabel: string
  readonly logoGroupLabel: string
  /** 主导航无障碍名，声明该菜单是骨架槽位导航 */
  readonly navLabel: string
}

/** 三个布局档位，与样式断点一一对应。 */
export type HeaderBreakpoint = 'wide' | 'medium' | 'narrow'

export interface LogoGroupLayout {
  readonly breakpoint: HeaderBreakpoint
  /** 当前档位的 Logo 渲染高度（CSS px） */
  readonly logoHeight: number
  /** 是否渲染 Logo 分隔线（窄屏关闭） */
  readonly separators: boolean
}

/**
 * 把全站文案包映射为头部组件需要的标签集。
 * 覆盖项合并在后，供宿主页对齐全站措辞。
 */
export function resolveLabels(locale: Locale, overrides?: Partial<SiteHeaderLabels>): SiteHeaderLabels {
  const copy = COPIES[locale]
  return {
    home: copy.a11y.home,
    menu: copy.a11y.openMenu,
    closeMenu: copy.a11y.closeMenu,
    share: copy.nav.share,
    shareCopied: copy.a11y.shareCopied,
    shareFailed: copy.a11y.shareFailed,
    langSwitch: copy.nav.languageTarget,
    langSwitchLabel: copy.a11y.languageSwitch,
    logoGroupLabel: copy.a11y.logoGroup,
    navLabel: copy.a11y.sectionNav,
    ...overrides,
  }
}

/**
 * 多 Logo 组：名称、替代文本与图片路径取自当前语言的文案包（`SiteCopy.brands`），
 * 维度的宽高取自原图，渲染只约束高度、宽度按比例推导 —— 窄屏缩小只影响高度，
 * 图片不会拉伸，容器也不会被撑破。
 *
 * 英文页的钛媒体标识指向同源的纯拉丁字母版本：主办方标识原图内含中文字标，
 * 图里的字无法由代码替换，故英文资源包里给的是英文版路径。
 */
const LOGO_INTRINSIC: Readonly<Record<string, { width: number; height: number }>> = Object.freeze({
  tmtpost: { width: 311, height: 113 },
  nextfin: { width: 520, height: 100 },
  ces: { width: 374, height: 94 },
})

export function logoAssets(locale: Locale): readonly LogoAsset[] {
  return COPIES[locale].brands.map((mark) => ({
    id: mark.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    src: mark.src,
    alt: mark.alt,
    ...(LOGO_INTRINSIC[mark.wordmark === 'CES 2027' ? 'ces' : mark.name] ?? {}),
  }))
}

/**
 * 三个布局档位：
 * ≥1280px 宽屏（Logo 34px 高，带分隔线，菜单全展开）、768–1279px 中屏（27px）、
 * <768px 窄屏（21px，Logo 组独占首行可换行，菜单折叠为图标按钮）。
 */
export const LOGO_GROUP_LAYOUT: Readonly<Record<HeaderBreakpoint, LogoGroupLayout>> = Object.freeze({
  wide: { breakpoint: 'wide', logoHeight: 34, separators: true },
  medium: { breakpoint: 'medium', logoHeight: 27, separators: true },
  narrow: { breakpoint: 'narrow', logoHeight: 21, separators: false },
})

/** 锚点菜单项：`slot` 是骨架槽位，`anchor` 是该板块的 DOM id（如 speaker→speakers）。 */
export interface NavEntry {
  readonly slot: string
  readonly anchor: string
  readonly label: string
}

/**
 * 由导航契约生成锚点菜单：条目与顺序全部来自 `NAV_ANCHORS`
 * （六个保留板块，日程与预留位不在其中），文案取自全站文案包，双语一一对应。
 */
export function buildNavItems(locale: Locale): NavEntry[] {
  const labels = COPIES[locale].nav.labels
  return NAV_ANCHORS.map((item) => ({ slot: item.slot, anchor: item.anchor, label: labels[item.labelKey] }))
}