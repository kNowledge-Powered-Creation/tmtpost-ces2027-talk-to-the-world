<script setup lang="ts">
/**
 * First-screen key visual: client poster + countdown.
 *
 * Contract: `now` is the server render instant. The page must pass a payload-stable
 * value (e.g. `useState('request-now', () => Date.now())`) so the digits in the SSR
 * HTML and the hydration pass are identical — the countdown then re-syncs to the
 * device clock on mount.
 *
 * Copy is injected, never hard-coded: the project's locale bundle owns every string,
 * including the countdown captions and unit labels.
 */
import { computed } from 'vue'
import HeroStage from './HeroStage.vue'
import HeroCountdown from './HeroCountdown.vue'
import { useCountdown, type HeroUnits } from '../../composables/useCountdown'
import { parseInstant } from '../../lib/countdown'
import { CES_2027_TIMELINE, KV_FOCAL, KV_INTRINSIC, KV_WIDTHS } from '../../lib/event'

interface Props {
  /** Server render instant, epoch ms. */
  now: number
  /** Copy bundle for the active locale. */
  copy: {
    kicker: string
    title: string
    subtitle: string
    date: string
    venue: string
    countdownLabel: string
    countdownStarted: string
    countdownEnded: string
    cta: string
    scrollHint: string
  }
  units: HeroUnits
  /** Sentence used for the assistive-tech announcement; supports {days}…{secondsUnit}. */
  countdownSentence: string
  /** Anchor the primary button targets; defaults to the registration section. */
  ctaHref?: string
  opensAt?: string
  closesAt?: string
  kvAlt?: string
  /**
   * Base path of the key-visual renditions, without extension or width suffix.
   * Point the English page at its own artwork when the supplied poster carries
   * Chinese lettering that must not appear on the English site.
   */
  kvBasePath?: string
  /** Freeze the ticker — used by static previews. */
  static?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  ctaHref: '#register',
  opensAt: CES_2027_TIMELINE.opensAt,
  closesAt: CES_2027_TIMELINE.closesAt,
  kvAlt: '',
  kvBasePath: '/images/kv/kv-hero',
  static: false,
})

const targetMs = parseInstant(props.opensAt, 'opensAt')
const endsAtMs = parseInstant(props.closesAt, 'closesAt')

const { parts, cells, sentence, hydrated } = useCountdown(
  { target: targetMs, endsAt: endsAtMs, ssrNow: props.now, static: props.static },
  props.units,
  props.countdownSentence,
)

/**
 * Split the headline for display. Latin headlines wrap the way the poster does
 * ("Talk to" / "the World"); a headline without spaces stays on one line.
 *
 * Every line except the last keeps its trailing space: the spans are block boxes, so
 * the space is not painted, but the document text stays "Talk to the World" for
 * copy-paste, search engines and assistive tech.
 */
const titleLines = computed(() => {
  const words = props.copy.title.trim().split(/\s+/).filter(Boolean)
  if (words.length < 2) return [props.copy.title]
  const half = Math.ceil(words.length / 2)
  return [words.slice(0, half).join(' '), words.slice(half).join(' ')].map((line, index, all) =>
    index === all.length - 1 ? line : `${line} `,
  )
})
</script>

