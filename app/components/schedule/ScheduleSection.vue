<script setup lang="ts">
import type { SiteCopy } from '#shared/i18n/types'
import { agendaDays } from '~/data/agenda'
import AgendaSessionCard from './AgendaSessionCard.vue'
import type { AgendaDay, Locale, Slot } from './types'

/**
 * 日程板块：按日期切换议程。
 * 文案（标题、时区说明、计数、待公布标记）取自全站文案包 `SiteCopy.agenda`；
 * 议程本体来自 `~/data/agenda`，每条字段都是 `{ zh, en }` 对。
 */
const props = defineProps<{
  locale: Locale
  copy: SiteCopy['agenda']
  /** Optional override so the section can also be embedded outside the page. */
  days?: AgendaDay[]
}>()

const t = (v: { zh: string; en: string }) => v[props.locale]
const days = computed(() => props.days ?? agendaDays)

const route = useRoute()
const router = useRouter()

const isValidDate = (value: unknown): value is string =>
  typeof value === 'string' && days.value.some((d) => d.date === value)

/** First paint (including SSR) uses `?date=` when it matches a real show day. */
const activeDate = ref<string>(
  isValidDate(route.query.date) ? route.query.date : days.value[0]!.date
)

const activeIndex = computed(() => {
  const i = days.value.findIndex((d) => d.date === activeDate.value)
  return i < 0 ? 0 : i
})

const activeDay = computed<AgendaDay>(() => days.value[activeIndex.value]!)

/** Keep the address bar in sync so a day can be shared and restored on reload. */
const selectDay = async (date: string) => {
  if (date === activeDate.value || !isValidDate(date)) return
  activeDate.value = date
  await router.replace({ query: { ...route.query, date } })
  await nextTick()
  // On the narrow scroll-strip the newly selected tab may be off-screen.
  revealTab(date, true)
}

watch(
  () => route.query.date,
  (value) => {
    if (isValidDate(value) && value !== activeDate.value) activeDate.value = value
  }
)

const slotOrder: Slot[] = ['allday', 'morning', 'afternoon', 'evening']
const slotLabel: Record<Slot, { zh: string; en: string }> = {
  allday: { zh: '全天', en: 'All day' },
  morning: { zh: '上午', en: 'Morning' },
  afternoon: { zh: '下午', en: 'Afternoon' },
  evening: { zh: '晚间', en: 'Evening' }
}

/** Session groups for the active day, empty buckets removed. */
const groups = computed(() =>
  slotOrder
    .map((slot) => ({ slot, sessions: activeDay.value.sessions.filter((s) => s.slot === slot) }))
    .filter((g) => g.sessions.length > 0)
)

const tabsRef = ref<HTMLElement | null>(null)

/** Bring a tab into view inside the narrow scroll-strip (no-op when it already is). */
const revealTab = (date: string, smooth = false) => {
  tabsRef.value
    ?.querySelector<HTMLElement>(`#tab-${date}`)
    ?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'nearest', inline: 'nearest' })
}

onMounted(() => revealTab(activeDate.value))

const focusTab = (index: number) => {
  const list = tabsRef.value?.querySelectorAll<HTMLButtonElement>('[role="tab"]')
  list?.[index]?.focus()
}

/** Roving-tabindex keyboard model: arrows move and select, Home/End jump. */
const onTabKeydown = async (event: KeyboardEvent, index: number) => {
  const last = days.value.length - 1
  let next = index
  if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = index === last ? 0 : index + 1
  else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = index === 0 ? last : index - 1
  else if (event.key === 'Home') next = 0
  else if (event.key === 'End') next = last
  else return
  event.preventDefault()
  await selectDay(days.value[next]!.date)
  focusTab(next)
}
</script>

