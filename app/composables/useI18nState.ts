import type { Calendar, Source } from "#shared/types/holiday";
import { formatHijriDate } from "#shared/utils/format";

const ids = { gregorian: "gregory", jalali: "persian" };

export function useI18nState() {
  const lang = useState<"fa" | "en">("language", () => "fa");
  const fa = computed(() => lang.value === "fa");
  const other = computed(() => (fa.value ? "en" : "fa"));
  const t = (persian: string, english: string) => (fa.value ? persian : english);
  const calName = (c: Calendar) =>
    ({
      gregorian: t("میلادی", "Gregorian"),
      jalali: t("هجری شمسی", "Solar Hijri"),
      hijri: t("هجری قمری", "Lunar Hijri"),
    })[c];
  const sourceName = (s: Source) =>
    s === "cultural" ? t("فرهنگی و تاریخی", "Cultural / Historical") : s;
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
  return { lang, other, fa, t, calName, sourceName, number, format };
}
