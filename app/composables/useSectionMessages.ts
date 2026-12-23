/**
 * 板块文案取用接口（useSectionMessages）。
 *
 * 全部板块文案一律经本接口读取，组件内不得内联硬编码可见文案。
 * 键结构由 `SiteCopy` 类型在编译期强制中英一致，逐条 parity：
 * 任一侧缺键、多键或类型不符即 `tsc` 失败；英文资源含中文即构建失败
 * （见 `app/contract/locale.ts` 的 `assertNoCjkInEn`）。
 *
 * 语言来源只有一处：`@nuxtjs/i18n` 的当前 locale（`/` → zh，`/en/` → en）。
 * 服务端渲染与客户端水合取到同一份文案，SSR 首屏即最终文案。
 */
import { computed, type ComputedRef } from 'vue'
import { useI18n, useLocalePath, useSwitchLocalePath } from '#imports'
import type { SiteCopy } from '#shared/i18n/types'
import type { LocaleCode } from '#shared/i18n/locales'
import { COPIES } from '#shared/i18n'

export interface SectionMessages<T> {
  /** 当前语言下的全站文案包 */
  readonly copy: ComputedRef<SiteCopy>
  /** 当前语言下的本板块文案分支 */
  readonly section: ComputedRef<T>
  /** 当前语言 */
  readonly locale: ComputedRef<LocaleCode>
  /** 语言切换后的目标路径（由 i18n 路由生成，保留 query 与 hash） */
  readonly switchHref: ComputedRef<string>
  /** 站内路径按当前语言加前缀 */
  readonly localePath: (path: string) => string
}

/**
 * 当前语言：把 i18n 的 locale 代码归一为本站两值 `zh` / `en`。
 * 归一规则只写在这里，页面、导航与各板块共用，避免各自判定口径漂移。
 */
export function useLocaleCode(): ComputedRef<LocaleCode> {
  const { locale, defaultLocale } = useI18n()
  return computed<LocaleCode>(() => (String(locale.value) === defaultLocale ? 'zh' : 'en'))
}

/**
 * 取某板块的文案分支。
 *
 * @param pick 从整包文案里取出本板块分支的选择器（如 `(copy) => copy.live`）
 */
export function useSectionMessages<T>(pick: (copy: SiteCopy) => T): SectionMessages<T> {
  const switchLocalePath = useSwitchLocalePath()
  const localePath = useLocalePath()
  const locale = useLocaleCode()
  const copy = computed<SiteCopy>(() => COPIES[locale.value])

  return {
    copy,
    section: computed(() => pick(copy.value)),
    locale,
    switchHref: computed(() => switchLocalePath(locale.value === 'en' ? 'zh' : 'en')),
    localePath: (path: string) => localePath(path),
  }
}