<template>
  <section id="schedule" class="schedule" :lang="locale === 'zh' ? 'zh-CN' : 'en'">
    <div class="wrap">
      <header class="head">
        <div class="head-meta">
          <span class="head-kicker">{{ copy.kicker }}</span>
          <span class="head-bar" aria-hidden="true" />
          <span class="head-count">
            {{ copy.countLabel(days.length) }}
          </span>
        </div>
        <h2 class="head-title">{{ copy.title }}</h2>
        <p class="head-lead">{{ copy.lead }}</p>
      </header>

      <div ref="tabsRef" class="tabs" role="tablist" :aria-label="copy.title">
        <button
          v-for="(day, i) in days"
          :key="day.date"
          :id="`tab-${day.date}`"
          class="tab"
          role="tab"
          type="button"
          :aria-selected="day.date === activeDate"
          :aria-controls="`panel-${day.date}`"
          :tabindex="day.date === activeDate ? 0 : -1"
          :data-active="day.date === activeDate"
          @click="selectDay(day.date)"
          @keydown="onTabKeydown($event, i)"
        >
          <span class="tab-index">{{ day.index }}</span>
          <span class="tab-date">
            <span class="tab-label">{{ t(day.dateLabel) }}</span>
            <span class="tab-weekday">{{ t(day.weekday) }}</span>
          </span>
          <span class="tab-theme">{{ t(day.theme) }}</span>
        </button>
      </div>

      <div
        :id="`panel-${activeDate}`"
        class="panel"
        role="tabpanel"
        :aria-labelledby="`tab-${activeDate}`"
        tabindex="0"
      >
        <div class="panel-head">
          <h3 class="panel-title">
            <span class="panel-day">{{ activeDay.index }}</span>
            {{ t(activeDay.dateLabel) }} {{ t(activeDay.weekday) }} · {{ t(activeDay.theme) }}
          </h3>
          <p class="panel-note">{{ copy.timezoneNote }}</p>
        </div>

        <div class="timeline">
          <div v-for="group in groups" :key="`${activeDate}-${group.slot}`" class="group">
            <div class="group-label">
              <span class="group-name">{{ t(slotLabel[group.slot]) }}</span>
              <span class="group-count">{{ group.sessions.length }}</span>
            </div>
            <div class="group-list">
              <AgendaSessionCard
                v-for="session in group.sessions"
                :key="session.id"
                :session="session"
                :locale="locale"
                :time-tba="copy.timeTba"
              />
            </div>
          </div>
        </div>

        <p class="tba-note">{{ copy.speakersTba }}</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.schedule {
  padding: var(--sec-y) 0 calc(var(--sec-y) * 1.2);
  background: var(--ink);
  position: relative;
  overflow: hidden;
}

.wrap {
  width: min(1180px, 100% - clamp(32px, 6vw, 96px));
  margin-inline: auto;
}

.head {
  display: grid;
  gap: 12px;
  margin-bottom: var(--head-gap);
}

.head-meta {
  display: flex;
  align-items: center;
  gap: 12px;
  font: 500 12px/1 var(--font-mono);
  letter-spacing: 0.14em;
  color: var(--on-dark-3);
}

.head-kicker {
  text-transform: uppercase;
}

.head-bar {
  width: 36px;
  height: 3px;
  border-radius: 3px;
  background: var(--spectrum);
}

.head-title {
  margin: 0;
  font: 700 clamp(30px, 3.9vw, 52px) / 1.12 var(--font-display);
  letter-spacing: -0.02em;
  color: var(--on-dark);
}

.head-lead {
  margin: 0;
  max-width: 62ch;
  font-size: 14.5px;
  line-height: 1.7;
  color: var(--on-dark-2);
}

.tabs {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
  margin-bottom: clamp(20px, 2.4vw, 30px);
}

.tab {
  display: grid;
  gap: 2px;
  padding: 12px 14px;
  text-align: left;
  background: var(--site-overlay-1);
  border: 1px solid var(--line-dark);
  border-radius: 12px;
  cursor: pointer;
  transition: background 0.2s ease, border-color 0.2s ease, transform 0.2s ease;
  min-width: 0;
}

