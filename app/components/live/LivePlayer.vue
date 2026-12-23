<script setup lang="ts">
import type { LiveProgram } from '~~/shared/types/live'
import type { LiveLabels } from '#shared/i18n/types'
import type { LocaleCode } from '#shared/i18n/locales'

/**
 * 左侧主播放器：保利威官方 H5 直播播放器。
 *
 * 只接受真实参数，不含任何模拟应答：
 *   - `vid` 频道号，取自官方直播目录该场次的 `stream_id`；
 *   - `uid` 匿名观看者 ID，由服务端调保利威 `restrict_0_<vid>.json` 取得并随首屏下发，
 *     缺它会直接报 `LIVE-#001`；
 *   - `vodsrc` 回放场次的真实 mp4 地址；直播场次不传，由播放器自行拉实时流。
 *
 * 播放器容器参与 SSR（首屏 HTML 即带 16:9 舞台与真实封面），约 1MB 的播放器脚本
 * 只在浏览器按需注入，不进首屏关键路径。切换节目先销毁旧实例再建新实例，
 * 避免残留上一场的流与中文控件文案。
 */
const props = defineProps<{
  copy: LiveLabels
  locale: LocaleCode
  program: LiveProgram | null
  /** 数据正在重取：容器保持挂载，只显示占位文案，不销毁已有播放器实例。 */
  loading?: boolean
}>()

interface PolyvHandle {
  destroy?: () => void
}

interface PolyvOptions {
  wrap: HTMLElement
  vid: string
  uid: string
  autoplay: boolean
  width: string
  height: string
  /** 皮肤语言：0 = 中文，1 = 英文，须与页面语言一致，否则英文页出现中文控件 */
  language: number
  vodsrc?: string
}

declare global {
  interface Window {
    polyvLivePlayer?: (options: PolyvOptions) => PolyvHandle | undefined
  }
}

const SDK_SRC = 'https://player.polyv.net/resp/live-h5-player/latest/liveplayer.min.js'
const SDK_TIMEOUT_MS = 15_000

/** 全页共享一次脚本加载：切台与中英切换都不重复注入。 */
let sdkPromise: Promise<void> | null = null

function loadPolyvSdk(): Promise<void> {
  if (window.polyvLivePlayer) return Promise.resolve()
  if (sdkPromise) return sdkPromise
  sdkPromise = new Promise<void>((resolve, reject) => {
    const script = document.createElement('script')
    const timer = window.setTimeout(() => {
      sdkPromise = null
      reject(new Error('polyv sdk timeout'))
    }, SDK_TIMEOUT_MS)
    script.addEventListener(
      'load',
      () => {
        window.clearTimeout(timer)
        if (window.polyvLivePlayer) {
          resolve()
          return
        }
        sdkPromise = null
        reject(new Error('polyv sdk missing export'))
      },
      { once: true },
    )
    script.addEventListener(
      'error',
      () => {
        window.clearTimeout(timer)
        sdkPromise = null
        reject(new Error('polyv sdk load error'))
      },
      { once: true },
    )
    script.src = SDK_SRC
    script.async = true
    script.dataset.polyvSdk = '1'
    document.head.appendChild(script)
  })
  return sdkPromise
}

const host = ref<HTMLDivElement | null>(null)
const failed = ref(false)
const mountedVid = ref('')
let handle: PolyvHandle | undefined
/**
 * 挂载代数：切台与切语言会连续触发重建，SDK 的初始化是异步的。
 * 每次重建自增，异步返回后若代数已变则立刻销毁，避免旧实例在已清空的容器里初始化。
 */
let generation = 0

function teardown() {
  generation += 1
  // 先销毁再清空：反过来旧实例会在容器里回写它的控件文案。
  handle?.destroy?.()
  handle = undefined
  mountedVid.value = ''
  if (host.value) host.value.innerHTML = ''
}

