<script setup lang="ts">
import type { LiveProgram } from '~~/shared/types/live'
import type { LiveLabels } from '#shared/i18n/types'
import type { LocaleCode } from '#shared/i18n/locales'
import { formatDuration, formatStartTime } from '#shared/i18n/live'

/**
 * 右侧「更多直播节目」列表。
 * 点击条目切换左侧播放器；当前播放条目高亮。
 */
const props = defineProps<{
  copy: LiveLabels
  locale: LocaleCode
  programs: LiveProgram[]
  activeId: string | null
}>()

const emit = defineEmits<{ select: [id: string] }>()

const durationLabel = (program: LiveProgram) =>
  program.status === 'live'
    ? props.copy.statusLive
    : formatDuration(program.durationSeconds, props.copy.durationUnknown)
</script>

<template>
  <div class="program-list">
    <header class="program-list__head">
      <h3 class="program-list__title">{{ copy.listTitle }}</h3>
      <span class="program-list__count">{{ copy.listCount(programs.length) }}</span>
    </header>

    <p v-if="programs.length === 0" class="program-list__empty">{{ copy.listEmpty }}</p>

    <ul v-else class="program-list__items">
      <li v-for="program in programs" :key="program.id" class="program-list__item">
        <button
          type="button"
          class="program-list__button"
          :class="{ 'program-list__button--active': program.id === activeId }"
          :aria-pressed="program.id === activeId"
          @click="emit('select', program.id)"
        >
          <span class="program-list__thumb">
            <img
              v-if="program.coverUrl"
              :src="program.coverUrl"
              :alt="program.title"
              loading="lazy"
              referrerpolicy="no-referrer"
            >
            <span v-else class="program-list__thumb-fallback" aria-hidden="true">POLYV</span>
          </span>

          <span class="program-list__text">
            <span class="program-list__name">{{ program.title }}</span>
            <span class="program-list__facts">
              <span
                class="program-list__status"
                :class="`program-list__status--${program.status}`"
              >{{ program.status === 'live' ? copy.statusLive : copy.statusReplay }}</span>
              <span class="program-list__dot" aria-hidden="true">·</span>
              <span>{{ durationLabel(program) }}</span>
              <span class="program-list__dot" aria-hidden="true">·</span>
              <span>{{ formatStartTime(program.startedAt, locale, copy.timeUnknown) }}</span>
            </span>
          </span>
        </button>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.program-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
}

.program-list__head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
}

.program-list__title {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  letter-spacing: 0.01em;
  color: var(--site-text);
}

.program-list__count {
  font-size: 12px;
  color: var(--site-text-faint);
}

.program-list__empty {
  margin: 0;
  padding: 18px 0;
  font-size: 13px;
  color: var(--site-text-muted);
}

.program-list__items {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin: 0;
  padding: 0 4px 0 0;
  list-style: none;
  max-height: 402px;
  overflow-y: auto;
  scrollbar-width: thin;
}

.program-list__button {
  display: flex;
  align-items: stretch;
  gap: 12px;
  width: 100%;
  padding: 8px;
  border: 1px solid var(--site-overlay-2);
  border-radius: 10px;
  background: var(--site-overlay-1);
  color: inherit;
  text-align: left;
  cursor: pointer;
  transition: border-color 0.18s ease, background-color 0.18s ease;
}

.program-list__button:hover,
.program-list__button:focus-visible {
  border-color: var(--site-link-edge);
  background: var(--site-link-soft);
  outline: none;
}

.program-list__button--active {
  border-color: var(--site-link-fg);
  background: var(--site-link-soft);
}

.program-list__thumb {
  flex: none;
  width: 96px;
  aspect-ratio: 16 / 9;
  border-radius: 6px;
  overflow: hidden;
  background: var(--site-bg-elevated);
  display: flex;
  align-items: center;
  justify-content: center;
}

.program-list__thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.program-list__thumb-fallback {
  font-size: 11px;
  letter-spacing: 0.16em;
  color: var(--site-text-faint);
}

.program-list__text {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
  justify-content: center;
}

.program-list__name {
  font-size: 13px;
  line-height: 1.45;
  color: var(--site-text);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.program-list__facts {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  color: var(--site-text-faint);
  flex-wrap: wrap;
}

.program-list__status--live {
  color: var(--site-live);
  font-weight: 600;
}

.program-list__dot {
  opacity: 0.45;
}

@media (max-width: 900px) {
  .program-list__items {
    max-height: none;
  }
}
</style>