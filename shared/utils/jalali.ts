import { isLeapJalaaliYear, jalaaliMonthLength, toGregorian, toJalaali } from "jalaali-js";
import type { CalendarCell, JalaliDate } from "../types/date";

export { isLeapJalaaliYear, jalaaliMonthLength, toGregorian, toJalaali };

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

/** JS `getDay()` (0=Sun … 6=Sat) → Persian week index (0=Sat … 6=Fri). */
export function persianWeekdayIndex(date: Date): number {
  return (date.getDay() + 1) % 7;
}

/** Convert a JS Date to its Jalali date (local timezone). */
export function dateToJalali(date: Date): JalaliDate {
  const { jy, jm, jd } = toJalaali(date.getFullYear(), date.getMonth() + 1, date.getDate());
  return { jy, jm, jd };
}

/** Convert a Jalali date to a JS Date at local noon (avoids DST midnight edges). */
export function jalaliToDate(j: JalaliDate): Date {
  const { gy, gm, gd } = toGregorian(j.jy, j.jm, j.jd);
  return new Date(gy, gm - 1, gd, 12, 0, 0, 0);
}

/** Shift a Jalali year/month by `delta` months, rolling the year as needed. */
export function shiftJalaliMonth(jy: number, jm: number, delta: number): JalaliDate {
  const total = jy * 12 + (jm - 1) + delta;
  return { jy: Math.floor(total / 12), jm: (total % 12) + 1, jd: 1 };
}

/**
 * Build a 6-row × 7-column month grid (Saturday-first).
 * Always 42 cells so the layout never jumps between months.
 */
export function buildMonthGrid(jy: number, jm: number, today: JalaliDate): CalendarCell[] {
  const monthLength = jalaaliMonthLength(jy, jm);
  const firstGregorian = toGregorian(jy, jm, 1);
  const firstDay = new Date(firstGregorian.gy, firstGregorian.gm - 1, firstGregorian.gd, 12);
  const offset = persianWeekdayIndex(firstDay);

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
