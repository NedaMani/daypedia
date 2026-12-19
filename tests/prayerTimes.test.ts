import { describe, expect, it } from 'vitest'
import { mapPrayerTimings, religiousMidnight } from '../shared/utils/prayerTimes.ts'

const SAMPLE = {
  Fajr: '05:39',
  Sunrise: '07:09',
  Dhuhr: '12:01',
  Sunset: '16:54',
  Maghrib: '17:14',
}

describe('religiousMidnight', () => {
  it('is the midpoint between sunset and next-day Fajr', () => {
    // 16:54 -> 05:39 (+24h): midpoint 23:16 (matches time.ir for Tehran).
    expect(religiousMidnight('16:54', '05:39')).toBe('23:16')
    expect(religiousMidnight('18:00', '06:00')).toBe('00:00')
  })
})

describe('mapPrayerTimings', () => {
  it('maps Aladhan timings to the six rows with religious midnight', () => {
    const rows = mapPrayerTimings(SAMPLE, '05:40')
    expect(rows.map((r) => [r.key, r.time])).toEqual([
      ['fajr', '05:39'],
      ['sunrise', '07:09'],
      ['dhuhr', '12:01'],
      ['sunset', '16:54'],
      ['maghrib', '17:14'],
      ['midnight', '23:17'],
    ])
  })

  it('keeps missing values null instead of inventing times', () => {
    const rows = mapPrayerTimings({ Fajr: '05:39' })
    expect(rows.find((r) => r.key === 'fajr')?.time).toBe('05:39')
    expect(rows.find((r) => r.key === 'sunrise')?.time).toBeNull()
    expect(rows.find((r) => r.key === 'midnight')?.time).toBeNull()
  })

  it('strips timezone suffixes and rejects invalid times', () => {
    const rows = mapPrayerTimings({ Fajr: '05:39 (+0330)', Sunrise: '99:99' })
    expect(rows.find((r) => r.key === 'fajr')?.time).toBe('05:39')
    expect(rows.find((r) => r.key === 'sunrise')?.time).toBeNull()
  })
})
