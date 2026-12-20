import { CalendarDate, IslamicUmalquraCalendar } from "@internationalized/date";
import { createIranEstehlal, IRAN_HIJRI_MONTHS } from "iran-estehlal";

// Keep the Iranian timeline continuous when the explorer looks past published
// observations. Estehlal requests only missing month lengths from the fallback.
const estimates = new IslamicUmalquraCalendar();
const calendar = createIranEstehlal((year, month) => {
  const length = estimates.getDaysInMonth(new CalendarDate(estimates, year, month, 1));
  return length === 29 || length === 30 ? length : null;
});

export function dateToHijri(date: Date) {
  const result = calendar.gregorianToHijri(date.getFullYear(), date.getMonth() + 1, date.getDate());
  if (!result) throw new RangeError("Unsupported Hijri date");
  const { hy, hm } = result;
  return { ...result, estimated: !IRAN_HIJRI_MONTHS[hy]?.[hm - 1] };
}
