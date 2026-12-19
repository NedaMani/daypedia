/** Hand angles (degrees clockwise from 12) for an analog clock face. */
export interface HandAngles {
  hour: number
  minute: number
  second: number
}

/**
 * Smooth hand angles for a JS Date, including millisecond sweep so the
 * second hand moves continuously instead of jumping once per second.
 * Pure function (no Vue/Nuxt), unit-testable.
 */
export function handAngles(date: Date): HandAngles {
  const ms = date.getMilliseconds()
  const seconds = date.getSeconds() + ms / 1000
  const minutes = date.getMinutes() + seconds / 60
  const hours = (date.getHours() % 12) + minutes / 60
  return {
    hour: hours * 30,
    minute: minutes * 6,
    second: seconds * 6,
  }
}
