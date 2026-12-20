import {
  CalendarDate,
  GregorianCalendar,
  PersianCalendar,
  getDayOfWeek,
  toCalendar,
} from "@internationalized/date";
import { createIranEstehlal } from "iran-estehlal";
import type { JalaliDate } from "../types/date.ts";

const persianCalendar = new PersianCalendar();
const gregorianCalendar = new GregorianCalendar();
const iranHijri = createIranEstehlal();

/** Daypedia always runs on Iran time, wherever the visitor is. */
export const TEHRAN_TIME_ZONE = "Asia/Tehran";

const tehranFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: TEHRAN_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

export interface TehranDateTime {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}

/** Wall-clock fields of an instant in Asia/Tehran. */
export function tehranDateTime(date: Date): TehranDateTime {
  const fields: Record<string, number> = {};
  for (const part of tehranFormatter.formatToParts(date)) {
    if (part.type !== "literal") fields[part.type] = Number(part.value);
  }
  return {
    year: fields.year ?? 0,
    month: fields.month ?? 0,
    day: fields.day ?? 0,
    hour: fields.hour ?? 0,
    minute: fields.minute ?? 0,
    second: fields.second ?? 0,
  };
}

/** Convert a JS Date to its Jalali date in Asia/Tehran (@internationalized/date). */
export function dateToJalali(date: Date): JalaliDate {
  const t = tehranDateTime(date);
  const gregorian = new CalendarDate(gregorianCalendar, t.year, t.month, t.day);
  const persian = toCalendar(gregorian, persianCalendar);
  return { jy: persian.year, jm: persian.month, jd: persian.day };
}

/** Gregorian fields of a Jalali date (@internationalized/date). */
export function jalaliToGregorianFields(j: JalaliDate): { gy: number; gm: number; gd: number } {
  const gregorian = toCalendar(
    new CalendarDate(persianCalendar, j.jy, j.jm, j.jd),
    gregorianCalendar,
  );
  return { gy: gregorian.year, gm: gregorian.month, gd: gregorian.day };
}

/** Length of a Jalali month via the Persian calendar. */
export function jalaliMonthLength(jy: number, jm: number): number {
  return persianCalendar.getDaysInMonth(new CalendarDate(persianCalendar, jy, jm, 1));
}

export interface CalendarGridCell {
  jalali: JalaliDate;
  gregorianDay: number;
  /** Persian week index: 0 = Saturday … 6 = Friday. */
  weekday: number;
}

/**
 * Saturday-first month grid cells (only real days, no blanks):
 * weekday offset is derived with `getDayOfWeek(..., 'fa-IR')` so Saturday
 * is the first column, matching the Persian week.
 */
export function jalaliMonthCells(jy: number, jm: number): CalendarGridCell[] {
  const first = new CalendarDate(persianCalendar, jy, jm, 1);
  const firstGregorian = toCalendar(first, gregorianCalendar);
  const offset = getDayOfWeek(firstGregorian, "fa-IR");
  const length = jalaliMonthLength(jy, jm);
  return Array.from({ length }, (_, i) => {
    const jalali: JalaliDate = { jy, jm, jd: i + 1 };
    return {
      jalali,
      gregorianDay: jalaliToGregorianFields(jalali).gd,
      weekday: (offset + i) % 7,
    };
  });
}

/** Shift a Jalali year/month by delta months. */
export function shiftJalaliMonth(jy: number, jm: number, delta: number): JalaliDate {
  const shifted = new CalendarDate(persianCalendar, jy, jm, 1).add({ months: delta });
  return { jy: shifted.year, jm: shifted.month, jd: 1 };
}

const HIJRI_MONTHS = [
  "محرم",
  "صفر",
  "ربیع‌الاول",
  "ربیع‌الثانی",
  "جمادی‌الاول",
  "جمادی‌الثانی",
  "رجب",
  "شعبان",
  "رمضان",
  "شوال",
  "ذی‌القعده",
  "ذی‌الحجه",
] as const;

const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
function toFaDigits(value: string | number): string {
  return String(value).replace(/\d/gu, (d) => FA_DIGITS[Number(d)] ?? d);
}

/**
 * Iranian Hijri (estehlal) date for a Jalali date, e.g. «۱۰ رجب ۱۴۴۸ ه‍.ق.».
 * Returns '' outside the 1340–1448 AH estehlal dataset instead of inventing
 * a fallback conversion.
 */
export function hijriIranianFromJalali(j: JalaliDate): string {
  const g = jalaliToGregorianFields(j);
  const hijri = iranHijri.gregorianToHijri(g.gy, g.gm, g.gd);
  if (!hijri) return "";
  const month: string = HIJRI_MONTHS[hijri.hm - 1] ?? "";
  return `${toFaDigits(hijri.hd)} ${month} ${toFaDigits(hijri.hy)} ه‍.ق.`;
}
