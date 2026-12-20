import type { Calendar, Holiday } from "../types/holiday";
import { dateToJalali } from "./jalali";

export function shiftDay(date: Date, delta: number) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + delta, 12);
}

const lunar = new Intl.DateTimeFormat("en-US-u-ca-islamic-umalqura", {
  month: "numeric",
  day: "numeric",
});

export function monthDay(date: Date, calendar: Calendar) {
  if (calendar === "jalali") {
    const { jm, jd } = dateToJalali(date);
    return [jm, jd] as const;
  }
  if (calendar === "hijri") {
    const parts = lunar.formatToParts(date);
    return [
      Number(parts.find((p) => p.type === "month")?.value),
      Number(parts.find((p) => p.type === "day")?.value),
    ] as const;
  }
  return [date.getMonth() + 1, date.getDate()] as const;
}

// Gregorian Easter, via the Meeus/Jones/Butcher algorithm.
function easter(year: number) {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - Math.floor(b / 4) - g + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const n = h + l - 7 * m + 114;
  return new Date(year, Math.floor(n / 31) - 1, (n % 31) + 1, 12);
}

// Index local civil days once per calendar. Looking back includes ongoing ranges.
export function occurrenceFinder(today: Date, calendar: Calendar, entries: Holiday[]) {
  const lookback = Math.max(1, ...entries.map((e) => e.rule?.durationDays ?? 1));
  const days = new Map<number, Date[]>();
  function index(date: Date) {
    const [month, day] = monthDay(date, calendar);
    const key = month * 100 + day;
    const list = days.get(key) ?? [];
    list.push(date);
    days.set(key, list);
  }
  let cursor = -31 - lookback;
  while (cursor <= 400) index(shiftDay(today, cursor++));

  return (entry: Holiday) => {
    const rule = entry.rule;
    const offset = rule?.offsetDays ?? 0;
    const duration = rule?.durationDays ?? 1;
    const first = shiftDay(today, 1 - duration - offset);
    let date: Date | undefined;
    if (rule?.base === "computus") {
      date = easter(first.getFullYear());
      if (date < first) date = easter(first.getFullYear() + 1);
    } else if (rule?.weekday != null && rule.month) {
      const nth = ["first", "second", "third", "fourth"].indexOf(rule.occurrence ?? "first");
      for (const start of days.get(rule.month * 100 + 1) ?? []) {
        let candidate = shiftDay(
          start,
          ((rule.weekday - start.getDay() + 7) % 7) + Math.max(0, nth) * 7,
        );
        if (nth === -1) {
          while (monthDay(shiftDay(candidate, 7), calendar)[0] === rule.month)
            candidate = shiftDay(candidate, 7);
        }
        if (candidate >= first) {
          date = candidate;
          break;
        }
      }
    } else {
      const key = (entry.month ?? rule?.month ?? 0) * 100 + (entry.day ?? rule?.day ?? 0);
      date = days.get(key)?.find((d) => d >= first);
      // Leap days and the 30th of some lunar months can skip a year.
      while (!date && cursor < 3660) {
        index(shiftDay(today, cursor++));
        date = days.get(key)?.find((d) => d >= first);
      }
    }
    if (!date) return;
    return { date: shiftDay(date, offset), end: shiftDay(date, offset + duration - 1) };
  };
}