<template>
  <section id="hero" class="hero" aria-labelledby="hero-title">
    <div class="hero__bg" aria-hidden="true">
      <div class="hero__grid" />
      <div class="hero__beam hero__beam--a" />
      <div class="hero__beam hero__beam--b" />
    </div>

    <div class="hero__inner">
      <div class="hero__copy">
        <p class="hero__kicker">
          <span class="hero__kicker-mark" aria-hidden="true" />
          {{ copy.kicker }}
        </p>

        <h1 id="hero-title" class="hero__title">
          <span v-for="(line, index) in titleLines" :key="index" class="hero__title-line">{{ line }}</span>
        </h1>

        <p class="hero__subtitle">{{ copy.subtitle }}</p>

        <dl class="hero__meta">
          <div class="hero__meta-item">
            <dt>{{ copy.date }}</dt>
            <dd>{{ copy.venue }}</dd>
          </div>
        </dl>

        <HeroCountdown
          :cells="cells"
          :parts="parts"
          :label="copy.countdownLabel"
          :started-label="copy.countdownStarted"
          :ended-label="copy.countdownEnded"
          :sentence="sentence"
          :hydrated="hydrated"
        />

        <div class="hero__actions">
          <a class="hero__cta" :href="ctaHref">
            <span>{{ copy.cta }}</span>
            <svg class="hero__cta-arrow" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
              <path d="M4 10h11M10.5 5.5 15 10l-4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </a>
          <a class="hero__scroll" href="#about">
            <span>{{ copy.scrollHint }}</span>
            <span class="hero__scroll-track" aria-hidden="true"><span class="hero__scroll-dot" /></span>
          </a>
        </div>
      </div>

      <div class="hero__stage">
        <HeroStage :base-path="kvBasePath" :alt="kvAlt" :widths="KV_WIDTHS" :intrinsic="KV_INTRINSIC" :focal="KV_FOCAL" />
      </div>
    </div>
  </section>
</template>

<style>
.hero {
  position: relative;
  overflow: clip;
  display: flex;
  align-items: center;
  /* Fill the first screen under the site nav. --site-nav-height lets the page pass its
     own header height; 4.5rem is the fallback used by the standalone preview. */
  min-height: calc(100svh - var(--site-nav-height, 4.5rem));
  padding: clamp(2.25rem, 5vw, 4rem) clamp(1.1rem, 4vw, 4.5rem) clamp(2.5rem, 5vw, 4.5rem);
  background:
    radial-gradient(120% 90% at 78% 8%, var(--kv-blue-deep) 0%, var(--kv-ink-2) 42%, var(--site-bg) 100%);
  color: var(--site-text);
  isolation: isolate;
  font-family: var(--hero-font-sans, 'Inter', 'PingFang SC', 'Noto Sans SC', 'Microsoft YaHei', 'Hiragino Sans GB', system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif);
}

.hero__bg {
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
}

