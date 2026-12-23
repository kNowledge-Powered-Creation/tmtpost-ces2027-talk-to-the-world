/**
 * Site-wide visual baseline extracted from the official CES 2027 key visual
 * (hero-kv.jpg): deep navy ground, electric blue rays, violet/magenta petals,
 * red-orange ring and the warm gold-ivory star core.
 *
 * Single source of truth: `VISUAL_BASELINE` -> generated CSS custom properties
 * (`app/assets/css/visual-baseline.css`) -> consumed by every section through
 * the `--site-*` semantic tokens. Never hard-code a hex value in a component.
 */

export interface KvPalette {
  /** Deepest ground colour, KV corners. */
  readonly ink: string
  /** Second ground step used for panels on top of the page ground. */
  readonly ink2: string
  /** Deep blue of the outer KV field. */
  readonly blueDeep: string
  /** Saturated blue of the radiating beams. */
  readonly blue: string
  /** Brighter blue of the inner arc, used for links and focus rings. */
  readonly blueBright: string
  /** Violet of the middle petal. */
  readonly violet: string
  /** Soft violet, used for muted tints and hover plates. */
  readonly violetSoft: string
  /** Magenta petal. */
  readonly magenta: string
  /** Hot magenta of the beam highlights, the main accent. */
  readonly magentaHot: string
  /** Red-orange ring around the core. */
  readonly red: string
  /** Amber transition between ring and core. */
  readonly amber: string
  /** Pure gold core. */
  readonly gold: string
  /** Ivory-cream star face. */
  readonly cream: string
  /** Maximum-light highlight. */
  readonly white: string
}

