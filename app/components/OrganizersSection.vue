<script setup lang="ts">
import type { SiteCopy } from '#shared/i18n/types'
import type { LocaleCode } from '#shared/i18n/locales'

/**
 * 主办单位板块：主办方、联合呈现与展会主办方的角色与简介。
 * 文案与单位条目均来自全站文案包（`SiteCopy.organizers`），中英两套同构，
 * 因此英文页不会出现中文单位名或中文简介。
 */
const props = defineProps<{ organizers: SiteCopy['organizers']; locale: LocaleCode }>()
</script>

<template>
  <section
    id="organizers"
    class="organizers"
    :lang="props.locale === 'en' ? 'en' : 'zh-CN'"
    aria-labelledby="organizers-title"
  >
    <div class="shell organizers__inner">
      <header class="organizers__head">
        <p class="organizers__eyebrow">{{ organizers.eyebrow }}</p>
        <h2 id="organizers-title" class="organizers__title">{{ organizers.title }}</h2>
        <p class="organizers__lede">{{ organizers.lede }}</p>
      </header>

      <div v-for="group in organizers.groups" :key="group.label" class="organizers__group">
        <h3 class="organizers__group-label">{{ group.label }}</h3>
        <ul class="organizers__grid">
          <li v-for="item in group.items" :key="item.name" class="organizers__card">
            <span class="organizers__logo">
              <img :src="item.logo" :alt="item.name" loading="lazy" decoding="async" />
            </span>
            <p class="organizers__role">{{ item.role }}</p>
            <h4 class="organizers__name">{{ item.name }}</h4>
            <p class="organizers__desc">{{ item.desc }}</p>
            <a
              v-if="item.url"
              class="organizers__link"
              :href="item.url"
              target="_blank"
              rel="noopener noreferrer"
              :aria-label="item.name"
            >{{ item.url.replace(/^https?:\/\//, '').replace(/\/$/, '') }}</a>
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>

<style scoped>
.organizers {
  padding-block: var(--sec-y);
  background: var(--ink-2);
  color: var(--on-dark);
}

.organizers__inner {
  display: flex;
  flex-direction: column;
  gap: clamp(28px, 4vw, 52px);
}

.organizers__head {
  max-width: 720px;
}

.organizers__eyebrow {
  margin: 0 0 12px;
  font: 600 12px/1.4 var(--font-mono);
  letter-spacing: 0.22em;
  color: var(--acid);
}

.organizers__title {
  margin: 0 0 14px;
  font-size: clamp(26px, 3.4vw, 40px);
  line-height: 1.16;
  font-weight: 700;
  color: var(--on-dark);
}

.organizers__lede {
  margin: 0;
  font-size: 15px;
  line-height: 1.7;
  color: var(--on-dark-2);
}

.organizers__group-label {
  margin: 0 0 16px;
  font-size: 12px;
  letter-spacing: 0.12em;
  font-weight: 500;
  color: var(--on-dark-3);
}

.organizers__grid {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr));
  gap: var(--gap);
}

.organizers__card {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: var(--pad);
  background: var(--site-overlay-1);
  border: 1px solid var(--line-dark);
  border-radius: 14px;
  min-width: 0;
}

.organizers__logo {
  display: block;
  height: 40px;
  width: auto;
  max-width: 100%;
}

.organizers__logo img {
  height: 100%;
  width: auto;
  max-width: 100%;
  object-fit: contain;
  object-position: left center;
}

.organizers__role {
  margin: 0;
  font-size: 12px;
  letter-spacing: 0.06em;
  color: var(--acid);
}

.organizers__name {
  margin: 0;
  font-size: 18px;
  font-weight: 700;
  color: var(--on-dark);
  overflow-wrap: anywhere;
}

.organizers__desc {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.7;
  color: var(--on-dark-2);
  overflow-wrap: anywhere;
}

.organizers__link {
  margin-top: auto;
  font-size: 12.5px;
  color: var(--on-dark-3);
  text-decoration: none;
  overflow-wrap: anywhere;
}

.organizers__link:hover {
  color: var(--acid);
}
</style>