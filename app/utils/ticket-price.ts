import type { TicketPrice } from '~/types/tickets'

export interface ResolvedPrice {
  /** 当前生效单价（美元） */
  current: number
  /** 早鸟价是否仍在有效期内 */
  earlyBirdActive: boolean
}

/**
 * 按截止日判定早鸟价是否生效。
 * 入参用 YYYY-MM-DD 字符串而非 Date：SSR 服务端时区与客户端时区不同，
 * 直接比较日期字符串可保证首屏 HTML 与客户端 hydrate 后的价格完全一致。
 */
export function resolveTicketPrice(price: TicketPrice, today: string): ResolvedPrice {
  const earlyBirdActive = today <= price.earlyBirdUntil
  return {
    current: earlyBirdActive ? price.earlyBirdAmount : price.amount,
    earlyBirdActive
  }
}