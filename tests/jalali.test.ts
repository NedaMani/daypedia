import { describe, expect, it } from "vitest";
import {
  buildMonthGrid,
  dateToJalali,
  isLeapJalaaliYear,
  jalaaliMonthLength,
  jalaliToDate,
  shiftJalaliMonth,
} from "../shared/utils/jalali";
import { formatHijriDate, formatPersianDate, toFaDigits } from "../shared/utils/format";

describe("jalali conversion (@internationalized/date)", () => {
  it("converts 2024-03-20 to 1403-01-01 (Nowruz)", () => {
    expect(dateToJalali(new Date(2024, 2, 20, 12))).toEqual({ jy: 1403, jm: 1, jd: 1 });
  });

  it("round-trips Jalali → Gregorian → Jalali", () => {
    const date = jalaliToDate({ jy: 1405, jm: 9, jd: 27 });
    expect(dateToJalali(date)).toEqual({ jy: 1405, jm: 9, jd: 27 });
  });

  it("knows leap years and Esfand length", () => {
    expect(isLeapJalaaliYear(1403)).toBe(true);
    expect(jalaaliMonthLength(1403, 12)).toBe(30);
    expect(jalaaliMonthLength(1404, 12)).toBe(29);
    expect(jalaaliMonthLength(1405, 6)).toBe(31);
    expect(jalaaliMonthLength(1405, 7)).toBe(30);
  });

  it("shifts months across year boundaries", () => {
    expect(shiftJalaliMonth(1405, 12, 1)).toEqual({ jy: 1406, jm: 1, jd: 1 });
    expect(shiftJalaliMonth(1405, 1, -1)).toEqual({ jy: 1404, jm: 12, jd: 1 });
  });
});

describe("month grid", () => {
  it("always has 42 cells with exactly one today", () => {
    const today = { jy: 1405, jm: 9, jd: 27 };
    const cells = buildMonthGrid(1405, 9, today);
    expect(cells).toHaveLength(42);
    expect(cells.filter((c) => c.isToday)).toHaveLength(1);
    expect(cells.find((c) => c.isToday)?.day).toBe(27);
  });

  it("marks Friday (last column) cells", () => {
    const cells = buildMonthGrid(1405, 9, { jy: 1405, jm: 9, jd: 1 });
    cells.forEach((cell, i) => {
      expect(cell.isFriday).toBe(i % 7 === 6);
    });
  });
});

describe("formatting", () => {
  it("formats Persian digits", () => {
    expect(toFaDigits("1405-09-27")).toBe("۱۴۰۵-۰۹-۲۷");
  });

  it("formats Persian and Hijri dates for a known day", () => {
    const d = new Date(2026, 11, 18, 12); // 27 Azar 1405
    expect(formatPersianDate(d)).toContain("۱۴۰۵");
    expect(formatHijriDate(d)).toContain("۱۴۴۸");
  });
});
