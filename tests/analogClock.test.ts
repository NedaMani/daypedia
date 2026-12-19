import { describe, expect, it } from 'vitest'
import { handAngles } from '../shared/utils/analogClock.ts'

describe('handAngles', () => {
  it('points all hands up at 12:00:00', () => {
    expect(handAngles(new Date(2026, 11, 19, 12, 0, 0, 0))).toEqual({
      hour: 0,
      minute: 0,
      second: 0,
    })
  })

  it('points hour at 3 and minute/second at 12 on 03:00:00', () => {
    const angles = handAngles(new Date(2026, 11, 19, 3, 0, 0, 0))
    expect(angles.hour).toBeCloseTo(90)
    expect(angles.minute).toBeCloseTo(0)
    expect(angles.second).toBeCloseTo(0)
  })

  it('sweeps smoothly with minutes and milliseconds', () => {
    // 06:30:30.500 -> hour halfway between 6 and 7, minute at 30.5 min.
    const angles = handAngles(new Date(2026, 11, 19, 6, 30, 30, 500))
    expect(angles.hour).toBeCloseTo(195.254, 2)
    expect(angles.minute).toBeCloseTo(183.05, 2)
    expect(angles.second).toBeCloseTo(183, 2)
  })
})
