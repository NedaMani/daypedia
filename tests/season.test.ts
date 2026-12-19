import { describe, expect, it } from 'vitest'
import { seasonForDate, seasonForJalaliMonth, isSeason } from '../shared/utils/season.ts'
import { jalaliToDate } from '../shared/utils/jalali.ts'

describe('seasonForJalaliMonth', () => {
  it('maps months 1–3 to spring (Farvardin–Khordad)', () => {
    expect([1, 2, 3].map(seasonForJalaliMonth)).toEqual(['spring', 'spring', 'spring'])
  })

  it('maps months 4–6 to summer (Tir–Shahrivar)', () => {
    expect([4, 5, 6].map(seasonForJalaliMonth)).toEqual(['summer', 'summer', 'summer'])
  })

  it('maps months 7–9 to autumn (Mehr–Azar)', () => {
    expect([7, 8, 9].map(seasonForJalaliMonth)).toEqual(['autumn', 'autumn', 'autumn'])
  })

  it('maps months 10–12 to winter (Dey–Esfand)', () => {
    expect([10, 11, 12].map(seasonForJalaliMonth)).toEqual(['winter', 'winter', 'winter'])
  })

  it('rejects months outside 1–12', () => {
    expect(() => seasonForJalaliMonth(0)).toThrow(RangeError)
    expect(() => seasonForJalaliMonth(13)).toThrow(RangeError)
    expect(() => seasonForJalaliMonth(2.5)).toThrow(RangeError)
  })
})

describe('seasonForDate (via @internationalized/date PersianCalendar)', () => {
  it('derives the season from the actual Jalali date of a JS Date', () => {
    // Mid-month of every Jalali month of 1405.
    const expected = [
      'spring',
      'spring',
      'spring',
      'summer',
      'summer',
      'summer',
      'autumn',
      'autumn',
      'autumn',
      'winter',
      'winter',
      'winter',
    ] as const
    for (let jm = 1; jm <= 12; jm++) {
      const date = jalaliToDate({ jy: 1405, jm, jd: 15 })
      expect(seasonForDate(date)).toBe(expected[jm - 1])
    }
  })

  it('uses the known anchor: 27 Azar 1405 is autumn', () => {
    expect(seasonForDate(new Date(2026, 11, 18, 12))).toBe('autumn') // 1405-09-27
    expect(seasonForDate(new Date(2024, 2, 20, 12))).toBe('spring') // 1403-01-01 Nowruz
  })
})

describe('isSeason', () => {
  it('accepts only the four season names', () => {
    expect(isSeason('spring')).toBe(true)
    expect(isSeason('summer')).toBe(true)
    expect(isSeason('autumn')).toBe(true)
    expect(isSeason('winter')).toBe(true)
    expect(isSeason('fall')).toBe(false)
    expect(isSeason('')).toBe(false)
    expect(isSeason(undefined)).toBe(false)
    expect(isSeason(1)).toBe(false)
  })
})
