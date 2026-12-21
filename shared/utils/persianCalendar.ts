import {
  CalendarDate,
  GregorianCalendar,
  IslamicUmalquraCalendar,
  PersianCalendar,
  getDayOfWeek,
  toCalendar,
} from "@internationalized/date";
import { createIranEstehlal, IRAN_HIJRI_MONTHS } from "iran-estehlal";
import {
  getEvents,
  getMonthEvents,
  getYearEvents,
  setAdapter,
  type CalendarType,
  type EventType,
} from "persian-holidays";
import type { JalaliDate } from "../types/date.ts";
import {
  dateToJalali,
  jalaliMonthLength,
  jalaliToGregorianFields,
  shiftJalaliMonth,
  tehranDateTime,
} from "./jalali.ts";

const persianCalendar = new PersianCalendar();
const gregorianCalendar = new GregorianCalendar();
const umalquraCalendar = new IslamicUmalquraCalendar();
/**
 * Iranian Hijri timeline: estehlal month lengths where published, Umm al-Qura
 * month lengths everywhere else (same fallback as shared/utils/hijri.ts), so
 * conversions stay continuous instead of returning null past the dataset.
 */
const iranHijri = createIranEstehlal((year, month) => {
  const length = umalquraCalendar.getDaysInMonth(
    new CalendarDate(umalquraCalendar, year, month, 1),
  );
  return length === 29 || length === 30 ? length : null;
});

/** Convert a JS Date to its Jalali date in Asia/Tehran (@internationalized/date). */

/** Gregorian fields of a Jalali date (@internationalized/date). */

/** Length of a Jalali month via the Persian calendar. */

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

export interface CalendarGridCell42 {
  jalali: JalaliDate;
  gregorianDay: number;
  weekday: number;
  inMonth: boolean;
}

/**
 * Full 6×7 Saturday-first grid including dimmed spill days from the
 * previous/next Jalali months (like the reference design).
 */
export function jalaliCalendarGrid42(jy: number, jm: number): CalendarGridCell42[] {
  const days = jalaliMonthCells(jy, jm);
  const offset = days[0]?.weekday ?? 0;
  const prev = shiftJalaliMonth(jy, jm, -1);
  const next = shiftJalaliMonth(jy, jm, 1);
  const prevLength = jalaliMonthLength(prev.jy, prev.jm);
  const cells: CalendarGridCell42[] = [];
  for (let i = offset - 1; i >= 0; i--) {
    const jalali: JalaliDate = { jy: prev.jy, jm: prev.jm, jd: prevLength - i };
    cells.push({
      jalali,
      gregorianDay: jalaliToGregorianFields(jalali).gd,
      weekday: 0, // corrected by position below
      inMonth: false,
    });
  }
  // Recompute weekday by position (column index) for spill cells:
  cells.forEach((cell, idx) => {
    cell.weekday = idx % 7;
  });
  days.forEach((cell) => cells.push({ ...cell, inMonth: true }));
  let nextDay = 1;
  while (cells.length < 42) {
    const jalali: JalaliDate = { jy: next.jy, jm: next.jm, jd: nextDay };
    cells.push({
      jalali,
      gregorianDay: jalaliToGregorianFields(jalali).gd,
      weekday: cells.length % 7,
      inMonth: false,
    });
    nextDay++;
  }
  return cells.slice(0, 42);
}

/** Shift a Jalali year/month by delta months. */