async function mount(program: LiveProgram | null) {
  teardown()
  const mine = generation
  failed.value = false
  if (!program?.viewerUid || !host.value) return
  try {
    await loadPolyvSdk()
  } catch {
    if (mine === generation) failed.value = true
    return
  }
  // 异步加载期间又发生了切换：本次挂载已过期，直接放弃。
  if (mine !== generation) return
  if (!host.value || !window.polyvLivePlayer) {
    failed.value = true
    return
  }
  handle = window.polyvLivePlayer({
    wrap: host.value,
    vid: program.channelId,
    uid: program.viewerUid,
    // 回放源是数 GB 的完整场次：首屏与切台都不替用户拉流，播放由用户点播放键触发。
    autoplay: false,
    // 百分比尺寸：播放器随容器伸缩，窄屏与横竖屏切换不需要重建实例。
    width: '100%',
    height: '100%',
    language: props.locale === 'en' ? 1 : 0,
    ...(program.mediaUrl ? { vodsrc: program.mediaUrl } : {}),
  })
  if (mine !== generation) {
    handle?.destroy?.()
    handle = undefined
    return
  }
  mountedVid.value = program.channelId
}

watch(
  () => [props.program?.id, props.locale] as const,
  async () => {
    await nextTick()
    await mount(props.program)
  },
)

onMounted(() => void mount(props.program))
onBeforeUnmount(teardown)

/** 播放器是否已挂载成功（用于空态与失败提示互斥显示）。 */
const playerReady = computed(() => Boolean(mountedVid.value) && !failed.value)
</script>

<template>
  <div class="live-player">
    <div class="live-player__frame">
      <template v-if="program">
        <!-- 保利威播放器容器：脚本注入后由 SDK 在此渲染控制条与画面 -->
        <div
          v-show="!failed"
          ref="host"
          class="live-player__stage"
          :data-vid="program.channelId"
          role="region"
          :aria-label="`${program.title} — ${copy.playerReplay}`"
        />
        <!-- 首屏尚未挂载播放器时，用真实封面撑住 16:9 舞台，避免布局跳动 -->
        <img
          v-if="!playerReady && !failed && program.coverUrl"
          class="live-player__poster"
          :src="program.coverUrl"
          :alt="program.title"
          referrerpolicy="no-referrer"
        >
        <p v-if="failed" class="live-player__empty">{{ copy.playerError }}</p>
      </template>
      <p v-else class="live-player__empty">{{ loading ? copy.playerLoading : copy.playerEmpty }}</p>
    </div>

    <template v-if="program">
      <div class="live-player__meta">
        <span
          class="live-player__badge"
          :class="`live-player__badge--${program.status}`"
        >{{ program.status === 'live' ? copy.playerLive : copy.playerReplay }}</span>
        <h3 class="live-player__title">{{ program.title }}</h3>
      </div>
      <div class="live-player__links">
        <span class="live-player__channel">{{ copy.channelLabel(program.channelId) }}</span>
        <a
          class="live-player__open"
          :href="program.watchUrl"
          target="_blank"
          rel="noopener noreferrer"
        >{{ copy.playerOpen }}</a>
      </div>
    </template>
  </div>
</template>

<style scoped>
.live-player {
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-width: 0;
}

.live-player__frame {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  background: var(--site-bg);
  border-radius: 14px;
  overflow: hidden;
  border: 1px solid var(--site-overlay-2);
}

.live-player__stage {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.live-player__stage :deep(video),
.live-player__stage :deep(canvas) {
  width: 100%;
  height: 100%;
  display: block;
  border: 0;
  background: transparent;
}

.live-player__poster {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  pointer-events: none;
}

.live-player__empty {
  position: absolute;
  inset: 0;
  margin: 0;
  display: grid;
  place-items: center;
  padding: 24px;
  text-align: center;
  font-size: 14px;
  color: var(--site-text-muted);
}

.live-player__meta {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  min-width: 0;
}

.live-player__badge {
  flex: 0 0 auto;
  padding: 3px 9px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  border: 1px solid var(--site-line-2);
  color: var(--site-text-muted);
}

.live-player__badge--live {
  border-color: var(--site-accent-edge);
  background: var(--site-accent-soft);
  color: var(--site-live);
}

.live-player__title {
  margin: 0;
  font-size: clamp(16px, 1.8vw, 20px);
  line-height: 1.35;
  font-weight: 600;
  color: var(--site-text);
  overflow-wrap: anywhere;
}

.live-player__links {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 14px;
  font-size: 12px;
  color: var(--site-text-faint);
}

.live-player__channel {
  font-family: var(--font-mono);
  letter-spacing: 0.04em;
}

.live-player__open {
  margin-left: auto;
  color: var(--site-link-fg);
  text-decoration: none;
}

.live-player__open:hover {
  text-decoration: underline;
}
</style>