<script setup lang="ts">
import type { Ticket } from '~/types/tickets'

const props = defineProps<{
  ticket: Ticket
  currencyPrefix: string
  priceUnit: string
  earlyBirdTag: string
  externalHint: string
  /** SSR 下发的当前日期（YYYY-MM-DD），保证服务端与客户端价格一致 */
  today: string
}>()

const price = resolveTicketPrice(props.ticket.price, props.today)
</script>

<template>
  <li class="ticket-card" :class="{ 'ticket-card--featured': ticket.featured }">
    <p v-if="ticket.badge" class="ticket-card__badge">{{ ticket.badge }}</p>

    <header class="ticket-card__head">
      <h3 class="ticket-card__name">{{ ticket.name }}</h3>
      <p class="ticket-card__tagline">{{ ticket.tagline }}</p>
    </header>

    <p class="ticket-card__price">
      <span class="ticket-card__currency">{{ currencyPrefix }}</span>
      <span class="ticket-card__amount">{{ price.current.toLocaleString('en-US') }}</span>
      <span class="ticket-card__unit">{{ priceUnit }}</span>
    </p>

    <p class="ticket-card__pricing-note">
      <span v-if="price.earlyBirdActive" class="ticket-card__pricing-tag">{{ earlyBirdTag }}</span>
      {{ ticket.pricingNote }}
    </p>

    <p class="ticket-card__desc">{{ ticket.description }}</p>

    <ul class="ticket-card__features">
      <li v-for="feature in ticket.features" :key="feature">{{ feature }}</li>
    </ul>

    <a
      class="ticket-card__cta"
      :href="ticket.ctaHref"
      target="_blank"
      rel="noopener noreferrer"
      :aria-label="`${ticket.ctaLabel} — ${ticket.name}${externalHint}`"
    >
      {{ ticket.ctaLabel }}
      <span class="ticket-card__cta-arrow" aria-hidden="true">↗</span>
    </a>
  </li>
</template>

<style scoped>
.ticket-card {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 0.875rem;
  min-width: 0;
  padding: 2rem 1.75rem 1.75rem;
  border: 1px solid var(--tk-border, var(--site-line-2));
  border-radius: 1.25rem;
  background: linear-gradient(160deg, var(--tk-card-bg-from, var(--site-overlay-2)), var(--tk-card-bg-to, var(--site-overlay-1)));
}

.ticket-card--featured {
  border-color: var(--tk-accent-soft, var(--site-link-edge));
  background: linear-gradient(160deg, var(--site-link-soft), var(--tk-card-bg-to, var(--site-overlay-1)));
  box-shadow: 0 18px 48px var(--site-link-soft);
}

.ticket-card__badge {
  position: absolute;
  top: -0.75rem;
  right: 1.5rem;
  margin: 0;
  padding: 0.25rem 0.75rem;
  border-radius: 999px;
  background: var(--tk-accent, var(--site-link-fg));
  color: var(--tk-accent-ink, var(--site-bg-elevated));
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  white-space: nowrap;
}

.ticket-card__head {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  min-width: 0;
}

.ticket-card__name {
  margin: 0;
  color: var(--tk-fg, var(--site-text));
  font-size: clamp(1.25rem, 1.1rem + 0.6vw, 1.5rem);
  font-weight: 700;
  line-height: 1.3;
  overflow-wrap: anywhere;
}

.ticket-card__tagline {
  margin: 0;
  color: var(--tk-fg-dim, var(--site-text-muted));
  font-size: 0.8125rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  overflow-wrap: anywhere;
}

.ticket-card__price {
  display: flex;
  align-items: baseline;
  gap: 0.125rem;
  margin: 0;
  color: var(--tk-fg, var(--site-text));
  font-variant-numeric: tabular-nums;
  line-height: 1;
}

.ticket-card__currency {
  font-size: 1.25rem;
  font-weight: 600;
}

.ticket-card__amount {
  font-size: clamp(2rem, 1.6rem + 1.4vw, 2.75rem);
  font-weight: 800;
  letter-spacing: -0.02em;
}

.ticket-card__unit {
  margin-left: 0.375rem;
  color: var(--tk-fg-dim, var(--site-text-muted));
  font-size: 0.875rem;
  font-weight: 500;
}

.ticket-card__pricing-note {
  margin: 0;
  color: var(--tk-fg-dim, var(--site-text-muted));
  font-size: 0.8125rem;
  line-height: 1.5;
  overflow-wrap: anywhere;
}

.ticket-card__pricing-tag {
  display: inline-block;
  margin-right: 0.375rem;
  padding: 0.0625rem 0.4375rem;
  border-radius: 0.25rem;
  background: var(--site-link-soft);
  color: var(--tk-accent, var(--site-link-fg));
  font-size: 0.6875rem;
  font-weight: 700;
  letter-spacing: 0.04em;
}

.ticket-card__desc {
  margin: 0;
  color: var(--tk-fg-muted, var(--site-text-muted));
  font-size: 0.9375rem;
  line-height: 1.72;
  overflow-wrap: anywhere;
}

.ticket-card__features {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin: 0;
  padding: 0;
  list-style: none;
  color: var(--tk-fg-muted, var(--site-text-muted));
  font-size: 0.875rem;
  line-height: 1.5;
}

.ticket-card__features li {
  position: relative;
  padding-left: 1.25rem;
  overflow-wrap: anywhere;
}

.ticket-card__features li::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0.5em;
  width: 0.4rem;
  height: 0.4rem;
  border-radius: 50%;
  background: var(--tk-accent, var(--site-link-fg));
}

.ticket-card__cta {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.375rem;
  margin-top: auto;
  padding: 0.9375rem 1.25rem;
  border-radius: 0.75rem;
  border: 1px solid var(--tk-accent-soft, var(--site-link-edge));
  background: transparent;
  color: var(--tk-accent, var(--site-link-fg));
  font-size: 1rem;
  font-weight: 700;
  text-decoration: none;
  transition: background-color 160ms ease, color 160ms ease, border-color 160ms ease;
}

.ticket-card__cta:hover,
.ticket-card__cta:focus-visible {
  background: var(--tk-accent, var(--site-link-fg));
  border-color: var(--tk-accent, var(--site-link-fg));
  color: var(--tk-accent-ink, var(--site-bg-elevated));
}

.ticket-card--featured .ticket-card__cta {
  background: var(--tk-accent, var(--site-link-fg));
  border-color: var(--tk-accent, var(--site-link-fg));
  color: var(--tk-accent-ink, var(--site-bg-elevated));
}

.ticket-card--featured .ticket-card__cta:hover,
.ticket-card--featured .ticket-card__cta:focus-visible {
  filter: brightness(1.08);
}

.ticket-card__cta-arrow {
  font-size: 0.9375rem;
}

@media (max-width: 480px) {
  .ticket-card {
    padding: 1.75rem 1.25rem 1.25rem;
  }
}
</style>