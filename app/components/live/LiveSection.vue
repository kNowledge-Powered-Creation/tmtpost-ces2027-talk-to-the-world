<script setup lang="ts">
import type { LiveProgram, LiveSectionPayload } from '~~/shared/types/live'
import type { LiveLabels } from '#shared/i18n/types'
import type { LocaleCode } from '#shared/i18n/locales'

/**
 * 直播板块：左侧保利威播放器 + 右侧更多直播节目列表。
 *
 * 数据由服务端 `/api/live/section` 从钛媒体官方直播目录采集，首屏 SSR 直出。
 *
 * 语言切换时保留已取到的数据继续渲染，不切到「加载中」：播放器实例必须始终
 * 挂在文档里，被卸载会销毁保利威实例，而它的异步初始化会在脱离文档的容器上抛错。
 */
const props = defineProps<{ copy: LiveLabels; locale: LocaleCode }>()

/**
 * key 必须带语言：中英文取的是两套已本地化的数据，共用缓存会让英文页
 * 复用中文节目名（客户端切换语言时尤其明显）。
 */
const { data, pending, error, refresh } = await useAsyncData<LiveSectionPayload>(
  `live-section-${props.locale}`,
  () => $fetch<LiveSectionPayload>('/api/live/section', { query: { locale: props.locale } }),
  { server: true, lazy: false, default: () => null, watch: [() => props.locale] },
)

const selectedId = ref<string | null>(null)

const programs = computed<LiveProgram[]>(() => data.value?.programs ?? [])

const activeProgram = computed<LiveProgram | null>(() => {
  if (programs.value.length === 0) return null
  const picked = selectedId.value
    ? programs.value.find((program) => program.id === selectedId.value)
    : undefined
  return picked ?? data.value?.current ?? programs.value[0] ?? null
})

function selectProgram(id: string) {
  selectedId.value = id
}
</script>

<template>
  <section id="live" class="live-section" aria-labelledby="live-heading">
    <div class="live-section__inner">
      <header class="live-section__head">
        <span class="live-section__label">{{ copy.sectionLabel }}</span>
        <h2 id="live-heading" class="live-section__heading">{{ copy.heading }}</h2>
        <p class="live-section__lede">{{ copy.lede }}</p>
      </header>

      <p v-if="error" class="live-section__error">
        {{ copy.fetchFailed }}
        <button type="button" class="live-section__retry" @click="refresh()">{{ copy.retry }}</button>
      </p>

      <!--
        播放器与列表始终挂载：切语言时数据会短暂为空，但组件不能被卸载 ——
        卸载会销毁保利威实例，而它的异步初始化会在已脱离文档的容器上抛错。
        空态由播放器与列表各自渲染。
      -->
      <div class="live-section__grid">
        <LivePlayer :copy="copy" :locale="locale" :program="activeProgram" :loading="pending && !programs.length" />
        <LiveProgramList
          :copy="copy"
          :locale="locale"
          :programs="programs"
          :active-id="activeProgram?.id ?? null"
          @select="selectProgram"
        />
      </div>
    </div>
  </section>
</template>

<style scoped>
.live-section {
  padding: 96px 0;
  background: var(--site-bg);
  color: var(--site-text);
}

.live-section__inner {
  width: min(1200px, calc(100% - 48px));
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.live-section__head {
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-width: 720px;
}

.live-section__label {
  font-size: 12px;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: var(--site-link-fg);
}

.live-section__heading {
  margin: 0;
  font-size: clamp(26px, 3.4vw, 40px);
  line-height: 1.18;
  font-weight: 700;
}

.live-section__lede {
  margin: 0;
  font-size: 15px;
  line-height: 1.7;
  color: var(--site-text-muted);
}

.live-section__grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(300px, 380px);
  gap: 28px;
  align-items: start;
}

.live-section__error,
.live-section__loading {
  margin: 0;
  padding: 28px;
  border: 1px solid var(--site-overlay-2);
  border-radius: 12px;
  font-size: 14px;
  color: var(--site-text-muted);
}

.live-section__retry {
  margin-left: 8px;
  padding: 2px 10px;
  border: 1px solid var(--site-link-edge);
  border-radius: 999px;
  background: transparent;
  color: var(--site-link-fg);
  font-size: 13px;
  cursor: pointer;
}

@media (max-width: 900px) {
  .live-section {
    padding: 64px 0;
  }

  .live-section__inner {
    width: calc(100% - 32px);
    gap: 24px;
  }

  .live-section__grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>