/**
 * 视觉基准引用接口（KvTokens / useKvTokens / KV_TOKEN_SCOPE）。
 *
 * 唯一视觉真源是主 KV 图提取的调色板（`app/design/visual-baseline.ts`）。
 * 本文件把调色板映射为**语义令牌**，全站板块只允许消费这些令牌：
 *
 *   - `useKvTokens()` 返回当前令牌对象（供模板 :style 与脚本使用）；
 *   - 令牌同时以 CSS 自定义属性（`--kv-*` / `--site-*`）注入 `:root`，
 *     scoped 样式里直接写 `var(--site-accent)` 即可，无需任何 JS；
 *   - 板块样式里出现自定字面色值即视为偏离（校验脚本逐文件扫描）。
 *
 * 令牌取值全部来自 KV：深空墨底、电光蓝光束、紫/品红色瓣、红橙环与暖金星核。
 */
import { VISUAL_BASELINE, type VisualBaseline } from './visual-baseline'

/** 语义令牌：板块按用途取色，不按色值取色。 */
export interface KvTokens {
  /** 页面底色（KV 最深一角） */
  readonly bg: string
  /** 抬升面板底色（KV 次深层次） */
  readonly bgElevated: string
  /** 卡片/播放器容器底色 */
  readonly surface: string
  /** 高对比容器底色（播放器舞台、头像框） */
  readonly surfaceStrong: string
  /** 常规分隔线 */
  readonly border: string
  /** 强调分隔线与焦点态描边 */
  readonly borderStrong: string
  /** 主正文 */
  readonly text: string
  /** 次要说明文字 */
  readonly textMuted: string
  /** 标签、计数、脚注 */
  readonly textFaint: string
  /** 品牌强调（CTA、当前项高亮） */
  readonly accent: string
  /** 强调的深一档（hover、边框） */
  readonly accentStrong: string
  /** 强调的柔和铺底（选中态底色、徽标底） */
  readonly accentSoft: string
  /** 高光（星核暖金，用于标题描边、价格数字） */
  readonly highlight: string
  /** 暖金层（KV 红橙环过渡，用于次级强调） */
  readonly amber: string
  /** 奶白层次（KV 星面，用于次级正文） */
  readonly cream: string
  /** 直播状态色（KV 环上的红） */
  readonly live: string
  /** 强调前景（小字号可读） */
  readonly accentFg: string
  /** 链接前景（小字号可读） */
  readonly linkFg: string
  /** 分隔线与浮层：1 最淡 → 3 最强 */
  readonly overlay1: string
  readonly overlay2: string
  readonly overlay3: string
  readonly line1: string
  readonly line2: string
  readonly line3: string
  /** 图片遮罩 */
  readonly scrim: string
  readonly scrimStrong: string
  /** 语义铺底：信息chip / 徽标 / 选中态 */
  readonly linkSoft: string
  readonly linkEdge: string
  readonly highlightSoft: string
  readonly amberSoft: string
  readonly accentPlate: string
  /** 边框圆角 */
  readonly radius: { readonly sm: string; readonly md: string; readonly lg: string; readonly pill: string }
  /** 阴影 */
  readonly shadow: { readonly card: string; readonly panel: string; readonly accentGlow: string }
}

/** 令牌作用域：声明令牌可用的层级，避免板块各自作用域里另建私有色板。 */
export const KV_TOKEN_SCOPE = Object.freeze({
  /** 令牌挂载点：文档根，全站继承 */
  host: ':root',
  /** CSS 自定义属性命名前缀 */
  cssPrefix: '--site-',
  /** 原始 KV 色槽前缀（`--kv-ink` 等） */
  palettePrefix: '--kv-',
  /** 允许消费令牌的层级 */
  consumers: ['app/components/**', 'app/views/**', 'app/assets/css/**'],
})

