<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type {
  AnchorOutcome,
  Locale,
  NavContract,
  ShareOutcome,
} from '../contract/nav'
import { LOGO_GROUP_STYLE, scrollToAnchor } from '../contract/nav-anchors'
import { localizePath, otherLocale } from '../lib/locale-path'
import {
  buildNavItems,
  logoAssets,
  resolveLabels,
  type NavEntry,
  type SiteHeaderLabels,
} from '../composables/site-header-config'

const props = withDefaults(
  defineProps<{
    /** 当前路由语言：`zh` 为 `/`，`en` 为 `/en/` */
    locale: Locale
    /** 当前站内路径（含 query 与 hash），由页面传入以生成互链 */
    currentPath: string
    /** 界面文案覆盖项，与全站文案包对齐时只传差异 */
    labels?: Partial<SiteHeaderLabels>
    /** 分享标题 */
    shareTitle?: string
    /** 分享附言 */
    shareText?: string
    /** 点击语言切换是否由组件自行完成路由跳转 */
    navigateOnSwitch?: boolean
  }>(),
  {
    labels: undefined,
    shareTitle: 'Talk to the World',
    shareText: '',
    navigateOnSwitch: true,
  },
)

const emit = defineEmits<{
  (e: 'language-switch', to: Locale, href: string): void
  (e: 'anchor-navigate', payload: AnchorOutcome): void
  (e: 'share', payload: ShareOutcome): void
  (e: 'menu-toggle', open: boolean): void
}>()

const labels = computed(() => resolveLabels(props.locale, props.labels))
const navItems = computed(() => buildNavItems(props.locale))
const anchors = computed<string[]>(() => navItems.value.map((item) => item.anchor))
const switchTo = computed<Locale>(() => otherLocale(props.locale))
const switchHref = computed(() => localizePath(props.currentPath, switchTo.value))
const homeHref = computed(() => localizePath('/', props.locale))

const menuOpen = ref(false)
const toast = ref('')
const headerEl = ref<HTMLElement | null>(null)
let toastTimer: ReturnType<typeof setTimeout> | undefined

/** 固定导航实际高度；未挂载时为 0，锚点定位退化为板块顶部对齐。 */
function headerOffset(): number {
  return headerEl.value?.getBoundingClientRect().height ?? 0
}

/** 锚点地址：首个槽位（首页）指向站内根路径，其余带该板块的锚点 id。 */
function anchorHref(anchor: string, index: number): string {
  const base = localizePath('/', props.locale)
  return index === 0 ? base : `${base}#${anchor}`
}

function showToast(message: string) {
  toast.value = message
  if (toastTimer) clearTimeout(toastTimer)
  toastTimer = setTimeout(() => (toast.value = ''), 2400)
}

/**
 * 语言切换：目标地址由 i18n 路由生成，保留当前路径、query 与 hash。
 *
 * 以整页导航跳转（`external`）：语言切换后页面上所有第三方嵌入（保利威播放器）
 * 都必须用新语言的皮肤重建，整页加载是唯一能保证「英文页不残留中文控件」的方式，
 * 也避免在切换瞬间让第三方实例在卸载中的容器里初始化。
 */
function switchLocale(to: Locale) {
  const href = localizePath(props.currentPath, to)
  emit('language-switch', to, href)
  menuOpen.value = false
  if (props.navigateOnSwitch) navigateTo(href, { external: true })
}

/**
 * 复制到剪贴板：优先异步 Clipboard API（需安全上下文），
 * 不可用时退回 `document.execCommand('copy')`，覆盖 http 与非安全上下文。
 */
async function copyToClipboard(value: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value)
      return true
    }
  } catch {
    // 权限被拒时继续尝试 execCommand
  }
  const field = document.createElement('textarea')
  field.value = value
  field.setAttribute('readonly', '')
  field.style.position = 'fixed'
  field.style.opacity = '0'
  document.body.appendChild(field)
  field.select()
  const copied = document.execCommand?.('copy') ?? false
  document.body.removeChild(field)
  return copied
}

