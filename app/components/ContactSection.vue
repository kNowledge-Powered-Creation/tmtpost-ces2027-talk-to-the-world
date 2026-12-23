<script setup lang="ts">
import type { SiteCopy } from '#shared/i18n/types'
import type { LocaleCode } from '#shared/i18n/locales'
import { CONTACT_ENTRIES } from '~/data/contact'

/**
 * 联系我们板块：地址、电话、商务/媒体/招聘邮箱与公众号。
 * 标签取自全站文案包（`SiteCopy.contact`），取值来自 `~/data/contact` 的双语条目，
 * 因此中英页面各自只出现本语言的地址与称谓。
 */
const props = defineProps<{ contact: SiteCopy['contact']; locale: LocaleCode }>()

const copiedId = ref('')

async function copyValue(id: string, value: string) {
  if (import.meta.server) return
  try {
    await navigator.clipboard.writeText(value)
    copiedId.value = id
    setTimeout(() => {
      if (copiedId.value === id) copiedId.value = ''
    }, 2000)
  } catch {
    copiedId.value = ''
  }
}
</script>

<template>
  <section
    id="contact"
    class="contact"
    :lang="props.locale === 'en' ? 'en' : 'zh-CN'"
    aria-labelledby="contact-title"
  >
    <div class="shell contact__inner">
      <header class="contact__head">
        <p class="contact__eyebrow">{{ contact.eyebrow }}</p>
        <h2 id="contact-title" class="contact__title">{{ contact.title }}</h2>
        <p class="contact__lede">{{ contact.lede }}</p>
      </header>

      <ul class="contact__grid">
        <li v-for="entry in CONTACT_ENTRIES" :key="entry.id" class="contact__card">
          <p class="contact__label">{{ contact.labels[entry.id] }}</p>
          <a v-if="entry.href" class="contact__value contact__value--link" :href="entry.href">
            {{ entry.value[locale] }}
          </a>
          <p v-else class="contact__value">{{ entry.value[locale] }}</p>
          <button
            type="button"
            class="contact__copy"
            @click="copyValue(entry.id, entry.value[locale])"
          >{{ copiedId === entry.id ? contact.copied : contact.copy }}</button>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.contact {
  padding-block: var(--sec-y);
  background: var(--ink);
  color: var(--on-dark);
}

.contact__inner {
  display: flex;
  flex-direction: column;
  gap: clamp(24px, 3.6vw, 44px);
}

.contact__head {
  max-width: 720px;
}

.contact__eyebrow {
  margin: 0 0 12px;
  font: 600 12px/1.4 var(--font-mono);
  letter-spacing: 0.22em;
  color: var(--acid);
}

.contact__title {
  margin: 0 0 14px;
  font-size: clamp(26px, 3.4vw, 40px);
  line-height: 1.16;
  font-weight: 700;
}

.contact__lede {
  margin: 0;
  font-size: 15px;
  line-height: 1.7;
  color: var(--on-dark-2);
}

.contact__grid {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr));
  gap: var(--gap);
}

.contact__card {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: var(--pad);
  background: var(--site-overlay-1);
  border: 1px solid var(--line-dark);
  border-radius: 14px;
  min-width: 0;
}

.contact__label {
  margin: 0;
  font-size: 12px;
  letter-spacing: 0.12em;
  color: var(--on-dark-3);
}

.contact__value {
  margin: 0;
  font-size: 15px;
  line-height: 1.6;
  color: var(--on-dark);
  overflow-wrap: anywhere;
}

.contact__value--link {
  text-decoration: none;
  color: var(--acid);
}

.contact__value--link:hover {
  text-decoration: underline;
}

.contact__copy {
  align-self: flex-start;
  margin-top: 4px;
  padding: 4px 12px;
  font: 500 12px/1.6 inherit;
  border: 1px solid var(--line-dark);
  border-radius: 999px;
  background: transparent;
  color: var(--on-dark-2);
  cursor: pointer;
}

.contact__copy:hover {
  border-color: var(--acid);
  color: var(--acid);
}
</style>