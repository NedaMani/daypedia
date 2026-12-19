import type { JalaliDate } from '../types/date.ts'

/**
 * Official Iranian holidays, served as yearly JSON by the
 * IranHollidaysJSON dataset on GitHub (free, no API key, CORS-enabled).
 * Each file covers one Jalali year (1404–1410) with every day flagged
 * `isHoliday` and described in `holidayDesription` (upstream spelling).
 */
export const IRAN_HOLIDAYS_BASE_URL =
  'https://raw.githubusercontent.com/iyazdanicharati/IranHollidaysJSON/main'

export interface OccasionItem {
  title: string
  jalali: JalaliDate
  /** True for official public holidays from the dataset. */
  isHoliday: boolean
  /** Stable key for a future blog/MDX page about this occasion. */
  slug: string
}

interface RawDay {
  date?: unknown
  shamsiDate?: unknown
  isHoliday?: unknown
  holidayDesription?: unknown
  holidayDescription?: unknown
}

function parseJalali(value: unknown): JalaliDate | null {
  if (typeof value !== 'string') return null
  const parts = value.split('/').map((p) => Number(p.trim()))
  if (parts.length !== 3 || parts.some((n) => !Number.isInteger(n))) return null
  const [jy, jm, jd] = parts as [number, number, number]
  if (jm < 1 || jm > 12 || jd < 1 || jd > 31) return null
  return { jy, jm, jd }
}

function slugFor(j: JalaliDate, title: string): string {
  const day = `${j.jy}-${String(j.jm).padStart(2, '0')}-${String(j.jd).padStart(2, '0')}`
  const latin = title
    .toLowerCase()
    .replaceAll(/[^a-z0-9]+/gu, '-')
    .replaceAll(/^-+|-+$/gu, '')
  return latin ? `${day}-${latin}` : day
}

/**
 * Parse a yearly holidays file into occasion items. Only official
 * holidays with a description are kept; malformed entries are skipped
 * (never invented). Throws if the payload shape is not the known schema.
 */
export function parseIranHolidays(payload: unknown): OccasionItem[] {
  if (typeof payload !== 'object' || payload === null) {
    throw new Error('Iran holidays payload is not an object')
  }
  const data = (payload as { data?: unknown }).data
  if (!Array.isArray(data)) throw new Error('Iran holidays payload has no data array')
  const items: OccasionItem[] = []
  for (const raw of data as RawDay[]) {
    if (raw.isHoliday !== true) continue
    const title =
      (typeof raw.holidayDesription === 'string' && raw.holidayDesription.trim()) ||
      (typeof raw.holidayDescription === 'string' && raw.holidayDescription.trim()) ||
      ''
    const jalali = parseJalali(raw.shamsiDate ?? raw.date)
    if (!title || !jalali) continue
    items.push({ title, jalali, isHoliday: true, slug: slugFor(jalali, title) })
  }
  return items
}

/** Occasions falling on a given Jalali date. */
export function occasionsOn(items: readonly OccasionItem[], jalali: JalaliDate): OccasionItem[] {
  return items.filter(
    (item) =>
      item.jalali.jy === jalali.jy && item.jalali.jm === jalali.jm && item.jalali.jd === jalali.jd,
  )
}
