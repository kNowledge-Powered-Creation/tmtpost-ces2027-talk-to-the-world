<script setup lang="ts">
import type { Locale, Speaker } from '~/utils/site'
import type { SpeakerLabels } from '#shared/i18n/types'
import { toSpeakerPath } from '~/contract/speaker'

/**
 * 嘉宾板块：头像 + 姓名 + title 列表，姓名链到 `/speaker/:name` 详情页。
 * 文案取自全站文案包（`SiteCopy.speakers`），数据来自 `app/utils/speakers.json`。
 */
const props = defineProps<{ copy: SpeakerLabels; locale: Locale; speakers: Speaker[]; limit?: number }>()

const visible = computed(() => (props.limit ? props.speakers.slice(0, props.limit) : props.speakers))
const speakerHref = (slug: string) => toSpeakerPath(slug, props.locale)
</script>

<template>
  <section id="speakers" class="speaker-section">
    <header class="speaker-section__head">
      <p class="eyebrow">{{ copy.eyebrow }}</p>
      <h2 class="section-title">{{ copy.title }}</h2>
      <p class="speaker-section__lead">{{ copy.lead }}</p>
      <p class="speaker-section__meta">
        <span>{{ copy.countLabel(speakers.length) }}</span>
        <span class="dot" aria-hidden="true">·</span>
        <span>{{ copy.orderNote }}</span>
      </p>
    </header>

    <ul v-if="visible.length" class="speaker-grid">
      <li v-for="person in visible" :key="person.slug" class="speaker-grid__cell">
        <NuxtLink
          :to="speakerHref(person.slug)"
          class="speaker-card"
          :aria-label="copy.cardAria(person.name[locale])"
        >
          <span class="speaker-card__media">
            <img
              :src="person.avatar"
              :alt="person.name[locale]"
              width="480"
              height="480"
              loading="lazy"
              decoding="async"
            >
          </span>
          <span class="speaker-card__body">
            <span class="speaker-card__name">{{ person.name[locale] }}</span>
            <span class="speaker-card__title">{{ person.title[locale] }}</span>
          </span>
        </NuxtLink>
      </li>
    </ul>
    <p v-else class="speaker-section__empty">{{ copy.empty }}</p>
  </section>
</template>

<style scoped>
.speaker-section {
  padding: clamp(64px, 9vw, 132px) clamp(16px, 5vw, 72px);
  background: var(--site-bg);
  color: var(--site-text);
}

.speaker-section__head {
  max-width: 1180px;
  margin: 0 auto clamp(32px, 4vw, 56px);
}

.eyebrow {
  margin: 0 0 12px;
  font: 600 12px/1.4 'Helvetica Neue', Arial, sans-serif;
  letter-spacing: 0.32em;
  text-transform: uppercase;
  color: var(--site-amber);
}

.section-title {
  margin: 0 0 16px;
  font-size: clamp(34px, 5vw, 64px);
  line-height: 1.05;
  font-weight: 700;
  letter-spacing: -0.01em;
}

.speaker-section__lead {
  margin: 0 0 14px;
  max-width: 62ch;
  font-size: clamp(15px, 1.6vw, 18px);
  line-height: 1.7;
  color: var(--site-cream);
}

.speaker-section__meta {
  margin: 0;
  font-size: 13px;
  letter-spacing: 0.04em;
  color: var(--site-text-muted);
}

.dot {
  padding: 0 8px;
}

.speaker-grid {
  max-width: 1180px;
  margin: 0 auto;
  padding: 0;
  list-style: none;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: clamp(14px, 2vw, 28px);
}

.speaker-grid__cell {
  min-width: 0;
}

.speaker-card {
  display: flex;
  flex-direction: column;
  height: 100%;
  text-decoration: none;
  color: inherit;
  border: 1px solid var(--site-line-2);
  background: linear-gradient(180deg, var(--site-overlay-2), transparent);
  transition: border-color 0.25s ease, transform 0.25s ease;
}

.speaker-card:hover,
.speaker-card:focus-visible {
  border-color: var(--site-amber);
  transform: translateY(-3px);
}

.speaker-card:focus-visible {
  outline: 2px solid var(--site-amber);
  outline-offset: 2px;
}

.speaker-card__media {
  display: block;
  aspect-ratio: 1 / 1;
  overflow: hidden;
  background: var(--site-bg-elevated);
}

.speaker-card__media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: grayscale(1) contrast(1.02);
  transition: filter 0.35s ease, transform 0.35s ease;
}

.speaker-card:hover .speaker-card__media img,
.speaker-card:focus-visible .speaker-card__media img {
  filter: grayscale(0);
  transform: scale(1.04);
}

.speaker-card__body {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 14px 14px 18px;
}

.speaker-card__name {
  font-size: 17px;
  font-weight: 600;
  letter-spacing: 0.01em;
  overflow-wrap: anywhere;
}

.speaker-card__title {
  font-size: 12.5px;
  line-height: 1.55;
  color: var(--site-text-muted);
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  overflow-wrap: anywhere;
}

.speaker-section__empty,
.speaker-section__index-note {
  max-width: 1180px;
  margin: 24px auto 0;
  font-size: 13px;
  color: var(--site-text-faint);
}

@media (max-width: 420px) {
  .speaker-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .speaker-card__body {
    padding: 10px 10px 14px;
  }

  .speaker-card__name {
    font-size: 15px;
  }
}
</style>