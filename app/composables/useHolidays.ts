import { calendars, type Holiday, type Observance } from '#shared/types/holiday'
import { occurrenceFinder, shiftDay } from '#shared/utils/occurrences'
import jalali from '~/data/jalali.json'
import hijri from '~/data/hijri.json'
import gregorian from '~/data/gregorian.json'

const data = { jalali, hijri, gregorian }

export function useHolidays() {
  const now = useNow(10000)
  const today = computed<Date | null>((previous) => {
    if (!now.value) return null
    const date = shiftDay(now.value, 0)
    return date.getTime() === previous?.getTime() ? previous : date
  })
  const events = computed<Observance[]>(() => {
    const start = today.value
    if (!start) return []
    const result: Observance[] = []
    for (const calendar of calendars) {
      const entries = data[calendar] as Holiday[]
      const find = occurrenceFinder(start, calendar, entries)
      for (const raw of entries) {
        const dates = find(raw)
        if (dates) result.push({ raw, calendar, ...dates, ...metadata(raw, calendar) })
      }
    }
    return result.sort((a, b) => a.date.getTime() - b.date.getTime())
  })

  const selected = shallowRef<Observance>()
  let lastSurprise: string | undefined
  function surprise() {
    const pool = events.value.filter(e => e.raw.id !== lastSurprise)
    selected.value = pool[Math.floor(Math.random() * pool.length)]
    lastSurprise = selected.value?.raw.id
  }
  return { today, events, selected, surprise }
}
