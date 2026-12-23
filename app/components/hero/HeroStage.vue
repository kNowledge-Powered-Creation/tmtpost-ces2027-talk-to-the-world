<script setup lang="ts">
/**
 * The key visual plate.
 *
 * The client's poster is shown whole at every viewport — no art-directed crop, so the
 * artwork's own typography and marks are never truncated. Legibility on phones comes
 * from the HTML copy in `HeroSection`, not from scaling the art up.
 *
 * Motion is additive and never crops: a specular sweep drawn above the plate and a
 * bloom halo behind it. Both are pure CSS and switch off under
 * `prefers-reduced-motion`.
 */
import { KV_INTRINSIC, KV_WIDTHS, KV_FOCAL } from '../../lib/event'

interface Props {
  /** Base public path without extension, e.g. `/images/kv/kv-hero`. */
  basePath?: string
  alt: string
  /** `high` for a first-screen plate; `auto` elsewhere. */
  priority?: 'high' | 'auto'
  widths?: readonly number[]
  intrinsic?: { width: number; height: number }
  focal?: readonly [number, number]
}

const props = withDefaults(defineProps<Props>(), {
  basePath: '/images/kv/kv-hero',
  priority: 'high',
  widths: () => KV_WIDTHS,
  intrinsic: () => KV_INTRINSIC,
  focal: () => KV_FOCAL,
})

const sorted = [...props.widths].sort((a, b) => a - b)
const widest = sorted[sorted.length - 1]
const srcset = (ext: string) => sorted.map((w) => `${props.basePath}-${w}.${ext} ${w}w`).join(', ')
const sizes = '(max-width: 768px) 100vw, (max-width: 1680px) 92vw, 1680px'
</script>

<template>
  <figure class="kv" :style="{ '--kv-ratio': `${intrinsic.width} / ${intrinsic.height}`, '--kv-focal': `${focal[0]}% ${focal[1]}%` }">
    <div class="kv__glow" aria-hidden="true" />
    <div class="kv__plate">
      <picture>
        <source type="image/avif" :srcset="srcset('avif')" :sizes="sizes" />
        <source type="image/webp" :srcset="srcset('webp')" :sizes="sizes" />
        <img
          class="kv__img"
          :src="`${basePath}-${widest}.jpg`"
          :srcset="srcset('jpg')"
          :sizes="sizes"
          :width="intrinsic.width"
          :height="intrinsic.height"
          :alt="alt"
          :fetchpriority="priority"
          :loading="priority === 'high' ? 'eager' : 'lazy'"
          decoding="async"
          draggable="false"
        />
      </picture>
      <div class="kv__sheen" aria-hidden="true" />
      <div class="kv__edge" aria-hidden="true" />
    </div>
  </figure>
</template>

<style>
.kv {
  position: relative;
  margin: 0;
  width: 100%;
  isolation: isolate;
}

/* Bloom extends past the plate so the artwork appears to light the page. */
.kv__glow {
  position: absolute;
  inset: -18% -10%;
  z-index: -1;
  background:
    radial-gradient(58% 46% at 50% 46%, var(--site-accent-plate), transparent 68%),
    radial-gradient(42% 40% at 34% 58%, var(--site-link-soft), transparent 70%),
    radial-gradient(30% 26% at 66% 40%, var(--site-amber-soft), transparent 72%);
  filter: blur(26px) saturate(118%);
  opacity: 0.75;
  animation: kv-breathe 13s ease-in-out infinite;
  pointer-events: none;
}

.kv__plate {
  position: relative;
  aspect-ratio: var(--kv-ratio);
  overflow: hidden;
  border-radius: clamp(10px, 1vw, 18px);
  background: var(--site-bg);
  box-shadow:
    0 32px 80px -32px var(--site-scrim-strong),
    0 0 0 1px var(--site-overlay-2) inset;
}

.kv__img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: var(--kv-focal);
  user-select: none;
}

/* Slow specular band: reads as light travelling across the poster. */
.kv__sheen {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    104deg,
    transparent 30%,
    var(--site-line-2) 46%,
    var(--site-overlay-1) 54%,
    transparent 68%
  );
  transform: translate3d(-42%, 0, 0);
  mix-blend-mode: screen;
  animation: kv-sweep 11s cubic-bezier(0.32, 0, 0.24, 1) infinite;
  pointer-events: none;
}

.kv__edge {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(180deg, var(--site-scrim), transparent 22%),
    linear-gradient(0deg, var(--site-scrim), transparent 26%);
  pointer-events: none;
}

@keyframes kv-breathe {
  0%,
  100% {
    opacity: 0.62;
    transform: scale(1);
  }
  50% {
    opacity: 0.92;
    transform: scale(1.05);
  }
}

@keyframes kv-sweep {
  0% {
    transform: translate3d(-42%, 0, 0);
    opacity: 0;
  }
  12% {
    opacity: 1;
  }
  52% {
    transform: translate3d(42%, 0, 0);
    opacity: 0.85;
  }
  62%,
  100% {
    transform: translate3d(42%, 0, 0);
    opacity: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .kv__glow,
  .kv__sheen {
    animation: none;
  }
  .kv__sheen {
    opacity: 0;
  }
}
</style>