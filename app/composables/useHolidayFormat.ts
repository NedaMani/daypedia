import * as m from "#shared/paraglide/messages.js";
import type { Calendar, Source } from "#shared/types/holiday";
import { formatHijriDate } from "#shared/utils/format";

const ids = { gregorian: "gregory", jalali: "persian" };
const calendarNames = {
  gregorian: m.gregorian,
  jalali: m.solar_hijri,
  hijri: m.lunar_hijri,
};
const sourceNames = {
  UN: m.un,
  WHO: m.who,
  UNESCO: m.unesco,
  FAO: m.fao,
  ILO: m.ilo,
  UNEP: m.unep,
  ICAO: m.icao,
  UNFPA: m.unfpa,
  cultural: m.cultural,
};

export function useHolidayFormat() {
  const { lang, options } = useLocale();
  const calName = (calendar: Calendar) => calendarNames[calendar]({}, options.value);
  const sourceName = (source: Source) => sourceNames[source]({}, options.value);
  const number = (n: number) => n.toLocaleString(lang.value);
  function format(
    date: Date,
    calendar: Calendar,
    options: Intl.DateTimeFormatOptions = { year: "numeric", month: "long", day: "numeric" },
  ) {
    if (calendar === "hijri")
      return formatHijriDate(date, lang.value, options.day ? "date" : "month");
    const formatter = new Intl.DateTimeFormat(lang.value, { ...options, calendar: ids[calendar] });
    return formatter
      .formatToParts(date)
      .filter((p) => p.type !== "era")
      .map((p) => p.value)
      .join("")
      .trim();
  }
  return { calName, sourceName, number, format };
}
