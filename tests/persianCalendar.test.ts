import { describe, expect, it } from "vitest";
import { dateToJalali, jalaliMonthLength } from "../shared/utils/jalali.ts";
import {
  hijriIranianFromJalali,
  jalaliCalendarGrid42,
  jalaliMonthCells,
  officialHolidayGregorianKeys,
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
