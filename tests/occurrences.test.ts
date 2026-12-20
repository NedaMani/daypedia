import { describe, expect, it } from "vitest";
import { calendars, sources, type Holiday } from "../shared/types/holiday";
import { occurrenceFinder, monthDay, shiftDay } from "../shared/utils/occurrences";
import { metadata } from "../app/utils/holidaySources";
import { dateToHijri } from "../shared/utils/hijri";
import { formatHijriDate } from "../shared/utils/format";

const jalali: Holiday[] = [
  {
    id: "jalali-01-01-3imwl2",
    type: "relative",
    rule: { base: "fixed-date", month: 1, day: 1, durationDays: 4 },
    title: { fa: "نوروز", en: "Nowruz (Persian New Year)" },
    categories: ["government", "ancient"],
    isHolidayInIran: true,
  },
  {
    id: "jalali-09-30-1i92kfe",
    type: "fixed",
    month: 9,
    day: 30,
    title: { fa: "شب یلدا", en: "Yalda Night" },
    categories: ["ancient", "government"],
    isHolidayInIran: false,
  },
  {
    id: "jalali-last-wednesday",
    type: "relative",
    rule: { base: "nth-weekday-of-month", month: 12, weekday: 3, occurrence: "last" },
    title: { fa: "چهارشنبه‌سوری", en: "Chaharshanbe Suri (Fire Wednesday)" },
    categories: ["government"],
    isHolidayInIran: false,
  },
];

const hijri: Holiday[] = [
  {
    id: "hijri-10-01-hum8ft",
    type: "fixed",
    month: 10,
    day: 1,
    title: { fa: "عید سعید فطر", en: "Eid al-Fitr" },
    categories: ["shia", "sunni", "religious", "government"],
    isHolidayInIran: true,
  },
  {
    id: "hijri-12-11-557yvv",
    type: "relative",
    rule: { base: "fixed-date", month: 12, day: 11, durationDays: 3 },
    title: { fa: "روزهای تشریق", en: "Days of Tashriq" },
    categories: ["sunni", "religious"],
    isHolidayInIran: false,
  },
  {
    id: "hijri-quds-day",
    type: "relative",
    rule: { base: "month-weekday", month: 9, weekday: 5, occurrence: "last" },
    title: { fa: "روز قدس", en: "Quds Day" },
    categories: ["religious"],
    isHolidayInIran: false,
  },
];

const gregorian: Holiday[] = [
  {
    id: "gregorian-10-04-67fa3a55",
    type: "relative",
    rule: { base: "fixed-date", month: 10, day: 4, durationDays: 7 },
    title: { fa: "هفته‌ی جهانی فضا", en: "World Space Week" },
    categories: [
      "international",
      "united_nations",
      "united_nations_office_for_outer_space_affairs",
    ],
    isHolidayInIran: false,
  },
  {
    id: "gregorian-maritime-day",
    type: "relative",
    rule: { base: "month-weekday", month: 9, weekday: 4, occurrence: "last" },
    title: { fa: "روز جهانی دریانوردی", en: "World Maritime Day" },
    categories: ["international", "united_nations", "international_maritime_organization"],
    isHolidayInIran: false,
  },
  {
    id: "gregorian-thanksgiving",
    type: "relative",
    rule: { base: "nth-weekday-of-month", month: 11, weekday: 4, occurrence: "fourth" },
    title: { fa: "روز شکرگزاری", en: "Thanksgiving Day" },
    categories: ["international"],
    isHolidayInIran: false,
  },
  {
    id: "gregorian-easter",
    type: "relative",
    rule: { base: "computus", offsetDays: 0 },
    title: { fa: "عید پاک", en: "Easter Sunday" },
    categories: ["international", "religious"],
    isHolidayInIran: false,
  },
  {
    id: "gregorian-04-07-s274rg",
    type: "fixed",
    month: 4,
    day: 7,
    title: { fa: "روز جهانی بهداشت", en: "World Health Day" },
    categories: ["international", "united_nations", "world_health_organization"],
    isHolidayInIran: false,
  },
  {
    id: "gregorian-04-28-2n44s1",
    type: "fixed",
    month: 4,
    day: 28,
    title: { fa: "روز جهانی ایمنی و بهداشت در کار", en: "World Day for Safety and Health at Work" },
    categories: ["international", "united_nations", "international_labour_organization"],
    isHolidayInIran: false,
  },
  {
    id: "gregorian-05-05-25a6c2ee",
    type: "fixed",
    month: 5,
    day: 5,
    title: { fa: "روز جهانی ماما", en: "International Day of the Midwife" },
    categories: ["international"],
    isHolidayInIran: false,
  },
  {
    id: "gregorian-05-20-3baba613",
    type: "fixed",
    month: 5,
    day: 20,
    title: { fa: "روز جهانی زنبور عسل", en: "World Bee Day" },
    categories: ["international", "united_nations", "food_and_agriculture_organization"],
    isHolidayInIran: false,
  },
  {
    id: "gregorian-06-05-1qed7va",
    type: "fixed",
    month: 6,
    day: 5,
    title: { fa: "روز جهانی محیط زیست", en: "World Environment Day" },
    categories: ["international", "united_nations", "united_nations_environment_programme"],
    isHolidayInIran: false,
  },
  {
    id: "gregorian-06-08-ll5hz7",
    type: "fixed",
    month: 6,
    day: 8,
    title: { fa: "روز جهانی اقیانوس‌ها", en: "World Oceans Day" },
    categories: ["international", "united_nations", "unesco"],
    isHolidayInIran: false,
  },
  {
    id: "gregorian-12-07-cywzq1",
    type: "fixed",
    month: 12,
    day: 7,
    title: { fa: "روز جهانی هوانوردی غیرنظامی", en: "International Civil Aviation Day" },
    categories: ["international", "united_nations", "international_civil_aviation_organization"],
    isHolidayInIran: false,
  },
  {
    id: "gregorian-01-14-p3x7m",
    type: "fixed",
    month: 1,
    day: 14,
    title: { fa: "روز جهانی منطق", en: "World Logic Day" },
    categories: ["international", "unesco"],
    isHolidayInIran: false,
  },
];

