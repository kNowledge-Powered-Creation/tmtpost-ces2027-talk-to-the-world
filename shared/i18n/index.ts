import type { SiteCopy } from './types'
import { zh } from './zh'
import { en } from './en'
import type { LocaleCode } from './locales'

/** 双语文案包：按 `/` 与 `/en/` 路由取用，两套结构由类型强制一致。 */
export const COPIES: Record<LocaleCode, SiteCopy> = { zh, en }

export { zh, en }
export type { SiteCopy }
export * from './locales'
export type { LiveLabels, NewsLabels, SpeakerLabels, TicketLabels } from './types'
