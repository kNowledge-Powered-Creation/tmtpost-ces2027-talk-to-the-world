<script setup lang="ts">
/**
 * 首页（`/` 与 `/en/` 共用）：首屏 HTML 由服务端直出全部板块。
 *
 * 语言只由 i18n 的当前 locale 决定（`/` → zh，`/en/` → en），
 * 因此服务端与客户端渲染出的文案逐字相同；导航条接收同一份骨架顺序与文案包，
 * 锚点菜单顺序与页面板块顺序同源。
 */
import { speakers } from '~/utils/site'
import { ticketsZh } from '~/data/tickets.zh'
import { ticketsEn } from '~/data/tickets.en'
import { useSectionMessages } from '~/composables/useSectionMessages'

const { copy, switchHref, locale } = useSectionMessages((all) => all)
const route = useRoute()

const tickets = computed(() => (locale.value === 'en' ? ticketsEn : ticketsZh))

/** 票务早鸟价判定用的「今天」：服务端定值并下发，避免两端时区不同导致价格跳动。 */
const today = useServerDate()

useHead(() => ({
  title: copy.value.meta.title,
  htmlAttrs: { lang: copy.value.meta.htmlLang },
  meta: [
    { name: 'description', content: copy.value.meta.description },
    { property: 'og:title', content: copy.value.meta.title },
    { property: 'og:description', content: copy.value.meta.description },
    { property: 'og:locale', content: copy.value.meta.ogLocale },
    { property: 'og:type', content: 'website' },
  ],
  link: [{ rel: 'canonical', href: `${route.path}` }],
}))
</script>

<template>
  <div class="page">
    <a class="skip-link" href="#main-content">{{ copy.a11y.skipToContent }}</a>
    <SiteHeader
      :locale="locale"
      :current-path="route.fullPath"
      :share-title="copy.meta.title"
      :share-text="copy.meta.description"
    />
    <main id="main-content">
      <SiteSections :copy="copy" :locale="locale" :tickets="tickets" :today="today" />
    </main>
    <SiteFooter :copy="copy.footer" />
    <p class="visually-hidden" data-testid="locale-marker">{{ locale }}</p>
    <p class="visually-hidden" data-testid="switch-href">{{ switchHref }}</p>
  </div>
</template>

<style scoped>
.page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--site-bg);
}
</style>