/**
 * Countdown state for the hero.
 *
 * SSR: digits are derived from `ssrNow` (an epoch-ms value the server route puts
 * into the payload), so the first HTML already contains real numbers and hydration
 * reproduces them byte for byte.
 *
 * Client: after mount the clock re-syncs to the device and ticks on whole-second
 * boundaries. Ticking stops when the phase leaves "upcoming" and resumes on
 * visibility change, so a backgrounded tab never accumulates drift.
 */
import { computed, onBeforeUnmount, onMounted, ref, type ComputedRef, type Ref } from 'vue'
import { computeCountdown, describeCountdown, msUntilNextSecond } from '../lib/countdown'
import type { CountdownParts } from '../types/hero'

export interface HeroUnits {
  days: string
  hours: string
  minutes: string
  seconds: string
}

export interface UseCountdownOptions {
  /** Epoch ms of the opening instant. */
  target: number
  /** Epoch ms at which the event is over. */
  endsAt: number
  /** Server render instant; also the seed for hydration. */
  ssrNow: number
  /** Skip client ticking entirely (used by static previews and SSR-only tests). */
  static?: boolean
}

export interface CountdownCell {
  key: 'days' | 'hours' | 'minutes' | 'seconds'
  value: string
  label: string
}

export interface UseCountdown {
  parts: ComputedRef<CountdownParts>
  cells: ComputedRef<CountdownCell[]>
  /** Human sentence for the live region. */
  sentence: ComputedRef<string>
  hydrated: Ref<boolean>
}

const twoDigits = (value: number) => String(Math.max(0, Math.trunc(value))).padStart(2, '0')

export function useCountdown(options: UseCountdownOptions, units: HeroUnits, template: string): UseCountdown {
  const now = ref(options.ssrNow)
  const hydrated = ref(false)

  const parts = computed(() => computeCountdown(options.target, options.endsAt, now.value))

  const cells = computed(() => {
    const value = parts.value
    return [
      { key: 'days' as const, value: twoDigits(value.days), label: units.days },
      { key: 'hours' as const, value: twoDigits(value.hours), label: units.hours },
      { key: 'minutes' as const, value: twoDigits(value.minutes), label: units.minutes },
      { key: 'seconds' as const, value: twoDigits(value.seconds), label: units.seconds },
    ]
  })

  const sentence = computed(() => describeCountdown(parts.value, template, units))

  let timer: number | undefined

  const stop = () => {
    clearTimeout(timer)
    timer = undefined
  }

  const tick = () => {
    now.value = Date.now()
    if (parts.value.phase !== 'upcoming') {
      stop()
      return
    }
    timer = window.setTimeout(tick, msUntilNextSecond(now.value))
  }

  const onVisibility = () => {
    stop()
    if (document.hidden) return
    tick()
  }

  onMounted(() => {
    hydrated.value = true
    if (options.static) return
    tick()
    document.addEventListener('visibilitychange', onVisibility)
  })

  onBeforeUnmount(() => {
    stop()
    document.removeEventListener('visibilitychange', onVisibility)
  })

  return { parts, cells, sentence, hydrated }
}