const records = { jalali, hijri, gregorian };
const start = new Date(2026, 11, 19, 12);

describe("calendar occurrences", () => {
  it("uses the Iranian end of Ramadan for filtering, display and Eid", () => {
    const lastDay = new Date(2026, 2, 20, 23, 59);
    expect(monthDay(lastDay, "hijri")).toEqual([9, 30]);
    expect(formatHijriDate(lastDay, "fa", "date")).toBe("۳۰ رمضان ۱۴۴۷");
    expect(formatHijriDate(lastDay, "en", "month")).toBe("Ramadan");
    const eid = occurrenceFinder(lastDay, "hijri", hijri)(hijri[0]!)!;
    expect(eid.date).toEqual(new Date(2026, 2, 21, 12));
    expect(formatHijriDate(eid.date, "en", "date")).toBe("Shawwal 1, 1447");
  });

  it("keeps projected months continuous with the last published Iranian month", () => {
    const end = new Date(2027, 3, 7, 12);
    expect(dateToHijri(end)).toEqual({ hy: 1448, hm: 10, hd: 29, estimated: false });
    expect(dateToHijri(shiftDay(end, 1))).toEqual({ hy: 1448, hm: 11, hd: 1, estimated: true });
    expect(formatHijriDate(shiftDay(end, 1))).toContain("≈");
  });

  it("resolves every fixture event to its current or next occurrence", () => {
    const labels = new Set<string>();
    for (const cal of calendars) {
      const entries = records[cal];
      const find = occurrenceFinder(start, cal, entries);
      for (const raw of entries) {
        const result = find(raw)!;
        expect(result, raw.id).toBeDefined();
        expect(result.end >= start, raw.id).toBe(true);
        if (raw.type === "fixed")
          expect(monthDay(result.date, cal), raw.id).toEqual([raw.month, raw.day]);
        const info = metadata(raw, cal);
        expect(info.yaml).toContain("/data/" + cal + "/");
        for (const source of info.sources) labels.add(source);
      }
    }
    expect(labels).toEqual(new Set(sources));
  });

  it("keeps ongoing observances and rolls over finished ones", () => {
    const week = gregorian.find((e) => e.title.en === "World Space Week")!;
    const during = occurrenceFinder(new Date(2026, 9, 7, 12), "gregorian", gregorian);
    expect(during(week)).toEqual({
      date: new Date(2026, 9, 4, 12),
      end: new Date(2026, 9, 10, 12),
    });
    expect(occurrenceFinder(start, "gregorian", gregorian)(week)?.date).toEqual(
      new Date(2027, 9, 4, 12),
    );
    expect(metadata(week, "gregorian").yaml).toMatch(/multi-day\.yml$/);
  });

  it("finds Easter, fourth Thursday and a last weekday in the current month", () => {
    const next = occurrenceFinder(new Date(2026, 8, 22, 12), "gregorian", gregorian);
    const dateOf = (title: string) => next(gregorian.find((e) => e.title.en === title)!)?.date;
    expect(dateOf("World Maritime Day")).toEqual(new Date(2026, 8, 24, 12));
    expect(dateOf("Thanksgiving Day")).toEqual(new Date(2026, 10, 26, 12));
    expect(dateOf("Easter Sunday")).toEqual(new Date(2027, 2, 28, 12));
  });

  it("keeps Nowruz active through its 4-day span and advances after it ends", () => {
    const nowruz = jalali[0]!;
    const day1 = new Date(2024, 2, 20, 12);
    expect(occurrenceFinder(day1, "jalali", [nowruz])(nowruz)).toEqual({
      date: day1,
      end: new Date(2024, 2, 23, 12),
    });
    expect(occurrenceFinder(shiftDay(day1, 4), "jalali", [nowruz])(nowruz)?.date).toEqual(
      new Date(2025, 2, 21, 12),
    );
  });
});
