<script setup lang="ts">
/**
 * 主视觉板块（KV 主视觉 + 倒计时）的 Nuxt 接线层。
 *
 * 职责分工：
 *  - `HeroSection` 只认 props（纯展示，可直接单测）；
 *  - 本文件把当前路由语言映射为全站文案包，并把「一次请求一个时刻」的 `now`
 *    播种到 SSR 载荷，保证首屏数字与水合结果逐字一致，之后再交给设备时钟走时。
 *  - 同时把导航条实际高度写进 `--site-nav-height`，让首屏正好落在导航之下。
 */
import HeroSection from './HeroSection.vue'
import { CES_2027_TIMELINE } from '~/lib/event'
import type { SiteCopy } from '#shared/i18n/types'
import type { LocaleCode } from '#shared/i18n/locales'

const props = defineProps<{
  copy: SiteCopy
  locale: LocaleCode
  /**
   * 主视觉图的基路径（不含扩展名与宽度后缀）。英文页指向同图的无中文字版本：
   * 主办方海报上印有中文标志与中文口号，图内文字无法由代码替换，故英文页用同版式英文图。
   */
  kvBasePath?: string
}>()

/** 一次请求只取一个时刻：`useState` 序列化进 SSR 载荷，客户端水合用同一个值。 */
const now = useState('hero:request-now', () => Date.now())

const units = computed(() => ({
  days: props.copy.hero.unitDays,
  hours: props.copy.hero.unitHours,
  minutes: props.copy.hero.unitMinutes,
  seconds: props.copy.hero.unitSeconds,
}))

/** 导航条在窄屏换行时高度会变，挂载后与窗口尺寸变化时重新测量。 */
function syncHeaderHeight() {
  const header = document.querySelector('header.site-header')
  if (header instanceof HTMLElement && header.offsetHeight > 0) {
    document.documentElement.style.setProperty('--site-nav-height', `${header.offsetHeight}px`)
  }
}

onMounted(() => {
  syncHeaderHeight()
  window.addEventListener('resize', syncHeaderHeight, { passive: true })
})

onBeforeUnmount(() => window.removeEventListener('resize', syncHeaderHeight))
</script>

<template>
  <HeroSection
    :now="now"
    :copy="{
      kicker: copy.hero.kicker,
      title: copy.hero.title,
      subtitle: copy.hero.subtitle,
      date: copy.hero.date,
      venue: copy.hero.venue,
      countdownLabel: copy.hero.countdownLabel,
      countdownStarted: copy.hero.countdownStarted,
      countdownEnded: copy.hero.countdownEnded,
      cta: copy.hero.cta,
      scrollHint: copy.hero.scrollHint,
    }"
    :units="units"
    :countdown-sentence="copy.hero.countdownSentence"
    cta-href="#register"
    :opens-at="CES_2027_TIMELINE.opensAt"
    :closes-at="CES_2027_TIMELINE.closesAt"
    :kv-alt="copy.hero.kvAlt"
    :kv-base-path="props.kvBasePath"
  />
</template>