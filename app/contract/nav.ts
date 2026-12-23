/**
 * 顶部导航组件对外暴露的接口。
 *
 * 对外只暴露三个成员：`anchors`（锚点菜单目标，取自页面骨架）、
 * `switchLocale(to)`（触发 `/` 与 `/en/` 路由切换并驱动文案切换）、`share()`（分享入口）。
 * 槽位类型由页面骨架注册表推导，导航不再维护第二份板块清单。
 */
import { PAGE_ORDER } from '../../shared/sections'

/** 语言键：中文 `zh`，英文 `en`。 */
export type Locale = 'zh' | 'en'

/** 骨架槽位：页面渲染顺序的字符串字面量联合。 */
export type SkeletonSlot = (typeof PAGE_ORDER)[number]

/** 页面骨架顺序（导航菜单与装配共用同一来源）。 */
export const SKELETON_ORDER: readonly SkeletonSlot[] = PAGE_ORDER

export interface NavContract {
  /** 锚点菜单目标：仅为六个保留板块的槽位 */
  anchors: readonly SkeletonSlot[]
  /** 语言切换：触发 / 与 /en/ 路由切换并驱动文案切换 */
  switchLocale(to: Locale): void
  /** 分享入口 */
  share(): void
}

/** 分享结果，供埋点与界面提示使用。 */
export interface ShareOutcome {
  url: string
  title: string
  text: string
  channel: 'native' | 'clipboard' | 'manual'
}

/** 锚点定位结果。 */
export interface AnchorOutcome {
  slot: SkeletonSlot
  hash: string
  /** 已扣除固定导航高度的滚动目标 */
  scrollTop: number
}