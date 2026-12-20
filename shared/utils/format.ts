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

const hijriMonths = {
  fa: [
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
    "ذیقعده",
    "ذیحجه",
  ],
  en: [
    "Muharram",
    "Safar",
    "Rabiʻ I",
    "Rabiʻ II",
    "Jumada I",
    "Jumada II",
    "Rajab",
    "Shaʻban",
    "Ramadan",
    "Shawwal",
    "Dhuʻl-Qiʻdah",
    "Dhuʻl-Hijjah",
  ],
};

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
  lang: "fa" | "en" = "fa",
  style: "month" | "date" | "era" = "era",
): string {
  const { hy, hm, hd, estimated } = dateToHijri(date);
  const month = hijriMonths[lang][hm - 1]!;
  if (style === "month") return month;
  const prefix = estimated ? "≈ " : "";
  if (lang === "en") return prefix + `${month} ${hd}, ${hy}` + (style === "era" ? " AH" : "");
  return prefix + toFaDigits(`${hd} ${month} ${hy}`) + (style === "era" ? " ه‍.ق." : "");
}

/** 24-hour clock with Persian digits, e.g. «۱۴:۰۵:۰۹» */
export function formatPersianTime(date: Date): string {
  return persianTime.format(date);
}

export function formatPersianWeekday(date: Date): string {
  return persianWeekday.format(date);
}
