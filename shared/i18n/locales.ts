/**
 * 语言元数据。
 *
 * 路由配置的唯一真源是 `nuxt.config.ts` 的 `i18n` 段（defaultLocale / locales /
 * strategy）。语言前缀的换算实现只有一份：`app/lib/locale-path.ts`，
 * `/` 与 `/en/` 的往返、切换与站内互链共用它，这里不再重复实现。
 * 本文件只保留页面渲染需要的语言元信息。
 */
export type LocaleCode = 'zh' | 'en'

export interface LocaleMeta {
  code: LocaleCode
  /** 路由前缀：中文无前缀，英文 /en */
  prefix: '' | '/en'
  htmlLang: string
  ogLocale: string
  /** 语言切换按钮显示的另一种语言 */
  switchLabel: string
}

export const LOCALES: Record<LocaleCode, LocaleMeta> = {
  zh: { code: 'zh', prefix: '', htmlLang: 'zh-CN', ogLocale: 'zh_CN', switchLabel: 'EN' },
  en: { code: 'en', prefix: '/en', htmlLang: 'en', ogLocale: 'en_US', switchLabel: 'CN' },
}

export const DEFAULT_LOCALE: LocaleCode = 'zh'