/** 令牌对象：单一实例，模块级冻结，SSR 与客户端一致。 */
export const KV_TOKENS: KvTokens = Object.freeze({
  bg: VISUAL_BASELINE.colors.bg,
  bgElevated: VISUAL_BASELINE.colors.bgElevated,
  surface: VISUAL_BASELINE.colors.surface,
  surfaceStrong: VISUAL_BASELINE.colors.surfaceStrong,
  border: VISUAL_BASELINE.colors.border,
  borderStrong: VISUAL_BASELINE.colors.borderStrong,
  text: VISUAL_BASELINE.colors.text,
  textMuted: VISUAL_BASELINE.colors.textMuted,
  textFaint: VISUAL_BASELINE.colors.textFaint,
  accent: VISUAL_BASELINE.colors.accent,
  accentStrong: VISUAL_BASELINE.colors.accentStrong,
  accentSoft: VISUAL_BASELINE.colors.accentSoft,
  highlight: VISUAL_BASELINE.colors.highlight,
  amber: VISUAL_BASELINE.palette.amber,
  cream: VISUAL_BASELINE.palette.cream,
  live: VISUAL_BASELINE.colors.live,
  accentFg: VISUAL_BASELINE.colors.accentFg,
  linkFg: VISUAL_BASELINE.colors.linkFg,
  overlay1: VISUAL_BASELINE.colors.overlay1,
  overlay2: VISUAL_BASELINE.colors.overlay2,
  overlay3: VISUAL_BASELINE.colors.overlay3,
  line1: VISUAL_BASELINE.colors.line1,
  line2: VISUAL_BASELINE.colors.line2,
  line3: VISUAL_BASELINE.colors.line3,
  scrim: VISUAL_BASELINE.colors.scrim,
  scrimStrong: VISUAL_BASELINE.colors.scrimStrong,
  linkSoft: VISUAL_BASELINE.colors.linkSoft,
  linkEdge: VISUAL_BASELINE.colors.linkEdge,
  highlightSoft: VISUAL_BASELINE.colors.highlightSoft,
  amberSoft: VISUAL_BASELINE.colors.amberSoft,
  accentPlate: VISUAL_BASELINE.colors.accentPlate,
  radius: Object.freeze({
    sm: VISUAL_BASELINE.radii.sm,
    md: VISUAL_BASELINE.radii.md,
    lg: VISUAL_BASELINE.radii.lg,
    pill: VISUAL_BASELINE.radii.pill,
  }),
  shadow: Object.freeze({
    card: VISUAL_BASELINE.shadows.card,
    panel: VISUAL_BASELINE.shadows.panel,
    accentGlow: VISUAL_BASELINE.shadows.accentGlow,
  }),
})

/** 令牌 → CSS 自定义属性名（语义层，板块样式只引用这些变量）。 */
export const KV_TOKEN_VARS: Readonly<Record<keyof Omit<KvTokens, 'radius' | 'shadow'>, string>> = Object.freeze({
  bg: '--site-bg',
  bgElevated: '--site-bg-elevated',
  surface: '--site-surface',
  surfaceStrong: '--site-surface-strong',
  border: '--site-border',
  borderStrong: '--site-border-strong',
  text: '--site-text',
  textMuted: '--site-text-muted',
  textFaint: '--site-text-faint',
  accent: '--site-accent',
  accentStrong: '--site-accent-strong',
  accentSoft: '--site-accent-soft',
  highlight: '--site-highlight',
  amber: '--site-amber',
  cream: '--site-cream',
  live: '--site-live',
  accentFg: '--site-accent-fg',
  linkFg: '--site-link-fg',
  overlay1: '--site-overlay-1',
  overlay2: '--site-overlay-2',
  overlay3: '--site-overlay-3',
  line1: '--site-line-1',
  line2: '--site-line-2',
  line3: '--site-line-3',
  scrim: '--site-scrim',
  scrimStrong: '--site-scrim-strong',
  linkSoft: '--site-link-soft',
  linkEdge: '--site-link-edge',
  highlightSoft: '--site-highlight-soft',
  amberSoft: '--site-amber-soft',
  accentPlate: '--site-accent-plate',
})

/** 读取视觉基准的令牌视图；`baseline` 供需要渐变/字体/动效参数的调用方使用。 */
export function useKvTokens(baseline: VisualBaseline = VISUAL_BASELINE): { tokens: KvTokens; vars: typeof KV_TOKEN_VARS; baseline: VisualBaseline } {
  return { tokens: KV_TOKENS, vars: KV_TOKEN_VARS, baseline }
}

/** 令牌的 CSS 声明串，供 `:root` 注入与快照校验共用。 */
export function kvTokenDeclarations(): string {
  return Object.entries(KV_TOKEN_VARS)
    .map(([key, varName]) => `${varName}:${KV_TOKENS[key as keyof typeof KV_TOKEN_VARS]}`)
    .join(';')
}