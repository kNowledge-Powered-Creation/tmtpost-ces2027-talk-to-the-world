/**
 * Agenda data contract for the 2027 CES "Talk to the World" schedule section.
 *
 * Design rule: every user-visible string is stored as a `{ zh, en }` pair, so the
 * Chinese page and the English page cannot drift apart structurally — a missing
 * translation is a type error at build time, not a runtime hole.
 */

export type Locale = 'zh' | 'en'

/** Slot buckets published by the organiser; exact clock times are often TBA. */
export type Slot = 'allday' | 'morning' | 'afternoon' | 'evening'

/** Session taxonomy; drives the accent colour of each timeline card. */
export type SessionKind = 'keynote' | 'panel' | 'roadshow' | 'reception' | 'expo' | 'live'

export interface Bilingual {
  zh: string
  en: string
}

export interface AgendaSpeaker {
  name: string
  /** Role / organisation, already localised where the source is localised. */
  title: Bilingual | null
}

export interface AgendaSession {
  id: string
  /** Slot bucket, used for grouping and for the fallback time label. */
  slot: Slot
  /** Published start time in 24h "HH:mm", Pacific Time. `null` = not published yet. */
  time: string | null
  /** Published end time in 24h "HH:mm"; `null` when unknown. */
  endTime: string | null
  kind: SessionKind
  title: Bilingual
  summary: Bilingual
  venue: Bilingual
  speakers: AgendaSpeaker[]
  /** Extra flag shown as a badge, e.g. invitation-only. */
  badge: Bilingual | null
}

export interface AgendaDay {
  /** ISO date, doubles as the tab value and the `?date=` query value. */
  date: string
  /** "DAY 01" style ordinal. */
  index: string
  weekday: Bilingual
  dateLabel: Bilingual
  theme: Bilingual
  sessions: AgendaSession[]
}