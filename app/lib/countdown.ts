/**
 * Pure countdown arithmetic. No Vue, no DOM, no clock access — callers pass `now`.
 * Executed identically on the server (SSR) and in the browser, so the first paint
 * and the hydration pass always agree.
 */
import type { CountdownParts } from '../types/hero'

const SECOND = 1000
const MINUTE = 60 * SECOND
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

export function parseInstant(value: string, field: string): number {
  const ms = Date.parse(value)
  if (Number.isNaN(ms)) throw new Error(`[hero] ${field} is not a valid ISO instant: ${value}`)
  return ms
}

/**
 * Split the remaining time into calendar-style day/hour/minute/second buckets.
 * Days are whole 24h periods, so "1 day 3 hours" never becomes "27 hours".
 */
export function computeCountdown(targetMs: number, endsAtMs: number, nowMs: number): CountdownParts {
  if (!(endsAtMs > targetMs)) throw new Error('[hero] endsAt must be after target')

  if (nowMs >= endsAtMs) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, totalMs: 0, phase: 'ended' }
  }
  if (nowMs >= targetMs) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, totalMs: targetMs - nowMs, phase: 'live' }
  }

  const remaining = targetMs - nowMs
  return {
    days: Math.floor(remaining / DAY),
    hours: Math.floor((remaining % DAY) / HOUR),
    minutes: Math.floor((remaining % HOUR) / MINUTE),
    seconds: Math.floor((remaining % MINUTE) / SECOND),
    totalMs: remaining,
    phase: 'upcoming',
  }
}

/**
 * Milliseconds until the next whole-second boundary. The ticker schedules against
 * this instead of a blind 1000ms interval so displayed seconds never skip or repeat.
 */
export function msUntilNextSecond(nowMs: number): number {
  return SECOND - (nowMs % SECOND)
}

/**
 * Screen-reader sentence for the whole countdown, so assistive tech reads one
 * coherent phrase instead of four changing numbers.
 */
export function describeCountdown(
  parts: CountdownParts,
  template: string,
  units: { days: string; hours: string; minutes: string; seconds: string },
): string {
  return template
    .replace(/\{days\}/g, String(parts.days))
    .replace(/\{hours\}/g, String(parts.hours))
    .replace(/\{minutes\}/g, String(parts.minutes))
    .replace(/\{seconds\}/g, String(parts.seconds))
    .replace(/\{daysUnit\}/g, units.days)
    .replace(/\{hoursUnit\}/g, units.hours)
    .replace(/\{minutesUnit\}/g, units.minutes)
    .replace(/\{secondsUnit\}/g, units.seconds)
}