/** 分享入口：系统分享 → 剪贴板 → 手动复制三级降级，三种通道都上报结果并提示。 */
async function share() {
  const url = window.location.href
  const title = props.shareTitle
  const text = props.shareText || document.title
  let channel: ShareOutcome['channel'] = 'manual'
  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({ title, text, url })
      channel = 'native'
    } catch (error) {
      channel = (error as { name?: string }).name === 'AbortError' ? 'native' : 'manual'
    }
  } else if (await copyToClipboard(url)) {
    channel = 'clipboard'
  }
  emit('share', { url, title, text, channel })
  showToast(channel === 'manual' ? labels.value.shareFailed : labels.value.shareCopied)
}

/**
 * 锚点定位：滚动到该板块顶部并扣除固定导航高度，同时抛出定位结果。
 * 用 pushState 写入 hash，避免浏览器默认跳转把板块顶到导航下面。
 */
function goToSlot(event: MouseEvent, item: NavEntry, index: number) {
  event.preventDefault()
  menuOpen.value = false
  const element = index === 0 ? null : document.getElementById(item.anchor)
  const sectionTop = element ? element.getBoundingClientRect().top + window.scrollY : 0
  const payload: AnchorOutcome = {
    slot: item.slot,
    hash: index === 0 ? '' : `#${item.anchor}`,
    scrollTop: scrollToAnchor(sectionTop, headerOffset()),
  }
  emit('anchor-navigate', payload)
  const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
  window.scrollTo({ top: payload.scrollTop, behavior: reduceMotion ? 'auto' : 'smooth' })
  const next = anchorHref(item.anchor, index)
  if (window.location.pathname + window.location.hash !== next) {
    window.history.pushState(null, '', next)
  }
}

function onLanguageClick(event: MouseEvent) {
  event.preventDefault()
  switchLocale(switchTo.value)
}

function onShareClick() {
  void share()
}

function toggleMenu() {
  menuOpen.value = !menuOpen.value
  emit('menu-toggle', menuOpen.value)
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && menuOpen.value) {
    menuOpen.value = false
    emit('menu-toggle', false)
  }
}

watch(
  () => props.currentPath,
  () => (menuOpen.value = false),
)

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  if (toastTimer) clearTimeout(toastTimer)
})

/** 对外暴露导航能力：锚点目标、语言切换、分享入口。 */
defineExpose<NavContract>({
  get anchors() {
    return anchors.value
  },
  switchLocale,
  share,
})
</script>

<template>
  <header ref="headerEl" class="site-header" :data-locale="locale" data-slot="top-nav">
    <div class="site-header__inner">
      <div class="site-header__logo-group" role="group" :aria-label="labels.logoGroupLabel">
        <a class="site-header__logo-home" :href="homeHref" :aria-label="labels.home">
          <template v-for="(logo, index) in logoAssets(props.locale)" :key="logo.id">
            <span v-if="index > 0" class="site-header__logo-sep" aria-hidden="true" />
            <img
              class="site-header__logo"
              :src="logo.src"
              :alt="logo.alt"
              :width="logo.width"
              :height="logo.height"
              decoding="async"
              fetchpriority="high"
              :data-logo="logo.id"
            />
          </template>
        </a>
      </div>

      <nav class="site-header__nav" :aria-label="labels.navLabel" :data-open="menuOpen ? 'true' : 'false'">
        <button
          type="button"
          class="site-header__icon-btn site-header__menu-btn"
          :aria-expanded="menuOpen"
          aria-controls="site-header-navlist"
          :aria-label="menuOpen ? labels.closeMenu : labels.menu"
          @click="toggleMenu"
        >
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
            <path
              v-if="!menuOpen"
              d="M3 6h18M3 12h18M3 18h18"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
            />
            <path
              v-else
              d="M6 6l12 12M18 6L6 18"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
            />
          </svg>
        </button>
        <ul id="site-header-navlist" class="site-header__nav-list">
          <li v-for="(item, index) in navItems" :key="item.slot">
            <a
              class="site-header__nav-link"
              :href="anchorHref(item.anchor, index)"
              :data-slot="item.anchor"
              @click="goToSlot($event, item, index)"
            >{{ item.label }}</a>
          </li>
        </ul>
      </nav>

      <div class="site-header__actions">
        <a
          class="site-header__lang"
          :href="switchHref"
          :hreflang="switchTo"
          :lang="switchTo"
          :aria-label="labels.langSwitchLabel"
          data-action="language-switch"
          @click="onLanguageClick"
        >{{ labels.langSwitch }}</a>
        <button
          type="button"
          class="site-header__icon-btn site-header__share"
          :aria-label="labels.share"
          data-action="share"
          @click="onShareClick"
        >
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path
              d="M12 16V3m0 0L8 7m4-4l4 4M4 14v5a2 2 0 002 2h12a2 2 0 002-2v-5"
              fill="none"
              stroke="currentColor"
              stroke-width="1.7"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
          <span class="site-header__share-text">{{ labels.share }}</span>
        </button>
      </div>
    </div>

    <p class="site-header__toast" role="status" aria-live="polite">{{ toast }}</p>
  </header>
