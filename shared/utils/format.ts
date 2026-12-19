import { createIranEstehlal } from 'iran-estehlal'
import { TEHRAN_TIME_ZONE, tehranDateTime } from './jalali.ts'

const iranHijri = createIranEstehlal()

/** Hijri month names (Iranian estehlal lunar reckoning). */
const HIJRI_MONTHS = [
  'محرم',
  'صفر',
  'ربیع‌الاول',
  'ربیع‌الثانی',
  'جمادی‌الاول',
  'جمادی‌الثانی',
  'رجب',
  'شعبان',
  'رمضان',
  'شوال',
  'ذی‌القعده',
  'ذی‌الحجه',
] as const

const FA_DIGITS = '۰۱۲۳۴۵۶۷۸۹'

/** Persian (Farsi) digits for display. */
export function toFaDigits(value: string | number): string {
  return String(value).replace(/\d/gu, (d) => FA_DIGITS[Number(d)] ?? d)
}

const persianDate = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: TEHRAN_TIME_ZONE,
})

const gregorianDate = new Intl.DateTimeFormat('fa-IR-u-ca-gregory', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: TEHRAN_TIME_ZONE,
})

const persianTime = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
  timeZone: TEHRAN_TIME_ZONE,
})

const persianWeekday = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
  weekday: 'long',
  timeZone: TEHRAN_TIME_ZONE,
})

/** e.g. «جمعه ۲۷ آذر ۱۴۰۵» */
export function formatPersianDate(date: Date): string {
  return persianDate.format(date)
}

/** e.g. «۱۸ دسامبر ۲۰۲۶» */
export function formatGregorianDate(date: Date): string {
  return gregorianDate.format(date)
}

/**
 * Iranian Hijri (estehlal) date, e.g. «۸ رجب ۱۴۴۸ ه‍.ق.».
 *
 * `iran-estehlal` ships observed month lengths for 1340–1448 AH and returns
 * `null` outside that dataset. We surface that honestly as an empty string
 * instead of inventing a fallback calculation.
 */
export function formatHijriDate(date: Date): string {
  const t = tehranDateTime(date)
  const hijri = iranHijri.gregorianToHijri(t.year, t.month, t.day)
  if (!hijri) return ''
  const month: string = HIJRI_MONTHS[hijri.hm - 1] ?? ''
  return `${toFaDigits(hijri.hd)} ${month} ${toFaDigits(hijri.hy)} ه‍.ق.`
}

/**
 * Numeric Iranian Hijri date with Persian digits, e.g. «۱۴۰۸/۰۷/۰۹».
 * Same estehlal dataset as `formatHijriDate`; empty outside 1340–1448 AH.
 */
export function formatHijriNumeric(date: Date): string {
  const t = tehranDateTime(date)
  const hijri = iranHijri.gregorianToHijri(t.year, t.month, t.day)
  if (!hijri) return ''
  const mm = toFaDigits(String(hijri.hm).padStart(2, '0'))
  const dd = toFaDigits(String(hijri.hd).padStart(2, '0'))
  return `${toFaDigits(hijri.hy)}/${mm}/${dd}`
}

/** Zodiac sign start dates (Gregorian month/day, tropical convention), Jan→Dec. */
const ZODIAC_STARTS: readonly (readonly [number, number, string])[] = [
  [1, 21, 'دلو'],
  [2, 19, 'حوت'],
  [3, 21, 'حمل'],
  [4, 21, 'ثور'],
  [5, 21, 'جوزا'],
  [6, 22, 'سرطان'],
  [7, 23, 'اسد'],
  [8, 23, 'سنبله'],
  [9, 23, 'میزان'],
  [10, 24, 'عقرب'],
  [11, 23, 'قوس'],
  [12, 22, 'جدی'],
]

/** Zodiac sign (برج فلکی) for a date, e.g. 28 Azar → «قوس». */
export function zodiacSign(date: Date): string {
  const month = date.getMonth() + 1
  const day = date.getDate()
  // Dec 22 – Jan 20 is جدی, which wraps the year boundary.
  let sign = 'جدی'
  for (const [startMonth, startDay, name] of ZODIAC_STARTS) {
    if (month > startMonth || (month === startMonth && day >= startDay)) sign = name
  }
  return sign
}

/** 24-hour clock with Persian digits, e.g. «۱۴:۰۵:۰۹» */
export function formatPersianTime(date: Date): string {
  return persianTime.format(date)
}

export function formatPersianWeekday(date: Date): string {
  return persianWeekday.format(date)
}
