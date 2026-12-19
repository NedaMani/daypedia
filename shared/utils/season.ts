import { dateToJalali } from './jalali.ts'

/** Iranian seasons, derived from the Jalali month (1–12). */
export type Season = 'spring' | 'summer' | 'autumn' | 'winter'

export const SEASONS: readonly Season[] = ['spring', 'summer', 'autumn', 'winter']

export function isSeason(value: unknown): value is Season {
  return typeof value === 'string' && (SEASONS as readonly string[]).includes(value)
}

/**
 * Map a Jalali month (1–12) to its season:
 * 1–3 spring (Farvardin–Khordad), 4–6 summer (Tir–Shahrivar),
 * 7–9 autumn (Mehr–Azar), 10–12 winter (Dey–Esfand).
 */
export function seasonForJalaliMonth(jalaliMonth: number): Season {
  if (!Number.isInteger(jalaliMonth) || jalaliMonth < 1 || jalaliMonth > 12) {
    throw new RangeError(`Jalali month must be an integer in 1..12, got ${jalaliMonth}`)
  }
  if (jalaliMonth <= 3) return 'spring'
  if (jalaliMonth <= 6) return 'summer'
  if (jalaliMonth <= 9) return 'autumn'
  return 'winter'
}

/** Season of a JS Date, via its Jalali date (local timezone, like the rest of Daypedia). */
export function seasonForDate(date: Date): Season {
  return seasonForJalaliMonth(dateToJalali(date).jm)
}
