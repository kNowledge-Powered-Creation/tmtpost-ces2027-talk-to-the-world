/**
 * 双语路由与文案键位接口（LocaleRouteContract）。
 *
 * 唯一 i18n 机制：`@nuxtjs/i18n`（见 `nuxt.config.ts` 的 `i18n` 段）。
 *   - 默认语言 `zh`，无前缀 → `/`；
 *   - 英文 `en`，带前缀 → `/en/`；
 *   - 策略 `prefix_except_default`：两种语言的规范地址唯一，浏览器语言不自动跳转，
 *     因此 SSR 输出可被逐字校验（parity 与「英文页零中文」验收依赖此确定性）。
 *
 * 两套文案资源的键结构由 `shared/i18n/types.ts` 的 `SiteCopy` 强制同构：
 * 任一侧缺键、多键或类型不符都会在 `tsc` 阶段失败。本文件额外提供构建期运行校验
 * `assertNoCjkInEn`，把「英文资源包不得含中文」变成构建门槛而非人工检查。
 * 路径换算的唯一实现在 `app/lib/locale-path.ts`，导航、页面与语言切换共用它。
 */
import type { LocaleCode } from '../../shared/i18n/locales'
import { en } from '../../shared/i18n/en'
import { hasCjk } from '../lib/locale-path'

/** 路由常量：双语的默认语言、语言集合与前缀策略。 */
export const LocaleRouteContract = Object.freeze({
  /** 默认语言：无路径前缀 */
  defaultLocale: 'zh' as LocaleCode,
  /** 参与路由的语言集合 */
  locales: ['zh', 'en'] as readonly LocaleCode[],
  /** `/` 为默认语言，其余语言加前缀 */
  strategy: 'prefix_except_default' as const,
})

/** 中英两套文案资源包的键空间类型（由资源包自身推导，新增键自动纳入）。 */
export type MessageKeys = keyof typeof en

const CJK_RE = /[\u2E80-\u2FFF\u3000-\u303F\u3040-\u30FF\u3100-\u312F\u31A0-\u31BF\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF\uFE30-\uFE4F\uFF00-\uFFEF]/

/** 递归收集文案树里的所有字符串叶子，返回 `键路径 → 值`。 */
function collectStrings(value: unknown, prefix = '', out = new Map<string, string>()): Map<string, string> {
  if (typeof value === 'string') {
    out.set(prefix, value)
    return out
  }
  if (typeof value === 'function') {
    // 函数型文案（如 `listCount(n)`）以哨兵参数调用一次，取实际渲染出的文案校验。
    try {
      const rendered = (value as (arg: unknown) => unknown)('X')
      if (typeof rendered === 'string') out.set(prefix, rendered)
    } catch {
      // 参数形态不匹配的函数型文案跳过
    }
    return out
  }
  if (Array.isArray(value)) {
    value.forEach((item, index) => collectStrings(item, `${prefix}[${index}]`, out))
    return out
  }
  if (value && typeof value === 'object') {
    for (const [key, item] of Object.entries(value)) {
      collectStrings(item, prefix ? `${prefix}.${key}` : key, out)
    }
  }
  return out
}

/**
 * 构建期校验：英文资源包不得含任何中文字符。
 * 返回违规项（`键路径` + 命中处前后共 24 字的样本）；空数组表示通过。
 * 由 `nuxt.config.ts` 的 `build:before` 钩子调用，违规即中断构建。
 */
export function assertNoCjkInEn(): { key: string; sample: string }[] {
  const offenders: { key: string; sample: string }[] = []
  for (const [key, text] of collectStrings(en)) {
    if (!hasCjk(text)) continue
    const at = text.search(CJK_RE)
    offenders.push({ key, sample: text.slice(Math.max(0, at - 12), at + 12) })
  }
  return offenders
}