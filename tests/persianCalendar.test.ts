import { describe, expect, it } from "vitest";
import {
  dateToJalali,
  hijriIranianFromJalali,
  jalaliMonthCells,
  jalaliMonthLength,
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

  it("formats the Iranian (estehlal) Hijri date", () => {
    // 1 Farvardin 1405 = 21 Mar 2026 = 1 Shawwal 1447 (estehlal).
    expect(hijriIranianFromJalali({ jy: 1405, jm: 1, jd: 1 })).toBe("۱ شوال ۱۴۴۷ ه‍.ق.");
  });
});
