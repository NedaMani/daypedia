import type { PrayerTime } from '../types/date.ts'

/** Raw timings object from the Aladhan API (times as «HH:MM» strings). */
export interface AladhanTimings {
  Fajr?: string
  Sunrise?: string
  Dhuhr?: string
  Sunset?: string
  Maghrib?: string
  Imsak?: string
  Midnight?: string
  [key: string]: string | undefined
}

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number)
  return (h ?? 0) * 60 + (m ?? 0)
}

function toHHMM(totalMinutes: number): string {
  const wrapped = ((totalMinutes % (24 * 60)) + 24 * 60) % (24 * 60)
  const h = Math.floor(wrapped / 60)
  const m = wrapped % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

/**
 * Religious midnight (نیمه‌شب شرعی): the midpoint between today's sunset
 * and tomorrow's Fajr, as time.ir computes it. Falls back to today's Fajr
 * (+24h) when tomorrow's timings are unavailable.
 */
export function religiousMidnight(sunset: string, nextFajr: string): string {
  const start = toMinutes(sunset)
  const end = toMinutes(nextFajr) + 24 * 60
  return toHHMM(Math.floor((start + end) / 2))
}

const ROWS: readonly {
  key: string
  label: string
  source: keyof AladhanTimings | 'MidnightReligious'
}[] = [
  { key: 'fajr', label: 'اذان صبح', source: 'Fajr' },
  { key: 'sunrise', label: 'طلوع آفتاب', source: 'Sunrise' },
  { key: 'dhuhr', label: 'اذان ظهر', source: 'Dhuhr' },
  { key: 'sunset', label: 'غروب آفتاب', source: 'Sunset' },
  { key: 'maghrib', label: 'اذان مغرب', source: 'Maghrib' },
  { key: 'midnight', label: 'نیمه‌شب شرعی', source: 'MidnightReligious' },
]

function clean(value: string | undefined): string | null {
  if (!value) return null
  const match = value.trim().match(/^([01]\d|2[0-3]):[0-5]\d/)
  return match ? match[0] : null
}

/**
 * Map Aladhan timings to Daypedia prayer rows. Missing/invalid values stay
 * `null` so the UI renders «--:--» — times are never fabricated.
 * `nextDayFajr` (tomorrow's Fajr) is used for the religious midnight;
 * today's Fajr is the fallback when it is missing.
 */
export function mapPrayerTimings(
  timings: AladhanTimings,
  nextDayFajr?: string | null,
): PrayerTime[] {
  const sunset = clean(timings.Sunset)
  const fajr = clean(timings.Fajr)
  const midnight =
    sunset && (clean(nextDayFajr ?? undefined) ?? fajr)
      ? religiousMidnight(sunset, clean(nextDayFajr ?? undefined) ?? (fajr as string))
      : null
  return ROWS.map((row) => ({
    key: row.key,
    label: row.label,
    time: row.source === 'MidnightReligious' ? midnight : clean(timings[row.source]),
  }))
}
