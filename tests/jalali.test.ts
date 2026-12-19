import { describe, expect, it } from 'vitest'
import {
  buildMonthGrid,
  dateToJalali,
  isLeapJalaliYear,
  jalaliMonthLength,
  jalaliToDate,
  shiftJalaliMonth,
} from '../shared/utils/jalali.ts'
import {
  formatHijriDate,
  formatHijriNumeric,
  formatPersianDate,
  formatPersianTime,
  toFaDigits,
  zodiacSign,
} from '../shared/utils/format.ts'

describe('jalali conversion (@internationalized/date PersianCalendar)', () => {
  it('converts 2024-03-20 to 1403-01-01 (Nowruz)', () => {
    expect(dateToJalali(new Date(2024, 2, 20, 12))).toEqual({ jy: 1403, jm: 1, jd: 1 })
  })

  it('converts 2026-12-18 to 1405-09-27 and round-trips back', () => {
    expect(dateToJalali(new Date(2026, 11, 18, 12))).toEqual({ jy: 1405, jm: 9, jd: 27 })
    const date = jalaliToDate({ jy: 1405, jm: 9, jd: 27 })
    expect(dateToJalali(date)).toEqual({ jy: 1405, jm: 9, jd: 27 })
    expect([date.getFullYear(), date.getMonth() + 1, date.getDate()]).toEqual([2026, 12, 18])
  })

  it('always uses Asia/Tehran, whatever the machine timezone is', () => {
    // 2026-12-19T20:29Z is 23:59 on 28 Azar in Tehran; 21:30Z crosses midnight.
    expect(dateToJalali(new Date('2026-12-19T20:29:00Z'))).toEqual({ jy: 1405, jm: 9, jd: 28 })
    expect(dateToJalali(new Date('2026-12-19T21:30:00Z'))).toEqual({ jy: 1405, jm: 9, jd: 29 })
    // Round-trip: Tehran noon of 28 Azar formats back to the same Jalali date.
    expect(dateToJalali(jalaliToDate({ jy: 1405, jm: 9, jd: 28 }))).toEqual({
      jy: 1405,
      jm: 9,
      jd: 28,
    })
  })

  it('knows leap years and Esfand length', () => {
    expect(isLeapJalaliYear(1403)).toBe(true)
    expect(jalaliMonthLength(1403, 12)).toBe(30)
    expect(jalaliMonthLength(1404, 12)).toBe(29)
    expect(jalaliMonthLength(1405, 6)).toBe(31)
    expect(jalaliMonthLength(1405, 7)).toBe(30)
  })

  it('shifts months across year boundaries', () => {
    expect(shiftJalaliMonth(1405, 12, 1)).toEqual({ jy: 1406, jm: 1, jd: 1 })
    expect(shiftJalaliMonth(1405, 1, -1)).toEqual({ jy: 1404, jm: 12, jd: 1 })
  })
})

describe('month grid', () => {
  it('always has 42 cells with exactly one today', () => {
    const today = { jy: 1405, jm: 9, jd: 27 }
    const cells = buildMonthGrid(1405, 9, today)
    expect(cells).toHaveLength(42)
    expect(cells.filter((c) => c.isToday)).toHaveLength(1)
    expect(cells.find((c) => c.isToday)?.day).toBe(27)
  })

  it('starts Azar 1405 on a Sunday (one leading blank, day 1 second)', () => {
    const cells = buildMonthGrid(1405, 9, { jy: 1405, jm: 9, jd: 1 })
    expect(cells[0]?.day).toBeNull()
    expect(cells[1]?.day).toBe(1)
  })

  it('marks Friday (last column) cells', () => {
    const cells = buildMonthGrid(1405, 9, { jy: 1405, jm: 9, jd: 1 })
    cells.forEach((cell, i) => {
      expect(cell.isFriday).toBe(i % 7 === 6)
    })
  })

  it('carries the matching Gregorian day number', () => {
    const cells = buildMonthGrid(1403, 1, { jy: 1403, jm: 1, jd: 1 })
    const first = cells.find((c) => c.day === 1)
    expect(first?.gregorianDay).toBe(20)
  })
})

describe('formatting', () => {
  it('formats Persian digits', () => {
    expect(toFaDigits('1405-09-27')).toBe('۱۴۰۵-۰۹-۲۷')
  })

  it('formats the Persian date for a known day', () => {
    const d = new Date(2026, 11, 18, 12) // 27 Azar 1405
    expect(formatPersianDate(d)).toContain('۱۴۰۵')
    expect(formatPersianDate(d)).toContain('آذر')
  })

  it('formats time in Asia/Tehran regardless of machine timezone', () => {
    // 00:00 UTC is 03:30 in Tehran.
    expect(formatPersianTime(new Date('2026-12-19T00:00:00Z'))).toContain('۰۳:۳۰')
  })

  it('formats the numeric hijri date and zodiac sign', () => {
    const d = new Date(2026, 11, 19, 12) // 28 Azar 1405, 9 Rajab 1448
    expect(formatHijriNumeric(d)).toBe('۱۴۴۸/۰۷/۰۹')
    expect(zodiacSign(d)).toBe('قوس')
    expect(zodiacSign(new Date(2026, 2, 21, 12))).toBe('حمل')
    expect(zodiacSign(new Date(2026, 0, 10, 12))).toBe('جدی')
    expect(zodiacSign(new Date(2026, 1, 25, 12))).toBe('حوت')
  })
})

describe('iranian hijri (iran-estehlal)', () => {
  it('converts 2026-12-18 to 8 Rajab 1448 (Iranian reckoning)', () => {
    expect(formatHijriDate(new Date(2026, 11, 18, 12))).toBe('۸ رجب ۱۴۴۸ ه‍.ق.')
  })

  it('covers the last dataset day 2027-04-07 (29 Shawwal 1448)', () => {
    expect(formatHijriDate(new Date(2027, 3, 7, 12))).toBe('۲۹ شوال ۱۴۴۸ ه‍.ق.')
  })

  it('returns an empty string the day after the dataset ends (2027-04-08)', () => {
    expect(formatHijriDate(new Date(2027, 3, 8, 12))).toBe('')
  })

  it('returns an empty string outside the 1340–1448 AH dataset instead of inventing dates', () => {
    // 1900 is before 1340 AH; 2099 is after 1448 AH.
    expect(formatHijriDate(new Date(1900, 0, 1, 12))).toBe('')
    expect(formatHijriDate(new Date(2099, 0, 1, 12))).toBe('')
  })
})
