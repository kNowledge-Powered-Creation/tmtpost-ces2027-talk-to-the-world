/**
 * Contract types for the hero (key visual + countdown) section.
 * Framework-agnostic so the same shapes drive SSR, the client bundle and the
 * JSON payload other sections/tests consume.
 */

/** ISO-8601 instant with an explicit offset, e.g. "2027-01-06T10:00:00-08:00". */
export type IsoInstant = string

export interface HeroCountdown {
  /** Instant the countdown opens — the first official minute of the show. */
  readonly target: IsoInstant
  /** Instant the countdown retires; after this the label switches to "ended". */
  readonly endsAt: IsoInstant
  /** When true the digits are emitted server-side for the first paint. */
  readonly ssr: boolean
  /** Announce digit changes to assistive tech. Off by default: a per-second live region is noise. */
  readonly announce: boolean
}

/** Art direction for the key-visual stage. */
export interface HeroMedia {
  /** Widths that exist on disk, ascending. Must match scripts/build-kv-assets.mjs. */
  readonly widths: readonly number[]
  /** Intrinsic pixel size of the widest rendition. */
  readonly width: number
  readonly height: number
  /** `/images/kv/kv-hero` — the extension and width suffix are appended per rendition. */
  readonly basePath: string
  /** Alt text; empty string marks the plate as decorative (poster text is repeated in HTML). */
  readonly alt: string
  /** Focal point as a percentage pair, used for `object-position` on narrow screens. */
  readonly focal: readonly [number, number]
}

export interface HeroCta {
  readonly label: string
  readonly href: string
}

export interface HeroSectionModel {
  readonly kicker: string
  readonly title: string
  /** Split across lines by the component; kept as-is for the document title. */
  readonly titleLines: readonly string[]
  readonly subtitle: string
  readonly date: string
  readonly venue: string
  readonly palette: string
  readonly countdownLabel: string
  readonly countdownStarted: string
  readonly countdownEnded: string
  readonly units: { readonly days: string; readonly hours: string; readonly minutes: string; readonly seconds: string }
  readonly cta: HeroCta
  readonly scrollHint: string
  /** Feature flag: honour the OS reduced-motion preference. Defaults to true. */
  readonly respectReducedMotion: boolean
}

export interface CountdownParts {
  readonly days: number
  readonly hours: number
  readonly minutes: number
  readonly seconds: number
  readonly totalMs: number
  readonly phase: 'upcoming' | 'live' | 'ended'
}