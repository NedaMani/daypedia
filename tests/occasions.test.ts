import { describe, expect, it } from 'vitest'
import { occasionsOn, parseIranHolidays } from '../shared/utils/occasions.ts'

const SAMPLE_PAYLOAD = {
  data: [
    {
      date: '1405/01/01',
      shamsiDate: '1405/01/01',
      isHoliday: true,
      holidayDesription: 'جشن نوروز/جشن سال نو',
    },
    {
      date: '1405/01/02',
      shamsiDate: '1405/01/02',
      isHoliday: true,
      holidayDesription: 'عیدنوروز',
    },
    { date: '1405/01/03', shamsiDate: '1405/01/03', isHoliday: false, holidayDesription: null },
    { date: '1405/09/30', shamsiDate: '1405/09/30', isHoliday: true, holidayDesription: 'شب یلدا' },
    { date: 'bad', shamsiDate: '1405/13/40', isHoliday: true, holidayDesription: 'نامعتبر' },
    { date: '1405/03/07', shamsiDate: '1405/03/07', isHoliday: true, holidayDesription: null },
  ],
  totalCount: 365,
}

describe('parseIranHolidays', () => {
  it('keeps only valid official holidays with descriptions', () => {
    const items = parseIranHolidays(SAMPLE_PAYLOAD)
    expect(items.map((i) => i.title)).toEqual(['جشن نوروز/جشن سال نو', 'عیدنوروز', 'شب یلدا'])
    expect(items[0]?.jalali).toEqual({ jy: 1405, jm: 1, jd: 1 })
    expect(items[0]?.slug).toBe('1405-01-01')
  })

  it('rejects payloads without a data array', () => {
    expect(() => parseIranHolidays({})).toThrow(/data array/)
    expect(() => parseIranHolidays(null)).toThrow(/not an object/)
    expect(() => parseIranHolidays('nope')).toThrow(/not an object/)
  })
})

describe('occasionsOn', () => {
  it('finds occasions by exact Jalali date', () => {
    const items = parseIranHolidays(SAMPLE_PAYLOAD)
    expect(occasionsOn(items, { jy: 1405, jm: 9, jd: 30 }).map((i) => i.title)).toEqual(['شب یلدا'])
    expect(occasionsOn(items, { jy: 1405, jm: 9, jd: 29 })).toEqual([])
    expect(occasionsOn(items, { jy: 1404, jm: 1, jd: 1 })).toEqual([])
  })
})
