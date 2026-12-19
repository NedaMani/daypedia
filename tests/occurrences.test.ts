import { describe, expect, it } from 'vitest'
import { calendars, sources, type Holiday } from '../shared/types/holiday'
import { occurrenceFinder, monthDay, shiftDay } from '../shared/utils/occurrences'
import { metadata } from '../app/utils/holidaySources'
import jalali from '../app/data/jalali.json'
import hijri from '../app/data/hijri.json'
import gregorian from '../app/data/gregorian.json'

const records = { jalali, hijri, gregorian }
const start = new Date(2026, 11, 19, 12)

describe('calendar occurrences', () => {
  it('resolves every bundled event to its current or next occurrence', () => {
    const labels = new Set<string>()
    for (const cal of calendars) {
      const entries = records[cal] as Holiday[]
      const find = occurrenceFinder(start, cal, entries)
      for (const raw of entries) {
        const result = find(raw)!
        expect(result, raw.id).toBeDefined()
        expect(result.end >= start, raw.id).toBe(true)
        if (raw.type === 'fixed') expect(monthDay(result.date, cal), raw.id).toEqual([raw.month, raw.day])
        const info = metadata(raw, cal)
        expect(info.yaml).toContain('/data/' + cal + '/')
        for (const source of info.sources) labels.add(source)
      }
    }
    expect(labels).toEqual(new Set(sources))
  })

  it('keeps ongoing observances and rolls over finished ones', () => {
    const entries = gregorian as Holiday[]
    const week = entries.find(e => e.title.en === 'World Space Week')!
    const during = occurrenceFinder(new Date(2026, 9, 7, 12), 'gregorian', entries)
    expect(during(week)).toEqual({ date: new Date(2026, 9, 4, 12), end: new Date(2026, 9, 10, 12) })
    expect(occurrenceFinder(start, 'gregorian', entries)(week)?.date).toEqual(new Date(2027, 9, 4, 12))
    expect(metadata(week, 'gregorian').yaml).toMatch(/multi-day\.yml$/)
  })

  it('finds Easter, fourth Thursday and a last weekday in the current month', () => {
    const entries = gregorian as Holiday[]
    const next = occurrenceFinder(new Date(2026, 8, 22, 12), 'gregorian', entries)
    const dateOf = (title: string) => next(entries.find(e => e.title.en === title)!)?.date
    expect(dateOf('World Maritime Day')).toEqual(new Date(2026, 8, 24, 12))
    expect(dateOf('Thanksgiving Day')).toEqual(new Date(2026, 10, 26, 12))
    expect(dateOf('Easter Sunday')).toEqual(new Date(2027, 2, 28, 12))
  })

  it('matches Nowruz on the day itself and advances from tomorrow', () => {
    const nowruz = jalali[0] as Holiday
    const today = new Date(2024, 2, 20, 12)
    expect(occurrenceFinder(today, 'jalali', [nowruz])(nowruz)?.date).toEqual(today)
    expect(occurrenceFinder(shiftDay(today, 1), 'jalali', [nowruz])(nowruz)?.date).toEqual(new Date(2025, 2, 21, 12))
  })
})
