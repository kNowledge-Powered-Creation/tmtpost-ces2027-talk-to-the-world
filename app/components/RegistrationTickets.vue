<script setup lang="ts">
import type { Ticket } from '~/types/tickets'
import type { TicketLabels } from '#shared/i18n/types'

defineProps<{
  /** 板块文案（标题、引导语、价格口径说明与脚注） */
  copy: TicketLabels
  /** 两张票务卡的数据（名称、介绍、权益、价格、报名链接） */
  tickets: Ticket[]
  /** 服务端渲染时刻的 UTC 日期（YYYY-MM-DD），用于判定早鸟价，SSR 与水合必须同值 */
  today: string
}>()
</script>

<template>
  <section :id="copy.anchor" class="tickets" aria-labelledby="tickets-title">
    <div class="tickets__inner">
      <header class="tickets__header">
        <p class="tickets__eyebrow">{{ copy.eyebrow }}</p>
        <h2 id="tickets-title" class="tickets__title">{{ copy.title }}</h2>
        <p class="tickets__lead">{{ copy.lead }}</p>
      </header>

      <ul class="tickets__grid">
        <TicketCard
          v-for="ticket in tickets"
          :key="ticket.id"
          :ticket="ticket"
          :currency-prefix="copy.currencyPrefix"
          :price-unit="copy.priceUnit"
          :early-bird-tag="copy.earlyBirdTag"
          :external-hint="copy.externalHint"
          :today="today"
        />
      </ul>

      <p class="tickets__footnote">{{ copy.footnote }}</p>
    </div>
  </section>
</template>

<style scoped>
/*
 * 主题对外接口：宿主页可在任意祖先元素（含 :root）覆盖 --tk-* 自定义属性完成换肤；
 * 各属性均带默认值，取深空色系，与 CES 主视觉背景一致。
 */
.tickets {
  padding: var(--tk-section-pad-y, clamp(4rem, 8vw, 7rem)) 1.25rem;
  background:
    radial-gradient(circle at 12% 0%, var(--tk-bg-glow-a, var(--site-link-soft)), transparent 45%),
    radial-gradient(circle at 88% 100%, var(--tk-bg-glow-b, var(--site-link-soft)), transparent 45%),
    var(--tk-bg, var(--site-bg));
  scroll-margin-top: 5rem;
}

.tickets__inner {
  width: min(1120px, 100%);
  margin: 0 auto;
  min-width: 0;
}

.tickets__header {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  max-width: 46rem;
  margin: 0 auto clamp(2.25rem, 4vw, 3.25rem);
  text-align: center;
}

.tickets__eyebrow {
  margin: 0;
  color: var(--tk-accent, var(--site-link-fg));
  font-size: 0.8125rem;
  font-weight: 700;
  letter-spacing: 0.22em;
  text-transform: uppercase;
}

.tickets__title {
  margin: 0;
  color: var(--tk-fg, var(--site-text));
  font-size: clamp(1.75rem, 1.35rem + 1.8vw, 2.75rem);
  font-weight: 800;
  letter-spacing: -0.01em;
  line-height: 1.2;
  overflow-wrap: anywhere;
}

.tickets__lead {
  margin: 0;
  color: var(--tk-fg-muted, var(--site-text-muted));
  font-size: clamp(0.9375rem, 0.9rem + 0.25vw, 1.0625rem);
  line-height: 1.75;
  overflow-wrap: anywhere;
}

/* 两张票务卡片等宽并列；minmax(0, 1fr) 防窄屏内容撑破 */
.tickets__grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: clamp(1.25rem, 2.5vw, 2rem);
  margin: 0;
  padding: 0;
  list-style: none;
}

@media (max-width: 767px) {
  .tickets__grid {
    grid-template-columns: minmax(0, 1fr);
  }
}

.tickets__footnote {
  margin: clamp(1.75rem, 3vw, 2.5rem) auto 0;
  max-width: 52rem;
  color: var(--tk-fg-dim, var(--site-text-muted));
  font-size: 0.8125rem;
  line-height: 1.7;
  text-align: center;
  overflow-wrap: anywhere;
}

/* 纯 CSS 入场动画：不依赖客户端 JS，SSR 直出后即可播放并稳定在可见态 */
@media (prefers-reduced-motion: no-preference) {
  .tickets__grid > :deep(.ticket-card) {
    animation: ticket-rise 620ms cubic-bezier(0.22, 1, 0.36, 1) both;
  }

  .tickets__grid > :deep(.ticket-card:nth-child(2)) {
    animation-delay: 90ms;
  }

  @keyframes ticket-rise {
    from {
      opacity: 0;
      transform: translateY(1.25rem);
    }
    to {
      opacity: 1;
      transform: none;
    }
  }
}
</style>