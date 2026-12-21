import {
  CalendarDate,
  GregorianCalendar,
  PersianCalendar,
  getDayOfWeek,
  toCalendar,
} from "@internationalized/date";
import type { CalendarCell, JalaliDate } from "../types/date";

const persianCalendar = new PersianCalendar();
const gregorianCalendar = new GregorianCalendar();

/** Jalali month names, order matches `jm` 1–12. */
export const JALALI_MONTHS = [
  "فروردین",
  "اردیبهشت",
  "خرداد",
  "تیر",
  "مرداد",
  "شهریور",
  "مهر",
  "آبان",
  "آذر",
  "دی",
  "بهمن",
  "اسفند",
] as const;

/** Persian week starts on Saturday; index 0 = Saturday … 6 = Friday. */
export const PERSIAN_WEEKDAYS = [
  "شنبه",
  "یکشنبه",
  "دوشنبه",
  "سه‌شنبه",
  "چهارشنبه",
  "پنجشنبه",
  "جمعه",
] as const;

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

/** Offset of Asia/Tehran from UTC at the given instant, in milliseconds. */
function tehranOffsetMs(at: Date): number {
  const t = tehranDateTime(at);
  const asUtc = Date.UTC(t.year, t.month - 1, t.day, t.hour, t.minute, t.second);
  return asUtc - Math.floor(at.getTime() / 1000) * 1000;
}

/** Gregorian → Jalali fields (@internationalized/date PersianCalendar). */
export function toJalaali(gy: number, gm: number, gd: number): JalaliDate {
  const persian = toCalendar(new CalendarDate(gregorianCalendar, gy, gm, gd), persianCalendar);
  return { jy: persian.year, jm: persian.month, jd: persian.day };
}

/** Jalali → Gregorian fields (@internationalized/date PersianCalendar). */
export function toGregorian(
  jy: number,
  jm: number,
  jd: number,
): { gy: number; gm: number; gd: number } {
  const gregorian = toCalendar(new CalendarDate(persianCalendar, jy, jm, jd), gregorianCalendar);
  return { gy: gregorian.year, gm: gregorian.month, gd: gregorian.day };
}

/** Gregorian fields of a Jalali date. */
export function jalaliToGregorianFields(j: JalaliDate): { gy: number; gm: number; gd: number } {
  return toGregorian(j.jy, j.jm, j.jd);
}

/** Length of a Jalali month via the Persian calendar. */
export function jalaaliMonthLength(jy: number, jm: number): number {
  return persianCalendar.getDaysInMonth(new CalendarDate(persianCalendar, jy, jm, 1));
}

/** Alias matching the naming used by the multi-calendar utilities. */
export const jalaliMonthLength = jalaaliMonthLength;

/** A Jalali year is leap when Esfand (month 12) has 30 days. */
export function isLeapJalaaliYear(jy: number): boolean {
  return jalaaliMonthLength(jy, 12) === 30;
}

/** Persian week index (0=Saturday … 6=Friday) of an instant, in Tehran time. */
export function persianWeekdayIndex(date: Date): number {
  const t = tehranDateTime(date);
  return getDayOfWeek(new CalendarDate(gregorianCalendar, t.year, t.month, t.day), "fa-IR");
}

/** Convert a JS Date to its Jalali date in Asia/Tehran. */
export function dateToJalali(date: Date): JalaliDate {
  const t = tehranDateTime(date);
  return toJalaali(t.year, t.month, t.day);
}

/** Convert a Jalali date to the JS Date at noon in Asia/Tehran. */
export function jalaliToDate(j: JalaliDate): Date {
  const g = toGregorian(j.jy, j.jm, j.jd);
  const utcNoon = Date.UTC(g.gy, g.gm - 1, g.gd, 12, 0, 0);
  return new Date(utcNoon - tehranOffsetMs(new Date(utcNoon)));
}

/** Shift a Jalali year/month by `delta` months, rolling the year as needed. */
export function shiftJalaliMonth(jy: number, jm: number, delta: number): JalaliDate {
  const shifted = new CalendarDate(persianCalendar, jy, jm, 1).add({ months: delta });
  return { jy: shifted.year, jm: shifted.month, jd: 1 };
}

/**
 * Build a 6-row × 7-column month grid (Saturday-first).
 * Always 42 cells so the layout never jumps between months.
 */
export function buildMonthGrid(jy: number, jm: number, today: JalaliDate): CalendarCell[] {
  const monthLength = jalaaliMonthLength(jy, jm);
  const firstGregorian = toGregorian(jy, jm, 1);
  const offset = getDayOfWeek(
    new CalendarDate(gregorianCalendar, firstGregorian.gy, firstGregorian.gm, firstGregorian.gd),
    "fa-IR",
  );

  return Array.from({ length: 42 }, (_, i) => {
    const day = i - offset + 1;
    if (day < 1 || day > monthLength) {
      return { day: null, gregorianDay: null, isToday: false, isFriday: i % 7 === 6 };
    }
    const g = toGregorian(jy, jm, day);
    return {
      day,
      gregorianDay: g.gd,
      isToday: jy === today.jy && jm === today.jm && day === today.jd,
      isFriday: i % 7 === 6,
    };
  });
}
