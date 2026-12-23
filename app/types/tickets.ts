export interface TicketPrice {
  /** 当前适用单价（美元，整数） */
  amount: number
  /** 币种代码，数据源为 CES 官方美元定价 */
  currency: 'USD'
  /** 早鸟价（美元），早鸟截止后仅作价格口径说明 */
  earlyBirdAmount: number
  /** 早鸟价截止日（ISO 日期），当日之后适用 amount */
  earlyBirdUntil: string
  /** 标准价生效起始日（ISO 日期） */
  standardFrom: string
}

export interface Ticket {
  /** 稳定标识，用于 key 与埋点 */
  id: 'standard' | 'premium'
  /** 票名称 */
  name: string
  /** 票一句话定位 */
  tagline: string
  /** 票介绍 / 说明 */
  description: string
  /** 价格 */
  price: TicketPrice
  /** 价格口径说明（含早鸟与标准价生效区间） */
  pricingNote: string
  /** 权益清单 */
  features: string[]
  /** 报名按钮文案 */
  ctaLabel: string
  /** 真实报名链接（CES 2027 官方注册系统） */
  ctaHref: string
  /** 是否作为推荐票种高亮 */
  featured: boolean
  /** 高亮票种角标文案 */
  badge?: string
}

export interface TicketSectionCopy {
  /** 板块锚点 id，供顶部导航锚点菜单跳转 */
  anchor: string
  eyebrow: string
  title: string
  lead: string
  /** 价格展示前缀，如 "$" */
  currencyPrefix: string
  /** 价格单位，如 "/ 人" */
  priceUnit: string
  /** 早鸟价生效期间的价格标签文案 */
  earlyBirdTag: string
  tickets: Ticket[]
  /** 板块底部说明（退款、转让、发票等） */
  footnote: string
  /** 报名链接外跳提示（读屏） */
  externalHint: string
}
