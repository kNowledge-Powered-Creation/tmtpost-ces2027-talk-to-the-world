<script setup lang="ts">
import type { NewsItem, TopicFeed } from '#shared/types/news'
import type { NewsLabels } from '#shared/i18n/types'
import type { LocaleCode } from '#shared/i18n/locales'
import { EN_TOPIC_TITLES, localizeNewsItems } from '#shared/i18n/news-en'
import NewsCard from './NewsCard.vue'

/** 首屏固定展示条数：收起时只渲染这么多卡片，其余不进入 DOM。 */
const NEWS_COLLAPSED_COUNT = 4

const props = defineProps<{ copy: NewsLabels; locale: LocaleCode }>()

/**
 * SSR 直出：useFetch 在服务端完成取数并内联进 payload，
 * 首屏 HTML 已含完整卡片，客户端接管时不再重复请求。
 * key 带上语言：英文页与中文页取的是不同条目映射，共用缓存会串语言。
 */
const { data, error, pending, refresh } = await useFetch<TopicFeed>('/api/news/topic', {
  key: `news-topic-section-${props.locale}`,
  server: true,
  lazy: false,
  default: () => ({ topic: { id: '', title: '', description: '', url: '' }, items: [], fetchedAt: '' })
})

const expanded = ref(false)

const allItems = computed(() => localizeNewsItems(data.value?.items ?? [], props.locale))
const hasOverflow = computed(() => allItems.value.length > NEWS_COLLAPSED_COUNT)

/** 收起时只切出前 4 条，模板 v-for 渲染该切片，多余卡片不进 DOM。 */
const visibleItems = computed(() => {
  if (expanded.value || allItems.value.length <= NEWS_COLLAPSED_COUNT) return allItems.value
  return allItems.value.slice(0, NEWS_COLLAPSED_COUNT)
})

/** 板块标题直接取上游专题名（中文页上游原名、英文页对照英文名），保证标题与所渲染新闻一致。 */
const sectionTitle = computed(() => {
  const topic = data.value?.topic
  if (!topic?.title) return props.copy.sectionTitle
  return props.locale === 'zh' ? topic.title : (EN_TOPIC_TITLES[topic.id] ?? props.copy.sectionTitle)
})

const countText = computed(() =>
  props.copy.countTemplate
    .replace('{total}', String(allItems.value.length))
    .replace('{shown}', String(visibleItems.value.length))
)

const kindLabelByKind = computed<Record<NewsItem['kind'], string>>(() => ({
  article: props.copy.kindArticle,
  video: props.copy.kindVideo,
  flash: props.copy.kindFlash
}))

/** 阅读量按语言口径格式化：中文用「万」，英文用 K/M。 */
function formatReads(count: number): string {
  if (!count) return ''
  const short =
    props.locale === 'zh'
      ? count < 10000
        ? String(count)
        : `${Math.round((count / 10000) * 10) / 10}万`
      : count < 1000
        ? String(count)
        : count < 1_000_000
          ? `${Math.round((count / 1000) * 10) / 10}K`
          : `${Math.round((count / 1_000_000) * 10) / 10}M`
  return props.copy.readsTemplate.replace('{count}', short)
}
</script>

<template>
  <section id="news" class="news" aria-labelledby="news-heading">
    <div class="news__inner">
      <header class="news__header">
        <p class="news__kicker">{{ copy.sectionKicker }}</p>
        <div class="news__heading-row">
          <h2 id="news-heading" class="news__title">{{ sectionTitle }}</h2>
          <a
            v-if="data?.topic.url"
            class="news__source-link"
            :href="data.topic.url"
            target="_blank"
            rel="noopener noreferrer"
          >{{ copy.sourceTopic }}</a>
        </div>
        <p class="news__intro">{{ copy.sectionIntro }}</p>
        <p class="news__note">{{ copy.originalLanguageNote }}</p>
      </header>

      <p v-if="pending && !allItems.length" class="news__status">{{ copy.loading }}</p>

      <div v-else-if="error" class="news__status news__status--error" role="alert">
        <strong>{{ copy.errorTitle }}</strong>
        <button type="button" class="news__retry" @click="refresh()">{{ copy.errorRetry }}</button>
      </div>

      <p v-else-if="!allItems.length" class="news__status">
        <strong>{{ copy.emptyTitle }}</strong>
        <span>{{ copy.emptyBody }}</span>
      </p>

      <template v-else>
        <ul id="news-grid" class="news__grid">
          <li v-for="item in visibleItems" :key="item.id" class="news__cell">
            <NewsCard
              :item="item"
              :kind-label="kindLabelByKind[item.kind]"
              :reads-label="formatReads(item.readsCount)"
              :title-lang="item.titleLang"
            />
          </li>
        </ul>

        <footer class="news__footer">
          <p class="news__count" aria-live="polite">{{ countText }}</p>
          <button
            v-if="hasOverflow"
            type="button"
            class="news__toggle"
            :aria-expanded="expanded"
            aria-controls="news-grid"
            @click="expanded = !expanded"
          >
            <span>{{ expanded ? copy.collapse : copy.expand }}</span>
            <svg
              class="news__toggle-icon"
              :class="{ 'news__toggle-icon--up': expanded }"
              viewBox="0 0 16 16"
              aria-hidden="true"
            >
              <path d="M3 6l5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.6" />
            </svg>
          </button>
        </footer>
      </template>
    </div>
  </section>
</template>