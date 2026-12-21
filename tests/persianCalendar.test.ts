import { describe, expect, it } from "vitest";
import { dateToJalali, jalaliMonthLength } from "../shared/utils/jalali.ts";
import {
  hijriFieldsFromGregorian,
  hijriIranianFromJalali,
  hijriMonthInfo,
  jalaliCalendarGrid42,
  jalaliMonthCells,
  monthGrid42,
  officialHolidayGregorianKeys,
  todayInCalendar,
} from "../shared/utils/persianCalendar.ts";

describe("persianCalendar (@internationalized/date + Asia/Tehran)", () => {
  it("converts instants by Tehran wall time", () => {
    // 2026-03-21T20:30Z = 2026-03-22 00:00 in Tehran = 2 Farvardin 1405.
    expect(dateToJalali(new Date("2026-03-21T20:30:00Z"))).toEqual({ jy: 1405, jm: 1, jd: 2 });
    expect(dateToJalali(new Date("2026-03-21T12:00:00Z"))).toEqual({ jy: 1405, jm: 1, jd: 1 });
  });

  it("builds Saturday-first month cells with Gregorian day numbers", () => {
    const cells = jalaliMonthCells(1405, 1);
    expect(cells).toHaveLength(31);
    expect(cells[0]).toEqual({
      jalali: { jy: 1405, jm: 1, jd: 1 },
      gregorianDay: 21,
      weekday: 0,
    });
    expect(jalaliMonthLength(1405, 12)).toBe(29);
  });

  it("builds a 42-cell grid with dimmed spill days", () => {
    const grid = jalaliCalendarGrid42(1405, 9);
    expect(grid).toHaveLength(42);
    expect(grid.filter((c) => c.inMonth)).toHaveLength(jalaliMonthLength(1405, 9));
    // 1 Azar 1405 is a Sunday: exactly one leading spill day (30 Aban).
    expect(grid[0]?.inMonth).toBe(false);
    expect(grid[0]?.jalali).toEqual({ jy: 1405, jm: 8, jd: 30 });
    expect(grid[1]?.jalali).toEqual({ jy: 1405, jm: 9, jd: 1 });
  });

  it("formats the Iranian (estehlal) Hijri date", () => {
    // 1 Farvardin 1405 = 21 Mar 2026 = 1 Shawwal 1447 (estehlal).
    expect(hijriIranianFromJalali({ jy: 1405, jm: 1, jd: 1 })).toBe("۱ شوال ۱۴۴۷ ه‍.ق.");
  });

  it("keeps Hijri dates past the estehlal dataset via Umm al-Qura fallback", () => {
    // Inside the dataset the estehlal conversion is used as-is.
    expect(hijriFieldsFromGregorian(2026, 12, 21)).toEqual({ y: 1448, m: 7, d: 11 });
    // Past the dataset (1448 AH) fields must not vanish.
    expect(hijriFieldsFromGregorian(2027, 6, 1)).toEqual({ y: 1448, m: 12, d: 26 });
    expect(hijriFieldsFromGregorian(2028, 1, 1)).toEqual({ y: 1449, m: 8, d: 4 });
    expect(hijriFieldsFromGregorian(2040, 1, 1)).toEqual({ y: 1461, m: 12, d: 16 });
    expect(todayInCalendar("hijri", new Date("2028-01-01T12:00:00Z"))).toEqual({
      y: 1449,
      m: 8,
      d: 4,
    });
    // Month info and the Hijri grid stay available past the dataset too.
    expect(hijriMonthInfo(1449, 1)).toEqual({
      start: { gy: 2027, gm: 6, gd: 6 },
      length: 29,
    });
    const grid = monthGrid42("hijri", 1449, 1);
    expect(grid).toHaveLength(42);
    expect(grid.filter((c) => c.inMonth)).toHaveLength(29);
    // Far-future Jalali dates still format, marked as Umm al-Qura estimates.
    expect(hijriIranianFromJalali({ jy: 1408, jm: 1, jd: 1 })).toContain("۱۴۵۰");
    expect(hijriIranianFromJalali({ jy: 1408, jm: 1, jd: 1 })).toContain("≈");
  });
});

describe("officialHolidayGregorianKeys (persian-holidays)", () => {
  it("includes Nowruz and Eid al-Fitr of Jalali 1405 as Gregorian days", () => {
    const keys = officialHolidayGregorianKeys(1405);
    expect(keys.has("2026-3-21")).toBe(true); // 1 Farvardin 1405, Nowruz
    expect(keys.has("2027-3-10")).toBe(true); // 1 Shawwal 1448, Eid al-Fitr
    expect(keys.has("2026-12-21")).toBe(false); // Yalda is not an official holiday
    expect(keys.size).toBeGreaterThan(10);
  });
});
