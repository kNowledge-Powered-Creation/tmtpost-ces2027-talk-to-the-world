<script setup lang="ts">
/**
 * Countdown block: four cells + a phase-aware caption.
 *
 * The digits are always real text in the markup (server-rendered), never injected by
 * a client-only script, so the first HTML is complete. The formatted sentence for
 * assistive tech is rendered in a live region only when `announce` is on.
 */
import type { CountdownCell } from '../../composables/useCountdown'
import type { CountdownParts } from '../../types/hero'

interface Props {
  cells: CountdownCell[]
  parts: CountdownParts
  label: string
  startedLabel: string
  endedLabel: string
  sentence: string
  announce?: boolean
  hydrated?: boolean
}

withDefaults(defineProps<Props>(), { announce: false, hydrated: false })
</script>

<template>
  <div class="cd" :data-phase="parts.phase" :class="{ 'cd--ready': hydrated }">
    <template v-if="parts.phase === 'upcoming'">
      <p class="cd__caption">
        <span class="cd__dot" aria-hidden="true" />
        {{ label }}
      </p>

      <ol class="cd__cells">
        <li v-for="cell in cells" :key="cell.key" class="cd__cell">
          <span class="cd__digits" :data-key="cell.key">{{ cell.value }}</span>
          <span class="cd__unit">{{ cell.label }}</span>
        </li>
      </ol>

      <p class="cd__sr" :aria-live="announce ? 'polite' : undefined">{{ sentence }}</p>
    </template>

    <!-- Outside the countdown window the digits are meaningless, so the block shows a
         single phase statement instead of four zeroes. -->
    <p v-else class="cd__state" role="status">
      {{ parts.phase === 'live' ? startedLabel : endedLabel }}
    </p>
  </div>
</template>

<style>
.cd {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.cd__caption {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  margin: 0;
  font-size: clamp(0.72rem, 0.9vw, 0.82rem);
  font-weight: 600;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: var(--site-text-muted);
}

.cd__dot {
  width: 0.42rem;
  height: 0.42rem;
  border-radius: 50%;
  background: var(--site-live);
  box-shadow: 0 0 0 0 var(--site-accent-edge);
  animation: cd-pulse 2.4s ease-out infinite;
}

.cd__cells {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: clamp(0.4rem, 1vw, 0.9rem);
  margin: 0;
  padding: 0;
  list-style: none;
  max-width: 34rem;
}

.cd__cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.28rem;
  padding: clamp(0.44rem, 0.9vw, 0.72rem) 0.2rem;
  border-radius: 12px;
  background: linear-gradient(168deg, var(--site-line-2), var(--site-overlay-1));
  border: 1px solid var(--site-line-2);
  backdrop-filter: blur(10px) saturate(130%);
  -webkit-backdrop-filter: blur(10px) saturate(130%);
}

.cd__digits {
  font-variant-numeric: tabular-nums;
  font-feature-settings: 'tnum' 1;
  font-size: clamp(1.28rem, 2.5vw, 2.05rem);
  font-weight: 700;
  line-height: 1;
  letter-spacing: -0.01em;
  color: var(--site-text);
  text-shadow: 0 2px 14px var(--site-scrim);
}

/* Seconds tick every second; a subtle flash confirms liveness without distracting. */
.cd--ready .cd__digits[data-key='seconds'] {
  animation: cd-tick 1s steps(1, end) infinite;
}

.cd__unit {
  font-size: clamp(0.62rem, 0.78vw, 0.72rem);
  font-weight: 500;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--site-text-faint);
}

.cd__state {
  margin: 0;
  font-size: clamp(1.05rem, 1.8vw, 1.5rem);
  font-weight: 650;
  color: var(--site-text);
}

.cd__sr {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  clip: rect(0 0 0 0);
  clip-path: inset(50%);
  white-space: nowrap;
  border: 0;
}

@keyframes cd-pulse {
  0% {
    box-shadow: 0 0 0 0 var(--site-accent-edge);
  }
  70% {
    box-shadow: 0 0 0 7px transparent;
  }
  100% {
    box-shadow: 0 0 0 0 transparent;
  }
}

@keyframes cd-tick {
  0%,
  70% {
    opacity: 1;
  }
  71%,
  100% {
    opacity: 0.74;
  }
}

@media (prefers-reduced-motion: reduce) {
  .cd__dot,
  .cd--ready .cd__digits[data-key='seconds'] {
    animation: none;
  }
}
</style>