</template>

<style scoped>
.site-header {
  /* Logo 渲染高度取自导航契约 LOGO_GROUP_STYLE（三档：宽屏/中屏/窄屏）。 */
  --logo-h-wide: v-bind('`${LOGO_GROUP_STYLE.heights.wide}px`');
  --logo-h-medium: v-bind('`${LOGO_GROUP_STYLE.heights.medium}px`');
  --logo-h-narrow: v-bind('`${LOGO_GROUP_STYLE.heights.narrow}px`');
  --logo-h: var(--logo-h-wide);
  --header-pad: 32px;
  position: sticky;
  top: 0;
  z-index: 50;
  color: var(--site-text);
  background: var(--site-scrim-strong);
  backdrop-filter: blur(14px) saturate(140%);
  border-bottom: 1px solid var(--site-link-soft);
}

.site-header__inner {
  display: flex;
  align-items: center;
  gap: 20px;
  min-width: 0;
  max-width: 1360px;
  margin: 0 auto;
  padding: 12px var(--header-pad);
}

/* 多 Logo 组：优先保持一行（压缩本组会让 Logo 内部折行），容器不足时由菜单列让位。 */
.site-header__logo-group {
  flex: 0 0 auto;
  min-width: 0;
  max-width: 100%;
}

.site-header__logo-home {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px 14px;
  min-width: 0;
  max-width: 100%;
  text-decoration: none;
}

.site-header__logo {
  display: block;
  height: var(--logo-h);
  width: auto;
  max-width: 100%;
  object-fit: contain;
}

.site-header__logo-sep {
  width: 1px;
  height: calc(var(--logo-h) * 0.72);
  background: var(--site-line-3);
  flex: 0 0 auto;
}

.site-header__nav {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 0;
  flex: 1 1 auto;
  min-width: 0;
}

.site-header__nav-list {
  display: flex;
  align-items: center;
  gap: 4px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.site-header__nav-link {
  display: inline-block;
  padding: 8px 10px;
  border-radius: 8px;
  color: var(--site-text-muted);
  font-size: 14px;
  line-height: 1.2;
  white-space: nowrap;
  text-decoration: none;
  transition: color 0.2s ease, background-color 0.2s ease;
}

.site-header__nav-link:hover,
.site-header__nav-link:focus-visible {
  color: var(--site-text);
  background: var(--site-link-soft);
}

.site-header__actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 0 0 auto;
}

.site-header__icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-width: 40px;
  min-height: 40px;
  padding: 0 10px;
  color: var(--site-text);
  background: var(--site-link-soft);
  border: 1px solid var(--site-link-soft);
  border-radius: 10px;
  cursor: pointer;
  transition: background-color 0.2s ease, border-color 0.2s ease;
}

.site-header__icon-btn:hover,
.site-header__icon-btn:focus-visible {
  background: var(--site-link-edge);
  border-color: var(--site-link-edge);
}