.tab:hover {
  background: var(--site-overlay-2);
  border-color: var(--site-line-3);
}

.tab[data-active='true'] {
  background: var(--site-line-2);
  border-color: var(--site-text-faint);
  transform: translateY(-1px);
}

.tab[data-active='true']::after {
  content: '';
  position: absolute;
}

.tab-index {
  font: 500 10.5px/1 var(--font-mono);
  letter-spacing: 0.14em;
  color: var(--on-dark-3);
}

.tab[data-active='true'] .tab-index {
  color: var(--acid);
}

.tab-date {
  display: flex;
  align-items: baseline;
  gap: 6px;
  min-width: 0;
}

.tab-label {
  font: 600 clamp(15px, 1.4vw, 18px) / 1.2 var(--font-display);
  color: var(--on-dark);
  white-space: nowrap;
}

.tab-weekday {
  font-size: 11.5px;
  color: var(--on-dark-3);
  white-space: nowrap;
}

.tab-theme {
  font-size: 12px;
  color: var(--on-dark-2);
  overflow-wrap: anywhere;
}

.panel {
  border-top: 1px solid var(--line-dark);
  padding-top: clamp(18px, 2.2vw, 26px);
}

.panel-head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px 20px;
  margin-bottom: clamp(16px, 2vw, 24px);
}

.panel-title {
  margin: 0;
  font: 600 clamp(16px, 1.6vw, 20px) / 1.4 var(--font-display);
  color: var(--on-dark);
}

.panel-day {
  font: 500 12px/1 var(--font-mono);
  letter-spacing: 0.1em;
  color: var(--on-dark-3);
  margin-right: 8px;
}

.panel-note {
  margin: 0;
  font-size: 12px;
  color: var(--on-dark-3);
}

.timeline {
  display: grid;
  gap: clamp(18px, 2.2vw, 26px);
}

.group {
  display: grid;
  grid-template-columns: 108px minmax(0, 1fr);
  gap: clamp(12px, 2vw, 24px);
  align-items: start;
}

.group-label {
  display: flex;
  align-items: center;
  gap: 8px;
  padding-top: 4px;
  position: sticky;
  top: 16px;
}

.group-name {
  font: 500 12.5px/1 var(--font-mono);
  letter-spacing: 0.08em;
  color: var(--on-dark-2);
  white-space: nowrap;
}

.group-count {
  display: inline-grid;
  place-items: center;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  border-radius: 999px;
  background: var(--site-overlay-2);
  font: 500 10.5px/1 var(--font-mono);
  color: var(--on-dark-3);
}

.group-list {
  display: grid;
  gap: var(--gap);
  min-width: 0;
}

.tba-note {
  margin: clamp(18px, 2vw, 24px) 0 0;
  font-size: 12.5px;
  color: var(--on-dark-3);
}

/* Tablet: tabs stay two-up so the labels never squeeze. */
@media (max-width: 900px) {
  .tabs {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

/* Narrow phones: scrollable tab strip, single-column timeline. */
@media (max-width: 640px) {
  .wrap {
    width: min(1180px, 100% - 32px);
  }

  .tabs {
    display: flex;
    gap: 8px;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;
    padding-bottom: 4px;
    /* Right-edge fade hints that the strip scrolls; mask keeps the cards intact. */
    mask-image: linear-gradient(90deg, #000 0, #000 calc(100% - 28px), transparent 100%);
    -webkit-mask-image: linear-gradient(90deg, #000 0, #000 calc(100% - 28px), transparent 100%);
  }

  .tabs::-webkit-scrollbar {
    display: none;
  }

  .tab {
    flex: 0 0 auto;
    min-width: 148px;
    scroll-snap-align: start;
  }

  .group {
    grid-template-columns: minmax(0, 1fr);
    gap: 8px;
  }

  .group-label {
    position: static;
  }

  .panel-head {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>