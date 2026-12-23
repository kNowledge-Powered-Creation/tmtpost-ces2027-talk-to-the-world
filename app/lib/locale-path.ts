/**
 * 语言前缀换算。纯函数，服务端与客户端共用，不依赖框架。
 * 中文挂在 `/`，英文挂在 `/en/`；语言键与双语文案资源包一致（`zh` / `en`）。
 */
import type { Locale } from '../contract/nav'

/** 语言前缀：中文挂在 `/`，英文挂在 `/en/`。类型导入在运行期被擦除，本文件可被 Node 直接加载校验。 */
export const LOCALE_PREFIX: Readonly<Record<Locale, string>> = Object.freeze({
  zh: '/',
  en: '/en/',
})

export interface UrlParts {
  readonly path: string
  readonly query: string
  readonly hash: string
}

/** 把 URL 拆成 path / query / hash，保证 path 至少为 `/`。 */
export function splitUrl(url: string): UrlParts {
  const hashAt = url.indexOf('#')
  const hash = hashAt >= 0 ? url.slice(hashAt) : ''
  const beforeHash = hashAt >= 0 ? url.slice(0, hashAt) : url
  const queryAt = beforeHash.indexOf('?')
  const query = queryAt >= 0 ? beforeHash.slice(queryAt) : ''
  const path = (queryAt >= 0 ? beforeHash.slice(0, queryAt) : beforeHash) || '/'
  return { path, query, hash }
}

/** 依据路径判定语言：`/en` 与 `/en/...` 为英文，其余为中文。 */
export function resolveLocale(url: string): Locale {
  const { path } = splitUrl(url)
  return path === '/en' || path.startsWith('/en/') ? 'en' : 'zh'
}

/** 去掉语言前缀，得到与语言无关的规范路径（切换语言后保持当前位置）。 */
export function stripLocale(url: string): string {
  const { path } = splitUrl(url)
  if (path === '/en') return '/'
  if (path.startsWith('/en/')) {
    const rest = path.slice(3)
    return rest.startsWith('/') ? rest : `/${rest}`
  }
  return path.startsWith('/') ? path : `/${path}`
}

/**
 * 给 URL 换语言前缀，保留 query 与 hash。
 * 语言切换与站内链接复用同一实现，保证 `/` ↔ `/en/` 往返无信息丢失。
 */
export function localizePath(url: string, locale: Locale): string {
  const { path, query, hash } = splitUrl(url)
  const bare = stripLocale(path)
  const prefix = LOCALE_PREFIX[locale]
  const localized = bare === '/' ? prefix : `${prefix}${bare.slice(1)}`
  return `${localized}${query}${hash}`
}

/** 当前语言的反面语言，语言切换按钮据此决定目标。 */
export function otherLocale(locale: Locale): Locale {
  return locale === 'en' ? 'zh' : 'en'
}

const CJK = /[\u2E80-\u2FFF\u3000-\u303F\u3040-\u30FF\u3100-\u312F\u31A0-\u31BF\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF\uFE30-\uFE4F\uFF00-\uFFEF]/u

/** 是否含中日韩字符（用于英文路由残留检查）。 */
export function hasCjk(value: string): boolean {
  return CJK.test(value)
}