.site-header__share-text {
  font-size: 14px;
  line-height: 1;
}

.site-header__lang {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 40px;
  min-height: 40px;
  padding: 0 8px;
  color: var(--site-text);
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.02em;
  border-radius: 10px;
  border: 1px solid transparent;
  text-decoration: none;
}

.site-header__lang:hover,
.site-header__lang:focus-visible {
  border-color: var(--site-link-edge);
  background: var(--site-link-soft);
}

.site-header__menu-btn {
  display: none;
}

.site-header__toast {
  position: absolute;
  right: 16px;
  bottom: -34px;
  margin: 0;
  padding: 6px 12px;
  border-radius: 8px;
  font-size: 13px;
  color: var(--site-bg-elevated);
  background: var(--site-text);
  box-shadow: 0 8px 24px var(--site-scrim);
}

.site-header__toast:empty {
  display: none;
}

/* 1280–1399px：仍是桌面同排布局，只收紧菜单内边距——英文标签比中文长，
   按 14px/10px 的内边距会挤出 Logo 组，收成 13px/8px 后三枚 Logo 与九项菜单同排不折行。 */
@media (max-width: 1399px) {
  .site-header__nav-link {
    padding: 8px 8px;
    font-size: 13px;
  }
}

/* 中等宽度：Logo 缩小，锚点菜单收进折叠面板（再窄同排必然挤掉 Logo 组）。 */
@media (max-width: 1279px) {
  .site-header {
    --logo-h: var(--logo-h-medium);
    --header-pad: 24px;
  }

  .site-header__menu-btn {
    display: inline-flex;
  }

  .site-header__nav {
    order: 3;
    position: relative;
    flex: 0 0 auto;
  }

  .site-header__nav-list {
    position: absolute;
    top: calc(100% + 12px);
    right: 0;
    display: none;
    flex-direction: column;
    align-items: stretch;
    gap: 2px;
    min-width: 200px;
    max-width: min(78vw, 320px);
    padding: 8px;
    border-radius: 14px;
    background: var(--site-bg-elevated);
    border: 1px solid var(--site-link-edge);
    box-shadow: 0 18px 48px var(--site-scrim);
  }

  .site-header__nav[data-open='true'] .site-header__nav-list {
    display: flex;
  }

  .site-header__nav-link {
    padding: 12px 14px;
    white-space: normal;
  }
}

/* 窄屏：Logo 组独占首行并可换行，操作区与折叠按钮占次行，横向不溢出。 */
@media (max-width: 767px) {
  .site-header {
    --logo-h: var(--logo-h-narrow);
    --header-pad: 16px;
  }

  .site-header__inner {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    grid-template-areas:
      'logos logos'
      'nav actions';
    gap: 8px 10px;
    padding: 10px var(--header-pad) 12px;
  }

  .site-header__logo-group {
    grid-area: logos;
  }

  .site-header__logo-home {
    gap: 8px 10px;
  }

  .site-header__logo-sep {
    display: none;
  }

  .site-header__nav {
    order: 0;
    grid-area: nav;
    justify-content: flex-start;
    /* 折叠面板对齐整个导航条，避免贴着按钮盒导致面板跑出屏幕左侧 */
    position: static;
  }

  .site-header__actions {
    grid-area: actions;
    justify-content: flex-end;
  }

  .site-header__nav-list {
    left: var(--header-pad);
    right: var(--header-pad);
    top: calc(100% - 6px);
    min-width: 0;
    max-width: none;
  }

  .site-header__share-text {
    display: none;
  }

  .site-header__share {
    padding: 0;
  }
}

@media (max-width: 379px) {
  .site-header {
    /* 极窄屏再收一档：低于契约表的最小档，保 Logo 组与操作区同排不溢出。 */
    --logo-h: calc(var(--logo-h-narrow) - 3px);
  }

  .site-header__icon-btn,
  .site-header__lang {
    min-width: 36px;
    min-height: 36px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .site-header__nav-link,
  .site-header__icon-btn {
    transition: none;
  }
}
</style>
