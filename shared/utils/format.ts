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

const hijriDate = new Intl.DateTimeFormat("fa-IR-u-ca-islamic-umalqura", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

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

/** Lunar Hijri date via the Umm al-Qura calendar, e.g. «۹ رجب ۱۴۴۸ ه‍.ق.» */
export function formatHijriDate(date: Date): string {
  return hijriDate.format(date);
}

/** 24-hour clock with Persian digits, e.g. «۱۴:۰۵:۰۹» */
export function formatPersianTime(date: Date): string {
  return persianTime.format(date);
}

export function formatPersianWeekday(date: Date): string {
  return persianWeekday.format(date);
}
