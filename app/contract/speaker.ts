/**
 * 嘉宾详情页路由接口（SpeakerRouteParam / toSpeakerPath / SpeakerDetailContract）。
 *
 * `/speaker/:name`（中文）与 `/en/speaker/:name`（英文）由同一动态路由文件承载，
 * 语言前缀由 i18n 路由机制加在路径前，页面实现只关心参数解析。
 *
 * `:name` 接受三种写法：URL 标识（slug）、中文姓名、英文姓名，
 * 三者都解析到同一位嘉宾；解析不到即 404（不伪造空档案）。
 */
import type { Locale } from './nav'

/** 路由参数：`/speaker/:name` 的 `:name` 段。 */
export interface SpeakerRouteParam {
  readonly name: string
}

/** 详情页的硬性约束：SSR 直出、必须字段、禁止字段。 */
export const SpeakerDetailContract = Object.freeze({
  /** 详情页必须服务端渲染，首屏 HTML 即含嘉宾信息 */
  ssr: true,
  /** 首屏必须直出的字段 */
  fields: ['avatar', 'name', 'title'] as readonly string[],
  /** 详情页不得承载的字段（日程在日程板块，不在嘉宾详情重复） */
  excludes: ['schedule'] as readonly string[],
})

/**
 * 嘉宾标识 → 详情页路径（按语言加前缀）。
 * 路径拼接只在本函数实现，列表、详情页互链与分享文案共用它。
 */
export function toSpeakerPath(slug: string, locale: Locale): string {
  const encoded = encodeURIComponent(slug)
  return locale === 'en' ? `/en/speaker/${encoded}` : `/speaker/${encoded}`
}

/** 从路由参数取出标识：兼容 `%20` 与原始空格两种形态。 */
export function readSpeakerParam(param: string | string[] | undefined): SpeakerRouteParam {
  const raw = Array.isArray(param) ? (param[0] ?? '') : (param ?? '')
  let decoded = raw
  try {
    decoded = decodeURIComponent(raw)
  } catch {
    // 非法转义序列沿用原值，由解析层判定是否命中嘉宾
  }
  return { name: decoded.trim() }
}