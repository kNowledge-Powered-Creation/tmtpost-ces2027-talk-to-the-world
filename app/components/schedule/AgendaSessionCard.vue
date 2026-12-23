<script setup lang="ts">
import type { AgendaSession, Locale, SessionKind, Slot } from './types'

const props = defineProps<{
  session: AgendaSession
  locale: Locale
  /** 「时间待公布」标记文案，由板块文案包下发 */
  timeTba: string
}>()

const t = (v: { zh: string; en: string } | null | undefined) => (v ? v[props.locale] : '')

const slotLabel: Record<Slot, { zh: string; en: string }> = {
  allday: { zh: '全天', en: 'All day' },
  morning: { zh: '上午', en: 'Morning' },
  afternoon: { zh: '下午', en: 'Afternoon' },
  evening: { zh: '晚间', en: 'Evening' }
}

const kindLabel: Record<SessionKind, { zh: string; en: string }> = {
  keynote: { zh: '主题演讲', en: 'Keynote' },
  panel: { zh: '圆桌对话', en: 'Panel' },
  roadshow: { zh: '路演', en: 'Roadshow' },
  reception: { zh: '交流活动', en: 'Reception' },
  expo: { zh: '展览', en: 'Exhibition' },
  live: { zh: '直播', en: 'Live' }
}

const timeText = computed(() => {
  const { time, endTime, slot } = props.session
  if (props.session.kind === 'expo') {
    return `${time} – ${endTime}`
  }
  if (time && endTime) return `${time} – ${endTime}`
  if (time) return time
  return t(slotLabel[slot])
})
</script>

<template>
  <article class="card" :data-kind="session.kind">
    <div class="card-rail" aria-hidden="true" />
    <div class="card-body">
      <div class="card-head">
        <span class="card-time">
          {{ timeText }}
          <span v-if="!session.time" class="card-tba">{{ timeTba }}</span>
        </span>
        <span class="card-kind">{{ t(kindLabel[session.kind]) }}</span>
      </div>

      <h4 class="card-title">{{ t(session.title) }}</h4>
      <p class="card-summary">{{ t(session.summary) }}</p>

      <div class="card-foot">
        <span class="card-venue">
          <svg class="ico" viewBox="0 0 16 16" aria-hidden="true">
            <path
              d="M8 1.6c-2.5 0-4.5 2-4.5 4.5 0 3.2 4.5 8.3 4.5 8.3s4.5-5.1 4.5-8.3c0-2.5-2-4.5-4.5-4.5Zm0 6.2a1.7 1.7 0 1 1 0-3.4 1.7 1.7 0 0 1 0 3.4Z"
            />
          </svg>
          {{ t(session.venue) }}
        </span>
        <span v-if="session.badge" class="card-badge">{{ t(session.badge) }}</span>
      </div>

      <ul v-if="session.speakers.length" class="card-speakers">
        <li v-for="s in session.speakers" :key="s.name">
          <strong>{{ s.name }}</strong>
          <span v-if="s.title">｜{{ t(s.title) }}</span>
        </li>
      </ul>
    </div>
  </article>
</template>

<style scoped>
.card {
  position: relative;
  display: grid;
  grid-template-columns: 3px minmax(0, 1fr);
  gap: 0;
  background: linear-gradient(180deg, var(--site-overlay-1), var(--site-overlay-1));
  border: 1px solid var(--line-dark);
  border-radius: 14px;
  overflow: hidden;
  transition: border-color 0.25s ease, transform 0.25s ease, background 0.25s ease;
}

.card:hover {
  border-color: var(--site-line-3);
  transform: translateY(-2px);
}

.card-rail {
  background: var(--c-violet);
}

.card[data-kind='keynote'] .card-rail {
  background: var(--acid);
}
.card[data-kind='panel'] .card-rail {
  background: var(--c-violet);
}
.card[data-kind='roadshow'] .card-rail {
  background: var(--c-magenta);
}
.card[data-kind='reception'] .card-rail {
  background: var(--c-gold);
}
.card[data-kind='expo'] .card-rail {
  background: var(--c-blue);
}
.card[data-kind='live'] .card-rail {
  background: var(--live);
}

.card-body {
  padding: clamp(16px, 1.8vw, 22px) clamp(16px, 2vw, 24px);
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
}

.card-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 12px;
  font: 500 13px/1.2 var(--font-mono);
  letter-spacing: 0.02em;
  color: var(--on-dark-2);
}

.card-time {
  display: inline-flex;
  align-items: baseline;
  gap: 6px;
  color: var(--on-dark);
}

.card-tba {
  color: var(--on-dark-3);
  font-size: 11px;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.card-kind {
  padding: 3px 9px;
  border: 1px solid var(--line-dark);
  border-radius: 999px;
  font-size: 11px;
  letter-spacing: 0.08em;
  color: var(--on-dark-2);
  white-space: nowrap;
}

.card-title {
  margin: 0;
  font: 600 clamp(17px, 1.5vw, 20px) / 1.35 var(--font-display);
  letter-spacing: -0.01em;
  color: var(--on-dark);
  text-wrap: pretty;
}

.card-summary {
  margin: 0;
  font-size: 14px;
  line-height: 1.65;
  color: var(--on-dark-2);
}

.card-foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 14px;
  font-size: 12.5px;
  color: var(--on-dark-3);
}

.card-venue {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  overflow-wrap: anywhere;
}

.ico {
  width: 13px;
  height: 13px;
  flex: none;
  fill: currentColor;
}

.card-badge {
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--site-highlight-soft);
  color: var(--acid);
  font-size: 11px;
  letter-spacing: 0.04em;
}

.card-speakers {
  margin: 2px 0 0;
  padding: 10px 0 0;
  border-top: 1px dashed var(--line-dark);
  list-style: none;
  display: grid;
  gap: 4px;
  font-size: 13px;
  color: var(--on-dark-2);
}

.card-speakers strong {
  color: var(--on-dark);
  font-weight: 600;
}
</style>