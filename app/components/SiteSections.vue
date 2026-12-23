<script setup lang="ts">
/**
 * 页面骨架装配：按 `SECTION_SLOTS` 顺序挂载各板块，再挂附加板块与预留挂载位。
 *
 * 装配顺序即页面骨架顺序（主视觉 → 关于大会 → 直播 → 新闻 → 报名 → 嘉宾 →
 * 日程 → 主办单位 → 联系我们）。全部板块在服务端渲染，首屏 HTML 即包含
 * 各板块内容，客户端只做水合。
 *
 * 文案一律经 `useSectionMessages` 从当前语言的文案包取用，组件内不存文案常量；
 * 视觉一律消费 `--site-*` 令牌（见 `app/design/kv-tokens.ts`）。
 */
import type { SiteCopy } from '#shared/i18n/types'
import type { LocaleCode } from '#shared/i18n/locales'
import type { Ticket } from '~/types/tickets'
import { speakers } from '~/utils/site'
import { RESERVED_SLOTS, SECTION_SLOTS, SUPPLEMENTARY_SLOTS } from '#shared/sections'

const props = defineProps<{
  copy: SiteCopy
  locale: LocaleCode
  tickets: Ticket[]
  /** 服务端渲染时刻的日期（YYYY-MM-DD），决定票务卡展示早鸟价还是标准价 */
  today: string
}>()

/** 预留位的挂载判定：有内容才渲染，无内容留空位、不占导航。 */
const hasOrganizerCopy = computed(() => props.copy.organizers.groups.length > 0)
</script>

<template>
  <div class="sections" :lang="locale === 'en' ? 'en' : 'zh-CN'">
    <template v-for="def in SECTION_SLOTS" :key="def.slot">
      <HeroNuxt
        v-if="def.slot === 'hero'"
        :copy="copy"
        :locale="locale"
        :kv-base-path="locale === 'en' ? '/images/kv/kv-hero-en' : '/images/kv/kv-hero'"
      />
      <AboutSection v-else-if="def.slot === 'about'" :about="copy.about" :locale="locale" />
      <LiveSection v-else-if="def.slot === 'live'" :copy="copy.live" :locale="locale" />
      <NewsSection v-else-if="def.slot === 'news'" :copy="copy.newsSection" :locale="locale" />
      <RegistrationTickets
        v-else-if="def.slot === 'register'"
        :copy="copy.tickets"
        :tickets="tickets"
        :today="today"
      />
      <SpeakerSection
        v-else-if="def.slot === 'speaker'"
        :copy="copy.speakers"
        :locale="locale"
        :speakers="speakers"
      />
    </template>

    <template v-for="def in SUPPLEMENTARY_SLOTS" :key="def.slot">
      <ScheduleSection v-if="def.slot === 'schedule'" :locale="locale" :copy="copy.agenda" />
    </template>

    <!-- 预留挂载位：主办单位与联系我们。有内容即挂载；两板块自带 id（organizers / contact）。 -->
    <template v-for="slot in RESERVED_SLOTS" :key="slot">
      <OrganizersSection
        v-if="slot === 'organizer' && hasOrganizerCopy"
        :organizers="copy.organizers"
        :locale="locale"
      />
      <ContactSection v-else-if="slot === 'contact'" :contact="copy.contact" :locale="locale" />
    </template>
  </div>
</template>