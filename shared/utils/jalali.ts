import {
  CalendarDate,
  GregorianCalendar,
  PersianCalendar,
  getDayOfWeek,
  toCalendar,
} from '@internationalized/date'
import type { CalendarCell, JalaliDate } from '../types/date'

const persianCalendar = new PersianCalendar()
const gregorianCalendar = new GregorianCalendar()

/** Daypedia always runs on Iran time, wherever the visitor is. */
export const TEHRAN_TIME_ZONE = 'Asia/Tehran'

const tehranFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: TEHRAN_TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
})

export interface TehranDateTime {
  year: number
  month: number
  day: number
  hour: number
  minute: number
  second: number
}

/** Wall-clock fields of an instant in Asia/Tehran. */
export function tehranDateTime(date: Date): TehranDateTime {
  const fields: Record<string, number> = {}
  for (const part of tehranFormatter.formatToParts(date)) {
    if (part.type !== 'literal') fields[part.type] = Number(part.value)
  }
  return {
    year: fields.year ?? 0,
    month: fields.month ?? 0,
    day: fields.day ?? 0,
    hour: fields.hour ?? 0,
    minute: fields.minute ?? 0,
    second: fields.second ?? 0,
  }
}

/** Offset of Asia/Tehran from UTC at the given instant, in milliseconds. */
function tehranOffsetMs(at: Date): number {
  const t = tehranDateTime(at)
  const asUtc = Date.UTC(t.year, t.month - 1, t.day, t.hour, t.minute, t.second)
  return asUtc - Math.floor(at.getTime() / 1000) * 1000
}

/** Jalali month names, order matches `jm` 1–12. */
export const JALALI_MONTHS = [
  'فروردین',
  'اردیبهشت',
  'خرداد',
  'تیر',
  'مرداد',
  'شهریور',
  'مهر',
  'آبان',
  'آذر',
  'دی',
  'بهمن',
  'اسفند',
] as const

/** Persian week starts on Saturday; index 0 = Saturday … 6 = Friday. */
export const PERSIAN_WEEKDAYS = [
  'شنبه',
  'یکشنبه',
  'دوشنبه',
  'سه‌شنبه',
  'چهارشنبه',
  'پنجشنبه',
  'جمعه',
] as const

/** Length of a Jalali month (29/30/31) via the Persian calendar. */
export function jalaliMonthLength(jy: number, jm: number): number {
  return persianCalendar.getDaysInMonth(new CalendarDate(persianCalendar, jy, jm, 1))
}

/**
 * A Jalali year is leap when Esfand (month 12) has 30 days.
 * `@internationalized/date` exposes no `isLeapYear` for this calendar
 * version, so this derives it from the calendar itself.
 */
export function isLeapJalaliYear(jy: number): boolean {
  return jalaliMonthLength(jy, 12) === 30
}

/** Convert a JS Date to its Jalali date in Asia/Tehran (Iran time). */
export function dateToJalali(date: Date): JalaliDate {
  const t = tehranDateTime(date)
  const gregorian = new CalendarDate(gregorianCalendar, t.year, t.month, t.day)
  const persian = toCalendar(gregorian, persianCalendar)
  return { jy: persian.year, jm: persian.month, jd: persian.day }
}

/** Convert a Jalali date to the JS Date at noon in Asia/Tehran. */
export function jalaliToDate(j: JalaliDate): Date {
  const gregorian = toCalendar(
    new CalendarDate(persianCalendar, j.jy, j.jm, j.jd),
    gregorianCalendar,
  )
  const utcNoon = Date.UTC(gregorian.year, gregorian.month - 1, gregorian.day, 12, 0, 0)
  return new Date(utcNoon - tehranOffsetMs(new Date(utcNoon)))
}

/** Gregorian fields of a Jalali date (for the small day number in the grid). */
export function jalaliToGregorian(
  j: JalaliDate,
): JalaliDate & { gy: number; gm: number; gd: number } {
  const gregorian = toCalendar(
    new CalendarDate(persianCalendar, j.jy, j.jm, j.jd),
    gregorianCalendar,
  )
  return { ...j, gy: gregorian.year, gm: gregorian.month, gd: gregorian.day }
}

/** Shift a Jalali year/month by `delta` months, rolling the year as needed. */
export function shiftJalaliMonth(jy: number, jm: number, delta: number): JalaliDate {
  const shifted = new CalendarDate(persianCalendar, jy, jm, 1).add({ months: delta })
  return { jy: shifted.year, jm: shifted.month, jd: 1 }
}

/** Build a Persian `CalendarDate` (the unit the shadcn-vue/Reka Calendar works with). */
export function jalaliToCalendarDate(j: JalaliDate): CalendarDate {
  return new CalendarDate(new PersianCalendar(), j.jy, j.jm, j.jd)
}

/** Read a Persian (or any) `CalendarDate` back into plain Jalali fields. */
export function calendarDateToJalali(date: {
  year: number
  month: number
  day: number
}): JalaliDate {
  return { jy: date.year, jm: date.month, jd: date.day }
}

/** Gregorian day-of-month shown as secondary number under a Persian day. */
export function gregorianDayOf(date: { year: number; month: number; day: number }): number {
  const gregorian = toCalendar(
    new CalendarDate(new PersianCalendar(), date.year, date.month, date.day),
    gregorianCalendar,
  )
  return gregorian.day
}

/** Persian week index (0=Saturday … 6=Friday) of a Gregorian calendar date. */
export function persianWeekdayIndex(date: CalendarDate): number {
  // fa-IR weeks start on Saturday, so Saturday is 0.
  return getDayOfWeek(date, 'fa-IR')
}

/**
 * Build a 6-row × 7-column month grid (Saturday-first).
 * Always 42 cells so the layout never jumps between months.
 */
export function buildMonthGrid(jy: number, jm: number, today: JalaliDate): CalendarCell[] {
  const monthLength = jalaliMonthLength(jy, jm)
  const firstGregorian = toCalendar(new CalendarDate(persianCalendar, jy, jm, 1), gregorianCalendar)
  const offset = persianWeekdayIndex(firstGregorian)

  return Array.from({ length: 42 }, (_, i) => {
    const day = i - offset + 1
    if (day < 1 || day > monthLength) {
      return { day: null, gregorianDay: null, isToday: false, isFriday: i % 7 === 6 }
    }
    const g = jalaliToGregorian({ jy, jm, jd: day })
    return {
      day,
      gregorianDay: g.gd,
      isToday: jy === today.jy && jm === today.jm && day === today.jd,
      isFriday: i % 7 === 6,
    }
  })
}
