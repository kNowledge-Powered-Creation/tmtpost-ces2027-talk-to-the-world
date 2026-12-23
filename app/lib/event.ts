/**
 * Event timeline + asset geometry for the hero section.
 *
 * One place to change the countdown targets. The values are exposed as plain data so
 * the Nuxt page can pass them into `HeroSection` and the same numbers reach SSR,
 * hydration and any downstream metadata (JSON-LD, share cards).
 */

export interface EventTimeline {
  /** First official minute of the show (Las Vegas local time, PST/UTC-8). */
  opensAt: string
  /** Doors close; the countdown retires after this instant. */
  closesAt: string
  /** IANA zone of the venue — used for the "live" boundary text. */
  timeZone: string
}

export const CES_2027_TIMELINE: EventTimeline = {
  opensAt: '2027-01-06T10:00:00-08:00',
  closesAt: '2027-01-09T18:00:00-08:00',
  timeZone: 'America/Los_Angeles',
}

/**
 * Focal point as percentages, tuned to the supplied poster: the bloom sits at the
 * horizontal centre, slightly above the vertical middle.
 */
export const KV_FOCAL: readonly [number, number] = [50, 46]

/** Must stay in sync with scripts/build-kv-assets.mjs (WIDTHS). */
export const KV_WIDTHS: readonly number[] = [640, 1024, 1536, 2048, 2560, 3200]

/** Intrinsic size of the widest rendition, used for the reserving aspect box. */
export const KV_INTRINSIC = { width: 3200, height: 1199 } as const