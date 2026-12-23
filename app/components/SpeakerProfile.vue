<script setup lang="ts">
import type { Locale, Speaker } from '~/utils/site'
import { roleLabel } from '~/utils/site'
import type { SpeakerLabels } from '#shared/i18n/types'
import { toSpeakerPath } from '~/contract/speaker'

const props = defineProps<{ copy: SpeakerLabels; person: Speaker; locale: Locale; coPanelists: Speaker[] }>()

const primarySession = computed(() => props.person.sessions[0])
const speakerHref = (slug: string) => toSpeakerPath(slug, props.locale)
</script>

<template>
  <article class="profile">
    <div class="profile__media">
      <img
        :src="person.avatar"
        :alt="person.name[locale]"
        width="480"
        height="480"
        loading="eager"
      >
    </div>

    <div class="profile__body">
      <NuxtLink :to="`${locale === 'en' ? '/en' : ''}/#speakers`" class="profile__back">
        ← {{ copy.detailBack }}
      </NuxtLink>

      <h1 class="profile__name">{{ person.name[locale] }}</h1>
      <p class="profile__title">{{ person.title[locale] }}</p>

      <dl v-if="person.sessions.length" class="profile__facts">
        <div v-if="primarySession">
          <dt>{{ copy.detailRole }}</dt>
          <dd>{{ roleLabel[primarySession.role][locale] }}</dd>
        </div>
      </dl>

      <section class="profile__agenda">
        <h2>{{ copy.detailAgenda }}</h2>
        <ul v-if="person.sessions.length">
          <li v-for="session in person.sessions" :key="session.id">
            <p class="profile__slot">
              <span>{{ session.dayLabel[locale] }}</span>
              <span v-if="session.time">{{ session.time }}</span>
              <span class="profile__role">{{ roleLabel[session.role][locale] }}</span>
            </p>
            <p class="profile__session">{{ session.title[locale] }}</p>
          </li>
        </ul>
        <p v-else class="profile__muted">{{ copy.detailNoAgenda }}</p>
      </section>

      <section v-if="coPanelists.length" class="profile__peers">
        <h2>{{ copy.detailCoPanelists }}</h2>
        <ul>
          <li v-for="peer in coPanelists" :key="peer.slug">
            <NuxtLink :to="speakerHref(peer.slug)">{{ peer.name[locale] }}</NuxtLink>
          </li>
        </ul>
      </section>
    </div>
  </article>
</template>

<style scoped>
.profile {
  --gold: var(--site-amber);
  display: grid;
  grid-template-columns: minmax(0, 380px) minmax(0, 1fr);
  gap: clamp(24px, 4vw, 56px);
  max-width: 1180px;
  margin: 0 auto;
  padding: clamp(40px, 6vw, 88px) clamp(16px, 5vw, 56px) clamp(64px, 8vw, 120px);
}

.profile__media {
  align-self: start;
  border: 1px solid var(--site-line-2);
  background: var(--site-bg-elevated);
}

.profile__media img {
  display: block;
  width: 100%;
  aspect-ratio: 1 / 1;
  object-fit: cover;
}

.profile__back {
  display: inline-block;
  margin-bottom: 22px;
  font-size: 13px;
  letter-spacing: 0.02em;
  color: var(--site-text-muted);
  text-decoration: none;
}

.profile__back:hover {
  color: var(--site-text);
}

.profile__name {
  margin: 0 0 12px;
  font-size: clamp(30px, 4.4vw, 54px);
  line-height: 1.1;
  letter-spacing: -0.01em;
  overflow-wrap: anywhere;
}

.profile__title {
  margin: 0 0 24px;
  max-width: 60ch;
  font-size: clamp(14px, 1.5vw, 17px);
  line-height: 1.7;
  color: var(--site-cream);
  overflow-wrap: anywhere;
}

.profile__facts {
  display: flex;
  flex-wrap: wrap;
  gap: 28px;
  margin: 0 0 32px;
  padding: 16px 0;
  border-top: 1px solid var(--site-line-2);
  border-bottom: 1px solid var(--site-line-2);
}

.profile__facts dt {
  font-size: 11.5px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--site-text-muted);
}

.profile__facts dd {
  margin: 6px 0 0;
  font-size: 14px;
  color: var(--gold);
}

.profile__agenda,
.profile__peers {
  margin-top: 32px;
}

.profile__agenda h2,
.profile__peers h2 {
  margin: 0 0 14px;
  font-size: 12px;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: var(--gold);
}

.profile__agenda ul,
.profile__peers ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

.profile__agenda li + li {
  margin-top: 16px;
}

.profile__slot {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin: 0 0 6px;
  font-size: 12px;
  color: var(--site-text-muted);
}

.profile__role {
  color: var(--gold);
}

.profile__session {
  margin: 0;
  font-size: 15px;
  line-height: 1.6;
  color: var(--site-text);
  overflow-wrap: anywhere;
}

.profile__muted {
  margin: 0;
  font-size: 13px;
  color: var(--site-text-muted);
}

.profile__peers ul {
  display: flex;
  flex-wrap: wrap;
  gap: 10px 18px;
}

.profile__peers a {
  font-size: 14px;
  color: var(--site-cream);
  text-decoration: none;
  border-bottom: 1px solid var(--site-line-3);
}

.profile__peers a:hover {
  color: var(--site-text);
  border-color: var(--gold);
}

@media (max-width: 820px) {
  .profile {
    grid-template-columns: minmax(0, 1fr);
  }

  .profile__media {
    max-width: 320px;
  }
}
</style>