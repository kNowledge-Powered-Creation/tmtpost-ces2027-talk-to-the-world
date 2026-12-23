<script setup lang="ts">
/**
 * 全站错误页（404 与 5xx）。
 *
 * 语言由路径决定，与其它页面同一口径；文案取自全站文案包，
 * 因此英文路径下不会出现中文字符。
 */
import type { NuxtError } from '#app'
import { useSectionMessages } from '~/composables/useSectionMessages'

const props = defineProps<{ error: NuxtError }>()

const route = useRoute()
const { locale, copy, localePath } = useSectionMessages((all) => all)
const isNotFound = computed(() => props.error?.statusCode === 404)

useHead(() => ({
  title: isNotFound.value ? `404 · ${copy.value.meta.title}` : `${props.error?.statusCode ?? 500} · ${copy.value.meta.title}`,
  htmlAttrs: { lang: copy.value.meta.htmlLang },
}))
</script>

<template>
  <div class="error-page">
    <main class="error-page__main shell">
      <p class="error-page__code">{{ error?.statusCode ?? 500 }}</p>
      <h1 class="error-page__title">
        {{ isNotFound ? (locale === 'en' ? 'Page not found' : '页面不存在') : (locale === 'en' ? 'Something went wrong' : '页面出错') }}
      </h1>
      <p class="error-page__body">
        {{
          isNotFound
            ? (locale === 'en' ? 'The page you requested does not exist or has moved.' : '你访问的页面不存在或已移动。')
            : (locale === 'en' ? 'Please retry in a moment, or return to the home page.' : '请稍后重试，或返回首页继续浏览。')
        }}
      </p>
      <div class="error-page__actions">
        <a class="error-page__primary" :href="localePath('/')">
          {{ locale === 'en' ? 'Back to home' : '返回首页' }}
        </a>
        <a class="error-page__secondary" :href="`${localePath('/')}#speakers`">
          {{ copy.speakers.title }}
        </a>
      </div>
      <p v-if="route.path" class="error-page__path"><code>{{ route.path }}</code></p>
    </main>
  </div>
</template>

<style scoped>
.error-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  background: var(--ink, var(--site-bg));
  color: var(--on-dark, var(--site-text));
}

.error-page__main {
  padding-block: clamp(48px, 8vw, 120px);
  max-width: 720px;
}

.error-page__code {
  margin: 0 0 12px;
  font: 700 clamp(48px, 8vw, 96px)/1 var(--font-mono, monospace);
  color: var(--acid, var(--site-amber-fg));
}

.error-page__title {
  margin: 0 0 14px;
  font-size: clamp(24px, 3.4vw, 36px);
  line-height: 1.2;
}

.error-page__body {
  margin: 0 0 28px;
  font-size: 15px;
  line-height: 1.7;
  color: var(--on-dark-2, var(--site-text-muted));
}

.error-page__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.error-page__primary,
.error-page__secondary {
  padding: 10px 22px;
  border-radius: 999px;
  font-size: 14px;
  text-decoration: none;
}

.error-page__primary {
  background: var(--acid, var(--site-amber-fg));
  color: var(--site-bg);
  font-weight: 700;
}

.error-page__secondary {
  border: 1px solid var(--line-dark, var(--site-line-1));
  color: var(--on-dark, var(--site-text));
}

.error-page__path {
  margin: 24px 0 0;
  font-size: 12.5px;
  color: var(--on-dark-3, var(--site-text-faint));
  overflow-wrap: anywhere;
}
</style>