/** Paints a palette hex with an explicit alpha, keeping one source of hue. */
export function withAlpha(hex: string, alpha: number): string {
  const value = hex.replace('#', '')
  const full = value.length === 3 ? value.split('').map((c) => c + c).join('') : value
  const r = Number.parseInt(full.slice(0, 2), 16)
  const g = Number.parseInt(full.slice(2, 4), 16)
  const b = Number.parseInt(full.slice(4, 6), 16)
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

export interface SemanticColors {
  readonly bg: string
  readonly bgElevated: string
  readonly surface: string
  readonly surfaceStrong: string
  readonly border: string
  readonly borderStrong: string
  readonly text: string
  readonly textMuted: string
  readonly textFaint: string
  readonly accent: string
  readonly accentStrong: string
  readonly accentSoft: string
  readonly highlight: string
  readonly focus: string
  readonly link: string
  readonly onAccent: string
  /** Warm amber of the KV ring transition; secondary emphasis. */
  readonly amber: string
  /** Ivory star face; secondary body text on the ground. */
  readonly cream: string
  /** Live-status red, taken from the KV ring. */
  readonly live: string
  /** Accent readable as small text on the dark ground: KV magenta lifted toward white. */
  readonly accentFg: string
  /** Link colour readable on the dark ground: KV blue-bright lifted toward white. */
  readonly linkFg: string
  /** Amber readable as small text on the dark ground. */
  readonly amberFg: string
  /** Subtle plate over the ground (cards, chips at rest). */
  readonly overlay1: string
  /** Raised plate over the ground (hover, list rows). */
  readonly overlay2: string
  /** Selected plate over the ground. */
  readonly overlay3: string
  /** Hairline separators on the ground. */
  readonly line1: string
  /** Standard card border. */
  readonly line2: string
  /** Emphasised border, focus plates. */
  readonly line3: string
  /** Accent glow used behind the KV star and CTA shadows. */
  readonly accentGlow: string
  /** Accent edge for outlines that must stay visible on the ground. */
  readonly accentEdge: string
  /** Scrim over imagery, one step. */
  readonly scrim: string
  /** Scrim over imagery, deepest. */
  readonly scrimStrong: string
  /** Blue-tinted plate for informational chips. */
  readonly linkSoft: string
  /** Blue-tinted border for informational chips. */
  readonly linkEdge: string
  /** Gold-tinted plate for badges. */
  readonly highlightSoft: string
  /** Amber-tinted plate for secondary badges. */
  readonly amberSoft: string
  /** Magenta plate for the selected state. */
  readonly accentPlate: string
}

export interface VisualBaseline {
  readonly palette: KvPalette
  readonly colors: SemanticColors
  readonly gradients: {
    /** Page ground, top-left to bottom-right. */
    readonly ground: string
    /** Beam gradient for accent rules and dividers. */
    readonly beam: string
    /** Text accent gradient, gold through magenta. */
    readonly textAccent: string
    /** Warm core glow used behind the star. */
    readonly core: string
  }
  readonly radii: {
    readonly xs: string
    readonly sm: string
    readonly md: string
    readonly lg: string
    readonly pill: string
  }
  readonly shadows: {
    readonly card: string
    readonly panel: string
    readonly accentGlow: string
    readonly focus: string
  }
  readonly typography: {
    readonly display: string
    readonly body: string
    /** Numerals for the countdown: tabular, wide, geometric. */
    readonly numeric: string
    readonly trackingDisplay: string
    readonly trackingLabel: string
  }
  readonly motion: {
    readonly easeOut: string
    readonly easeSoft: string
    readonly durationFast: string
    readonly durationBase: string
    readonly durationSlow: string
    /** One full revolution of the KV beam layer. */
    readonly durationOrbit: string
    /** Breathing cycle of the KV star core. */
    readonly durationBreath: string
  }
  readonly layout: {
    readonly contentMax: string
    readonly gutter: string
    readonly navHeight: string
    /** Vertical rhythm of a section. */
    readonly sectionY: string
    /** Panel padding. */
    readonly pad: string
    /** Grid gap. */
    readonly gap: string
    /** Heading-to-body gap. */
    readonly headGap: string
  }
}

export const KV_PALETTE: KvPalette = Object.freeze({
  ink: '#01002C',
  ink2: '#00003F',
  blueDeep: '#00005F',
  blue: '#0100BD',
  blueBright: '#0637C6',
  violet: '#491AD6',
  violetSoft: '#6848DE',
  magenta: '#C947F2',
  magentaHot: '#FE25FA',
  red: '#FC2200',
  amber: '#E68707',
  gold: '#FFFF45',
  cream: '#FAD3C7',
  white: '#FFFFFF'
})

const DISPLAY_FONT = [
  '"Inter Tight"',
  '"Inter"',
  '"Helvetica Neue"',
  'Arial',
  '"Noto Sans SC"',
  '"PingFang SC"',
  '"Microsoft YaHei"',
  'sans-serif'
].join(', ')

const BODY_FONT = [
  '"Inter"',
  '"Helvetica Neue"',
  'Arial',
  '"Noto Sans SC"',
  '"PingFang SC"',
  '"Microsoft YaHei"',
  'sans-serif'
].join(', ')

export const VISUAL_BASELINE: VisualBaseline = Object.freeze({
  palette: KV_PALETTE,
  colors: Object.freeze({
    bg: KV_PALETTE.ink,
    bgElevated: KV_PALETTE.ink2,
    surface: 'rgba(0, 0, 63, 0.72)',
    surfaceStrong: 'rgba(0, 0, 95, 0.86)',
    border: 'rgba(250, 211, 199, 0.16)',
    borderStrong: 'rgba(250, 211, 199, 0.34)',
    text: KV_PALETTE.white,
    textMuted: 'rgba(250, 211, 199, 0.82)',
    textFaint: 'rgba(250, 211, 199, 0.56)',
    accent: KV_PALETTE.magentaHot,
    accentStrong: KV_PALETTE.magenta,
    accentSoft: 'rgba(201, 71, 242, 0.18)',
    highlight: KV_PALETTE.gold,
    focus: KV_PALETTE.blueBright,
    link: KV_PALETTE.blueBright,
    onAccent: KV_PALETTE.ink,
    amber: KV_PALETTE.amber,
    cream: KV_PALETTE.cream,
    live: KV_PALETTE.red,
    // 小字号前景色仍需可读：由 KV 原色向白提亮派生，不引入新的色相。
    accentFg: `color-mix(in oklab, ${KV_PALETTE.magentaHot} 58%, ${KV_PALETTE.white})`,
    linkFg: `color-mix(in oklab, ${KV_PALETTE.blueBright} 42%, ${KV_PALETTE.white})`,
    amberFg: `color-mix(in oklab, ${KV_PALETTE.amber} 62%, ${KV_PALETTE.white})`,
    // 半透明层次统一从 KV 奶白/星核派生：板块不再各自写白色透明度。
    overlay1: withAlpha(KV_PALETTE.cream, 0.04),
    overlay2: withAlpha(KV_PALETTE.cream, 0.07),
    overlay3: withAlpha(KV_PALETTE.cream, 0.12),
    line1: withAlpha(KV_PALETTE.cream, 0.1),
    line2: withAlpha(KV_PALETTE.cream, 0.16),
    line3: withAlpha(KV_PALETTE.cream, 0.34),
    accentGlow: withAlpha(KV_PALETTE.magentaHot, 0.45),
    accentEdge: withAlpha(KV_PALETTE.magentaHot, 0.65),
    scrim: withAlpha(KV_PALETTE.ink, 0.62),
    scrimStrong: withAlpha(KV_PALETTE.ink, 0.84),
    linkSoft: withAlpha(KV_PALETTE.blueBright, 0.14),
    linkEdge: withAlpha(KV_PALETTE.blueBright, 0.55),
    highlightSoft: withAlpha(KV_PALETTE.gold, 0.16),
    amberSoft: withAlpha(KV_PALETTE.amber, 0.18),
    accentPlate: withAlpha(KV_PALETTE.magentaHot, 0.22)
  }),
  gradients: Object.freeze({
    ground: `radial-gradient(120% 90% at 78% 12%, ${KV_PALETTE.blueDeep} 0%, ${KV_PALETTE.ink2} 46%, ${KV_PALETTE.ink} 100%)`,
    beam: `linear-gradient(90deg, ${KV_PALETTE.blue} 0%, ${KV_PALETTE.violet} 42%, ${KV_PALETTE.magentaHot} 74%, ${KV_PALETTE.gold} 100%)`,
    textAccent: `linear-gradient(96deg, ${KV_PALETTE.cream} 0%, ${KV_PALETTE.gold} 34%, ${KV_PALETTE.magenta} 72%, ${KV_PALETTE.magentaHot} 100%)`,
    core: `radial-gradient(closest-side, ${KV_PALETTE.gold} 0%, ${KV_PALETTE.amber} 46%, rgba(252, 34, 0, 0.42) 72%, rgba(252, 34, 0, 0) 100%)`
  }),
  radii: Object.freeze({
    xs: '4px',
    sm: '10px',
    md: '16px',
    lg: '24px',
    pill: '999px'
  }),
  shadows: Object.freeze({
    card: '0 18px 48px rgba(0, 0, 18, 0.55)',
    panel: '0 28px 80px rgba(0, 0, 18, 0.62)',
    accentGlow: '0 0 64px rgba(254, 37, 250, 0.34)',
    focus: `0 0 0 3px rgba(6, 55, 198, 0.9)`
  }),
  typography: Object.freeze({
    display: DISPLAY_FONT,
    body: BODY_FONT,
    numeric: DISPLAY_FONT,
    trackingDisplay: '-0.03em',
    trackingLabel: '0.16em'
  }),
  motion: Object.freeze({
    easeOut: 'cubic-bezier(0.16, 1, 0.3, 1)',
    easeSoft: 'cubic-bezier(0.4, 0, 0.2, 1)',
    durationFast: '180ms',
    durationBase: '320ms',
    durationSlow: '640ms',
    durationOrbit: '96s',
    durationBreath: '9s'
  }),
  layout: Object.freeze({
    contentMax: '1200px',
    gutter: 'clamp(20px, 4vw, 64px)',
    navHeight: '72px',
    sectionY: 'clamp(56px, 7vw, 104px)',
    pad: 'clamp(18px, 2.4vw, 30px)',
    gap: 'clamp(14px, 1.8vw, 24px)',
    headGap: 'clamp(20px, 2.4vw, 36px)'
  })
})

/** Flat `--site-*` custom property map derived from the baseline. */
export function visualBaselineCssVars(
  baseline: VisualBaseline = VISUAL_BASELINE
): Record<string, string> {
  const { palette, colors, gradients, radii, shadows, typography, motion, layout } = baseline
  return {
    '--kv-ink': palette.ink,
    '--kv-ink-2': palette.ink2,
    '--kv-blue-deep': palette.blueDeep,
    '--kv-blue': palette.blue,
    '--kv-blue-bright': palette.blueBright,
    '--kv-violet': palette.violet,
    '--kv-violet-soft': palette.violetSoft,
    '--kv-magenta': palette.magenta,
    '--kv-magenta-hot': palette.magentaHot,
    '--kv-red': palette.red,
    '--kv-amber': palette.amber,
    '--kv-gold': palette.gold,
    '--kv-cream': palette.cream,
    '--kv-white': palette.white,
    '--site-bg': colors.bg,
    '--site-bg-elevated': colors.bgElevated,
    '--site-surface': colors.surface,
    '--site-surface-strong': colors.surfaceStrong,
    '--site-border': colors.border,
    '--site-border-strong': colors.borderStrong,
    '--site-text': colors.text,
    '--site-text-muted': colors.textMuted,
    '--site-text-faint': colors.textFaint,
    '--site-accent': colors.accent,
    '--site-accent-strong': colors.accentStrong,
    '--site-accent-soft': colors.accentSoft,
    '--site-highlight': colors.highlight,
    '--site-focus': colors.focus,
    '--site-link': colors.link,
    '--site-on-accent': colors.onAccent,
    '--site-amber': colors.amber,
    '--site-cream': colors.cream,
    '--site-live': colors.live,
    '--site-accent-fg': colors.accentFg,
    '--site-link-fg': colors.linkFg,
    '--site-amber-fg': colors.amberFg,
    '--site-overlay-1': colors.overlay1,
    '--site-overlay-2': colors.overlay2,
    '--site-overlay-3': colors.overlay3,
    '--site-line-1': colors.line1,
    '--site-line-2': colors.line2,
    '--site-line-3': colors.line3,
    '--site-accent-glow': colors.accentGlow,
    '--site-accent-edge': colors.accentEdge,
    '--site-scrim': colors.scrim,
    '--site-scrim-strong': colors.scrimStrong,
    '--site-link-soft': colors.linkSoft,
    '--site-link-edge': colors.linkEdge,
    '--site-highlight-soft': colors.highlightSoft,
    '--site-amber-soft': colors.amberSoft,
    '--site-accent-plate': colors.accentPlate,
    '--site-gradient-ground': gradients.ground,
    '--site-gradient-beam': gradients.beam,
    '--site-gradient-text-accent': gradients.textAccent,
    '--site-gradient-core': gradients.core,
    '--site-radius-xs': radii.xs,
    '--site-radius-sm': radii.sm,
    '--site-radius-md': radii.md,
    '--site-radius-lg': radii.lg,
    '--site-radius-pill': radii.pill,
    '--site-shadow-card': shadows.card,
    '--site-shadow-panel': shadows.panel,
    '--site-shadow-accent': shadows.accentGlow,
    '--site-shadow-focus': shadows.focus,
    '--site-font-display': typography.display,
    '--site-font-body': typography.body,
    '--site-font-numeric': typography.numeric,
    '--site-tracking-display': typography.trackingDisplay,
    '--site-tracking-label': typography.trackingLabel,
    '--site-ease-out': motion.easeOut,
    '--site-ease-soft': motion.easeSoft,
    '--site-duration-fast': motion.durationFast,
    '--site-duration-base': motion.durationBase,
    '--site-duration-slow': motion.durationSlow,
    '--site-duration-orbit': motion.durationOrbit,
    '--site-duration-breath': motion.durationBreath,
    '--site-content-max': layout.contentMax,
    '--site-gutter': layout.gutter,
    '--site-nav-height': layout.navHeight,
    '--site-section-y': layout.sectionY,
    '--site-pad': layout.pad,
    '--site-gap': layout.gap,
    '--site-head-gap': layout.headGap
  }
}

/**
 * Writes the baseline onto an element (browser only). Sections and third-party
 * embeds injected outside the SSR document still inherit the exact same tokens.
 */
export function applyVisualBaselineCssVars(
  target?: HTMLElement | null,
  baseline: VisualBaseline = VISUAL_BASELINE
): void {
  if (typeof document === 'undefined') return
  const el = target ?? document.documentElement
  const vars = visualBaselineCssVars(baseline)
  for (const [name, value] of Object.entries(vars)) {
    el.style.setProperty(name, value)
  }
}