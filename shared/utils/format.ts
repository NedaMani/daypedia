import * as m from "../paraglide/messages.js";
import type { Locale } from "../paraglide/runtime.js";
import { dateToHijri } from "./hijri";

/** Persian (Farsi) digits for display. */
export function toFaDigits(value: string | number): string {
  return String(value).replace(/[0-9]/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]!);
}

const persianDate = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

const gregorianDate = new Intl.DateTimeFormat("fa-IR-u-ca-gregory", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

const hijriMonths = [
  m.muharram,
  m.safar,
  m.rabi_first,
  m.rabi_second,
  m.jumada_first,
  m.jumada_second,
  m.rajab,
  m.shaban,
  m.ramadan,
  m.shawwal,
  m.dhu_al_qidah,
  m.dhu_al_hijjah,
];

export function hijriMonthName(month: number, locale: Locale): string {
  return hijriMonths[month - 1]!({}, { locale });
}

const persianTime = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

const persianWeekday = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
  weekday: "long",
});

/** e.g. «جمعه ۲۷ آذر ۱۴۰۵» */
export function formatPersianDate(date: Date): string {
  return persianDate.format(date);
}

/** e.g. «۱۸ دسامبر ۲۰۲۶» */
export function formatGregorianDate(date: Date): string {
  return gregorianDate.format(date);
}

/** Iranian Hijri date via estehlal with Umm al-Qura estimates, e.g. «۹ رجب ۱۴۴۸ ه‍.ق.» */
export function formatHijriDate(
  date: Date,
  lang: Locale = "fa",
  style: "month" | "date" | "era" = "era",
): string {
  return formatHijriFields(dateToHijri(date), lang, style);
}

export function formatHijriFields(
  { hy, hm, hd, estimated }: ReturnType<typeof dateToHijri>,
  lang: Locale,
  style: "month" | "date" | "era",
): string {
  const month = hijriMonthName(hm, lang);
  if (style === "month") return month;
  const prefix = estimated ? "≈ " : "";
  const display = m.hijri_date(
    {
      day: hd.toLocaleString(lang),
      month,
      year: hy.toLocaleString(lang, { useGrouping: false }),
    },
    { locale: lang },
  );
  return prefix + (style === "era" ? m.hijri_era({ date: display }, { locale: lang }) : display);
}

/** 24-hour clock with Persian digits, e.g. «۱۴:۰۵:۰۹» */
export function formatPersianTime(date: Date): string {
  return persianTime.format(date);
}

export function formatPersianWeekday(date: Date): string {
  return persianWeekday.format(date);
}
