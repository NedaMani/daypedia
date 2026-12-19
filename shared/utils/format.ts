import { createIranEstehlal } from 'iran-estehlal'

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
})

const gregorianDate = new Intl.DateTimeFormat('fa-IR-u-ca-gregory', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

const persianTime = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
})

const persianWeekday = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
  weekday: 'long',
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
  const hijri = iranHijri.gregorianToHijri(date.getFullYear(), date.getMonth() + 1, date.getDate())
  if (!hijri) return ''
  const month: string = HIJRI_MONTHS[hijri.hm - 1] ?? ''
  return `${toFaDigits(hijri.hd)} ${month} ${toFaDigits(hijri.hy)} ه‍.ق.`
}

/** 24-hour clock with Persian digits, e.g. «۱۴:۰۵:۰۹» */
export function formatPersianTime(date: Date): string {
  return persianTime.format(date)
}

export function formatPersianWeekday(date: Date): string {
  return persianWeekday.format(date)
}