export const HIJRI_MONTHS_FA = [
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

export type CalendarKind = "jalali" | "gregorian" | "hijri";

export interface MonthGridCell {
  /** Gregorian fields of this day. */
  gy: number;
  gm: number;
  gd: number;
  /** Day number in the viewed calendar. */
  label: number;
  /** Persian week index: 0 = Saturday … 6 = Friday. */
  weekday: number;
  inMonth: boolean;
  jalali: JalaliDate;
}

function tehranOffsetMs(at: Date): number {
  const t = tehranDateTime(at);
  const asUtc = Date.UTC(t.year, t.month - 1, t.day, t.hour, t.minute, t.second);
  return asUtc - Math.floor(at.getTime() / 1000) * 1000;
}

/** JS Date at noon in Asia/Tehran for the given Gregorian fields. */
export function gregorianFieldsToTehranNoon(gy: number, gm: number, gd: number): Date {
  const utcNoon = Date.UTC(gy, gm - 1, gd, 12, 0, 0);
  return new Date(utcNoon - tehranOffsetMs(new Date(utcNoon)));
}

function addGregorianDays(gy: number, gm: number, gd: number, delta: number) {
  const d = new Date(Date.UTC(gy, gm - 1, gd + delta));
  return { gy: d.getUTCFullYear(), gm: d.getUTCMonth() + 1, gd: d.getUTCDate() };
}

interface HijriMonthInfo {
  start: { gy: number; gm: number; gd: number };
  length: number;
}

/**
 * Gregorian start/length of an Iranian Hijri month, found by scanning
 * Gregorian days through the estehlal conversion (Umm al-Qura lengths where
 * estehlal has no data). Falls back to a direct Umm al-Qura month only if
 * the scan cannot locate the month.
 */
const hijriMonthInfoCache = new Map<string, HijriMonthInfo | null>();

export function hijriMonthInfo(hy: number, hm: number): HijriMonthInfo | null {
  const cacheKey = `${hy}-${hm}`;
  if (hijriMonthInfoCache.has(cacheKey)) return hijriMonthInfoCache.get(cacheKey) ?? null;
  let cursor = { gy: hy + 578, gm: 1, gd: 1 };
  try {
    for (let i = 0; i < 800; i++) {
      const h = iranHijri.gregorianToHijri(cursor.gy, cursor.gm, cursor.gd);
      if (h && h.hy === hy && h.hm === hm && h.hd === 1) {
        let length = 0;
        let day = { ...cursor };
        for (;;) {
          const c = iranHijri.gregorianToHijri(day.gy, day.gm, day.gd);
          if (!c || c.hy !== hy || c.hm !== hm) break;
          length++;
          day = addGregorianDays(day.gy, day.gm, day.gd, 1);
        }
        const info = { start: cursor, length };
        hijriMonthInfoCache.set(cacheKey, info);
        return info;
      }
      cursor = addGregorianDays(cursor.gy, cursor.gm, cursor.gd, 1);
    }
  } catch {
    // Scan failed (out of range); the direct Umm al-Qura month below still applies.
  }
  try {
    const startCal = new CalendarDate(umalquraCalendar, hy, hm, 1);
    const g = toCalendar(startCal, gregorianCalendar);
    const info = {
      start: { gy: g.year, gm: g.month, gd: g.day },
      length: umalquraCalendar.getDaysInMonth(startCal),
    };
    hijriMonthInfoCache.set(cacheKey, info);
    return info;
  } catch {
    hijriMonthInfoCache.set(cacheKey, null);
    return null;
  }
}

/** Today in the given calendar (Tehran). Hijri uses estehlal, Umm al-Qura past its dataset. */
export function todayInCalendar(
  kind: CalendarKind,
  date: Date,
): { y: number; m: number; d: number } | null {
  const t = tehranDateTime(date);
  if (kind === "gregorian") return { y: t.year, m: t.month, d: t.day };
  if (kind === "jalali") {
    const j = dateToJalali(date);
    return { y: j.jy, m: j.jm, d: j.jd };
  }
  return hijriFieldsFromGregorian(t.year, t.month, t.day);
}

/**
 * Full 42-cell Saturday-first grid for any of the three calendars,
 * with dimmed spill days from adjacent months.
 */
export function monthGrid42(kind: CalendarKind, y: number, m: number): MonthGridCell[] {
  if (kind === "jalali") {
    return jalaliCalendarGrid42(y, m).map((cell) => {
      const g = jalaliToGregorianFields(cell.jalali);
      return {
        gy: g.gy,
        gm: g.gm,
        gd: g.gd,
        label: cell.jalali.jd,
        weekday: cell.weekday,
        inMonth: cell.inMonth,
        jalali: cell.jalali,
      };
    });
  }
  if (kind === "gregorian") {
    const first = new CalendarDate(gregorianCalendar, y, m, 1);
    const offset = getDayOfWeek(first, "fa-IR");
    const length = gregorianCalendar.getDaysInMonth(first);
    return Array.from({ length: 42 }, (_, i) => {
      const f = addGregorianDays(y, m, 1, i - offset);
      const jalali = dateToJalali(gregorianFieldsToTehranNoon(f.gy, f.gm, f.gd));
      return {
        gy: f.gy,
        gm: f.gm,
        gd: f.gd,
        label: f.gd,
        weekday: i % 7,
        inMonth: i >= offset && i < offset + length,
        jalali,
      };
    });
  }
  const info = hijriMonthInfo(y, m);
  if (!info) return [];
  const firstGregorian = new CalendarDate(
    gregorianCalendar,
    info.start.gy,
    info.start.gm,
    info.start.gd,
  );
  const offset = getDayOfWeek(firstGregorian, "fa-IR");
  return Array.from({ length: 42 }, (_, i) => {
    const f = addGregorianDays(info.start.gy, info.start.gm, info.start.gd, i - offset);
    const h = hijriFieldsFromGregorian(f.gy, f.gm, f.gd);
    const jalali = dateToJalali(gregorianFieldsToTehranNoon(f.gy, f.gm, f.gd));
    return {
      gy: f.gy,
      gm: f.gm,
      gd: f.gd,
      label: h?.d ?? f.gd,
      weekday: i % 7,
      inMonth: i >= offset && i < offset + info.length,
      jalali,
    };
  });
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
 * Iranian Hijri date for a Jalali date, e.g. «۱۰ رجب ۱۴۴۸ ه‍.ق.». Months
 * missing from the estehlal dataset are estimated from Umm al-Qura and
 * marked with «≈» (same convention as formatHijriDate).
 */
export function hijriIranianFromJalali(j: JalaliDate): string {
  const g = jalaliToGregorianFields(j);
  const hijri = hijriFieldsFromGregorian(g.gy, g.gm, g.gd);
  if (!hijri) return "";
  const month: string = HIJRI_MONTHS[hijri.m - 1] ?? "";
  const estimated = !IRAN_HIJRI_MONTHS[hijri.y]?.[hijri.m - 1];
  return `${estimated ? "≈ " : ""}${toFaDigits(hijri.d)} ${month} ${toFaDigits(hijri.y)} ه‍.ق.`;
}

// --- Official Iranian holidays via the persian-holidays engine ---
// Adapter per the package docs: @internationalized/date calendars for
// Jalali/Gregorian; Iranian Hijri month starts/lengths from the
// estehlal dataset (Umm al-Qura only as out-of-range fallback).

let adapterInstalled = false;

function ensureAdapter(): void {
  if (adapterInstalled) return;
  adapterInstalled = true;
  const calendars: Record<string, PersianCalendar | GregorianCalendar | IslamicUmalquraCalendar> = {
    jalali: persianCalendar,
    gregorian: gregorianCalendar,
    hijri: umalquraCalendar,
  };
  setAdapter({
    firstWeekdayOfMonth(calendar, year, month) {
      if (calendar === "hijri") {
        const info = hijriMonthInfo(year, month);
        if (info) {
          return new Date(Date.UTC(info.start.gy, info.start.gm - 1, info.start.gd)).getUTCDay();
        }
      }
      const cal = calendars[calendar];
      return cal ? getDayOfWeek(new CalendarDate(cal, year, month, 1), "en-US", "sun") : 0;
    },
    monthLength(calendar, year, month) {
      if (calendar === "hijri") {
        const info = hijriMonthInfo(year, month);
        if (info) return info.length;
      }
      const cal = calendars[calendar];
      return cal ? cal.getDaysInMonth(new CalendarDate(cal, year, month, 1)) : 30;
    },
  });
}

const officialCache = new Map<number, Set<string>>();

/**
 * Gregorian day keys ("gy-gm-gd") of every official Iranian holiday whose
 * Jalali year is `jalaliYear`: solar holidays from the Jalali dataset plus
 * Islamic holidays from the Hijri dataset (converted via estehlal month
 * starts). Days are the package's own dates — never invented here.
 */
export function officialHolidayGregorianKeys(jalaliYear: number): Set<string> {
  const cached = officialCache.get(jalaliYear);
  if (cached) return cached;
  ensureAdapter();
  const keys = new Set<string>();
  for (const event of getYearEvents("jalali" as CalendarType, jalaliYear)) {
    if (!event.isHolidayInIran) continue;
    const g = jalaliToGregorianFields({
      jy: jalaliYear,
      jm: event.date.month,
      jd: event.date.day,
    });
    keys.add(`${g.gy}-${g.gm}-${g.gd}`);
  }
  for (const hy of [jalaliYear + 41, jalaliYear + 42, jalaliYear + 43]) {
    for (const event of getYearEvents("hijri" as CalendarType, hy)) {
      if (!event.isHolidayInIran) continue;
      const info = hijriMonthInfo(hy, event.date.month);
      if (!info) continue;
      const f = addGregorianDays(info.start.gy, info.start.gm, info.start.gd, event.date.day - 1);
      keys.add(`${f.gy}-${f.gm}-${f.gd}`);
    }
  }
  officialCache.set(jalaliYear, keys);
  return keys;
}

export interface PackageOccasion {
  id: string;
  title: { fa: string; en: string };
  calendar: CalendarKind;
  gy: number;
  gm: number;
  gd: number;
}

function toPackageOccasion(
  event: EventType,
  calendar: CalendarKind,
  g: { gy: number; gm: number; gd: number },
): PackageOccasion {
  return { id: event.id, title: event.title, calendar, gy: g.gy, gm: g.gm, gd: g.gd };
}

/**
 * Hijri fields for a Gregorian day: Iranian estehlal where published,
 * Umm al-Qura (@internationalized/date) where estehlal has no data, so
 * navigating months past the dataset never loses the Hijri date.
 */
export function hijriFieldsFromGregorian(
  gy: number,
  gm: number,
  gd: number,
): { y: number; m: number; d: number } | null {
  try {
    const h = iranHijri.gregorianToHijri(gy, gm, gd);
    if (h) return { y: h.hy, m: h.hm, d: h.hd };
  } catch {
    // Fall through to the direct Umm al-Qura conversion below.
  }
  try {
    const u = toCalendar(new CalendarDate(gregorianCalendar, gy, gm, gd), umalquraCalendar);
    return { y: u.year, m: u.month, d: u.day };
  } catch {
    return null;
  }
}

const occasionsMonthCache = new Map<string, PackageOccasion[]>();

/** All occasions (any kind) falling in the given calendar month, from persian-holidays. */
export function occasionsInMonth(
  kind: CalendarKind,
  year: number,
  month: number,
): PackageOccasion[] {
  const cacheKey = `${kind}:${year}:${month}`;
  const cached = occasionsMonthCache.get(cacheKey);
  if (cached) return cached;
  ensureAdapter();
  const events = getMonthEvents(kind as CalendarType, month, { year });
  const result: PackageOccasion[] = [];
  for (const event of events) {
    if (kind === "jalali") {
      const g = jalaliToGregorianFields({ jy: year, jm: event.date.month, jd: event.date.day });
      result.push(toPackageOccasion(event, kind, g));
    } else if (kind === "gregorian") {
      result.push(
        toPackageOccasion(event, kind, { gy: year, gm: event.date.month, gd: event.date.day }),
      );
    } else {
      const info = hijriMonthInfo(year, event.date.month);
      if (!info) continue;
      result.push(
        toPackageOccasion(
          event,
          kind,
          addGregorianDays(info.start.gy, info.start.gm, info.start.gd, event.date.day - 1),
        ),
      );
    }
  }
  const sorted = result.sort((a, b) => a.gd - b.gd || a.gm - b.gm);
  occasionsMonthCache.set(cacheKey, sorted);
  return sorted;
}

/** All occasions from all three calendars on one Gregorian day. */
export function occasionsOnGregorian(gy: number, gm: number, gd: number): PackageOccasion[] {
  ensureAdapter();
  const jalali = toCalendar(new CalendarDate(gregorianCalendar, gy, gm, gd), persianCalendar);
  const hijri = hijriFieldsFromGregorian(gy, gm, gd);
  const queries: [CalendarKind, number, number][] = [
    ["jalali", jalali.year, jalali.month],
    ["gregorian", gy, gm],
  ];
  if (hijri) queries.push(["hijri", hijri.y, hijri.m]);
  const seen = new Set<string>();
  const result: PackageOccasion[] = [];
  for (const [kind, y, m] of queries) {
    for (const item of occasionsInMonth(kind, y, m)) {
      if (item.gy !== gy || item.gm !== gm || item.gd !== gd) continue;
      const key = `${item.calendar}:${item.id}`;
      if (seen.has(key)) continue;
      seen.add(key);
      result.push(item);
    }
  }
  return result;
}