.hero__grid {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(var(--site-overlay-1) 1px, transparent 1px),
    linear-gradient(90deg, var(--site-overlay-1) 1px, transparent 1px);
  background-size: 84px 84px;
  mask-image: radial-gradient(86% 76% at 50% 34%, #000 24%, transparent 82%);
  -webkit-mask-image: radial-gradient(86% 76% at 50% 34%, #000 24%, transparent 82%);
}

.hero__beam {
  position: absolute;
  width: 42vw;
  height: 42vw;
  border-radius: 50%;
  filter: blur(70px);
  opacity: 0.5;
}

.hero__beam--a {
  top: -12vw;
  left: -10vw;
  background: radial-gradient(circle, var(--site-accent-plate), transparent 66%);
}

.hero__beam--b {
  right: -8vw;
  bottom: -16vw;
  background: radial-gradient(circle, var(--site-accent-plate), transparent 68%);
}

.hero__inner {
  position: relative;
  display: grid;
  width: 100%;
  gap: clamp(1.8rem, 4vw, 3.4rem);
  align-items: center;
  max-width: 1680px;
  margin: 0 auto;
  grid-template-columns: minmax(0, 1fr);
}

.hero__copy {
  display: flex;
  flex-direction: column;
  gap: clamp(0.9rem, 1.8vw, 1.35rem);
  max-width: 40rem;
}

.hero__kicker {
  display: inline-flex;
  align-items: center;
  gap: 0.62rem;
  margin: 0;
  font-size: clamp(0.74rem, 1vw, 0.86rem);
  font-weight: 600;
  letter-spacing: 0.26em;
  text-transform: uppercase;
  color: var(--site-text-muted);
}

.hero__kicker-mark {
  width: 1.9rem;
  height: 2px;
  border-radius: 2px;
  background: linear-gradient(90deg, var(--site-accent-strong), var(--site-accent));
}

.hero__title {
  margin: 0;
  font-size: clamp(2.6rem, 6.6vw, 5.6rem);
  font-weight: 800;
  line-height: 0.98;
  letter-spacing: -0.028em;
  text-wrap: balance;
  overflow-wrap: break-word;
}

.hero__title-line {
  display: block;
}

/* Per-line reveal: sits still for reduced-motion users. */
.hero__title-line {
  animation: hero-rise 0.9s cubic-bezier(0.22, 1, 0.3, 1) backwards;
}

.hero__title-line:nth-child(2) {
  animation-delay: 0.12s;
  background: linear-gradient(96deg, var(--site-text) 12%, var(--site-accent-fg) 58%, var(--site-link-fg) 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.hero__subtitle {
  margin: 0;
  max-width: 34rem;
  font-size: clamp(0.95rem, 1.24vw, 1.1rem);
  line-height: 1.62;
  color: var(--site-text);
  /* Avoids a single stranded glyph on the last line in either language. */
  text-wrap: pretty;
}

.hero__meta {
  margin: 0;
  padding: 0.72rem 0 0;
  border-top: 1px solid var(--site-line-2);
}

.hero__meta-item {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem 1.1rem;
  align-items: baseline;
}

.hero__meta-item dt {
  font-size: clamp(0.86rem, 1.1vw, 1rem);
  font-weight: 650;
  letter-spacing: 0.02em;
  color: var(--site-text);
}

.hero__meta-item dd {
  margin: 0;
  font-size: clamp(0.8rem, 1vw, 0.92rem);
  color: var(--site-text-muted);
}

.hero__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: clamp(0.9rem, 2vw, 1.8rem);
  margin-top: 0.3rem;
}

.hero__cta {
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.82rem 1.6rem;
  border-radius: 999px;
  background: linear-gradient(96deg, var(--site-accent-strong), var(--site-accent));
  color: var(--site-text);
  font-size: 0.94rem;
  font-weight: 650;
  letter-spacing: 0.02em;
  text-decoration: none;
  box-shadow: 0 14px 34px -14px var(--site-accent);
  transition: transform 0.22s ease, box-shadow 0.22s ease, filter 0.22s ease;
}

.hero__cta:hover,
.hero__cta:focus-visible {
  transform: translateY(-1px);
  filter: brightness(1.06);
  box-shadow: 0 18px 40px -14px var(--site-accent);
}

.hero__cta:focus-visible,
.hero__scroll:focus-visible {
  outline: 2px solid var(--site-accent-fg);
  outline-offset: 3px;
}

.hero__cta-arrow {
  width: 1.05rem;
  height: 1.05rem;
}

.hero__scroll {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  color: var(--site-text-muted);
  font-size: 0.82rem;
  letter-spacing: 0.08em;
  text-decoration: none;
}

.hero__scroll:hover {
  color: var(--site-text);
}

.hero__scroll-track {
  position: relative;
  display: block;
  width: 1px;
  height: 1.9rem;
  background: var(--site-line-3);
  overflow: hidden;
}

.hero__scroll-dot {
  position: absolute;
  inset-inline: -1px;
  top: 0;
  height: 0.55rem;
  background: var(--site-text);
  animation: hero-scroll 2.4s ease-in-out infinite;
}

.hero__stage {
  position: relative;
  min-width: 0;
}

@keyframes hero-rise {
  from {
    opacity: 0;
    transform: translateY(0.5em);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

@keyframes hero-scroll {
  0% {
    transform: translateY(-0.6rem);
    opacity: 0;
  }
  35% {
    opacity: 1;
  }
  100% {
    transform: translateY(1.9rem);
    opacity: 0;
  }
}

/* Below this width the poster is too small to read next to the copy, so it takes the
   full column beneath the text instead of being squeezed into a side column. */
@media (min-width: 1180px) {
  .hero__inner {
    grid-template-columns: minmax(0, 0.74fr) minmax(0, 1.26fr);
    gap: clamp(2rem, 3vw, 3.2rem);
    align-items: center;
  }

  .hero__copy {
    max-width: 34rem;
  }
}

/* On phones the poster is the closing beat of the screen, so it gets the full width
   and its own breathing room rather than sitting inline in the grid gap. */
@media (max-width: 767px) {
  .hero__stage {
    margin-top: 0.35rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .hero__title-line,
  .hero__scroll-dot {
    animation: none;
  }
}
</style>