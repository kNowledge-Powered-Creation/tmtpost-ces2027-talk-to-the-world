<script setup lang="ts">
/**
 * 嘉宾详情页：`/speaker/:name` 与 `/en/speaker/:name` 共用。
 *
 * 路由参数接受 slug、中文姓名或英文姓名（见 `resolveSpeaker`），
 * 由服务端 SSR 直出姓名、职务与参与议程；嘉宾数据取自真实活动名单。
 */
import { coPanelistsOf, resolveSpeaker, speakers } from '~/utils/site'
import { readSpeakerParam, toSpeakerPath } from '~/contract/speaker'
import { useSectionMessages } from '~/composables/useSectionMessages'

const { locale, copy, switchHref, localePath } = useSectionMessages((all) => all)
const route = useRoute()

const person = computed(() => resolveSpeaker(readSpeakerParam(route.params.name).name))

if (!person.value) {
  throw createError({ statusCode: 404, statusMessage: 'Speaker not found', fatal: true, data: undefined })
}

const coPanelists = computed(() => (person.value ? coPanelistsOf(person.value) : []))
const others = computed(() => speakers.filter((item) => item.slug !== person.value?.slug).slice(0, 8))

useHead(() => ({
  title: person.value ? `${person.value.name[locale.value]} · ${copy.value.meta.title}` : copy.value.meta.title,
  htmlAttrs: { lang: copy.value.meta.htmlLang },
  meta: [
    {
      name: 'description',
      content: person.value ? `${person.value.name[locale.value]} — ${person.value.title[locale.value]}` : copy.value.meta.description,
    },
    { property: 'og:type', content: 'profile' },
  ],
}))
</script>

<template>
  <div class="detail">
    <a class="skip-link" href="#main-content">{{ copy.a11y.skipToContent }}</a>
    <SiteHeader
      :locale="locale"
      :current-path="route.fullPath"
      :share-title="person ? person.name[locale] : copy.meta.title"
      :share-text="person ? person.title[locale] : copy.meta.description"
    />

    <main id="main-content">
      <SpeakerProfile
        v-if="person"
        :copy="copy.speakers"
        :person="person"
        :locale="locale"
        :co-panelists="coPanelists"
      />

      <section v-if="person" class="more shell">
        <h2 class="more__title">{{ copy.speakers.detailMore }}</h2>
        <ul class="more__list">
          <li v-for="other in others" :key="other.slug">
            <NuxtLink :to="toSpeakerPath(other.slug, locale)" class="more__card">
              <img :src="other.avatar" :alt="other.name[locale]" width="80" height="80" loading="lazy" />
              <span>{{ other.name[locale] }}</span>
            </NuxtLink>
          </li>
        </ul>
      </section>
    </main>

    <SiteFooter :copy="copy.footer" />
    <p class="visually-hidden" data-testid="locale-marker">{{ locale }}</p>
    <p class="visually-hidden" data-testid="switch-href">{{ switchHref }}</p>
  </div>
</template>

<style scoped>
.detail {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--site-bg);
}

.more {
  padding-bottom: var(--sec-y);
}

.more__title {
  margin: 0 0 18px;
  font: 600 12px/1.4 var(--font-mono);
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: var(--acid);
}

.more__list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 12px;
}

.more__card {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px;
  border: 1px solid var(--line-dark);
  border-radius: 10px;
  text-decoration: none;
  color: var(--on-dark-2);
  font-size: 13px;
  min-width: 0;
}

.more__card:hover {
  border-color: var(--acid);
  color: var(--on-dark);
}

.more__card img {
  width: 40px;
  height: 40px;
  object-fit: cover;
  flex: 0 0 auto;
  border-radius: 6px;
}

.more__card span {
  overflow-wrap: anywhere;
}
</style>