<script setup lang="ts">
import type { NewsItem } from '#shared/types/news'

const props = defineProps<{
  item: NewsItem
  kindLabel: string
  readsLabel: string
  titleLang: 'zh-CN' | 'en'
}>()

const durationLabel = computed(() => {
  const total = props.item.durationSeconds
  if (!total) return ''
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`
})
</script>

<template>
  <article class="news-card" :class="[`news-card--${item.kind}`, { 'news-card--plain': !item.cover }]">
    <a class="news-card__link" :href="item.url" target="_blank" rel="noopener noreferrer">
      <div class="news-card__media">
        <img
          v-if="item.cover"
          class="news-card__image"
          :src="item.cover"
          :alt="item.title"
          loading="lazy"
          decoding="async"
        />
        <span class="news-card__kind">{{ kindLabel }}</span>
        <span v-if="durationLabel" class="news-card__duration">{{ durationLabel }}</span>
      </div>

      <div class="news-card__body">
        <!-- 标题按实际语言标注 lang，便于排版与读屏识别 -->
        <h3 class="news-card__title" :lang="titleLang">{{ item.title }}</h3>
        <p v-if="item.summary" class="news-card__summary" :lang="titleLang">{{ item.summary }}</p>
        <div class="news-card__meta">
          <span class="news-card__source" :lang="titleLang">{{ item.source }}</span>
          <span v-if="item.publishedLabel" class="news-card__time">{{ item.publishedLabel }}</span>
          <span v-if="readsLabel" class="news-card__reads">{{ readsLabel }}</span>
        </div>
      </div>
    </a>
  </article>
</template>