import type { ComputedRef, Ref } from 'vue'
import type { JalaliDate } from '#shared/types/date'
import {
  IRAN_HOLIDAYS_BASE_URL,
  occasionsOn,
  parseIranHolidays,
  type OccasionItem,
} from '#shared/utils/occasions'

export type OccasionsStatus = 'idle' | 'loading' | 'ready' | 'error'

/** Per-Jalali-year cache shared across components (one fetch per year). */
const cache = new Map<number, OccasionItem[]>()
const pending = new Map<number, Promise<OccasionItem[]>>()

async function loadYear(jalaliYear: number): Promise<OccasionItem[]> {
  const cached = cache.get(jalaliYear)
  if (cached) return cached
  const inflight = pending.get(jalaliYear)
  if (inflight) return inflight
  const request = (async () => {
    const res = await fetch(`${IRAN_HOLIDAYS_BASE_URL}/${jalaliYear}.json`)
    if (!res.ok) throw new Error(`Iran holidays ${jalaliYear}: HTTP ${res.status}`)
    const items = parseIranHolidays((await res.json()) as unknown)
    cache.set(jalaliYear, items)
    pending.delete(jalaliYear)
    return items
  })().catch((error: unknown) => {
    pending.delete(jalaliYear)
    throw error
  })
  pending.set(jalaliYear, request)
  return request
}

/**
 * Real Iranian occasions (official holidays) for a Jalali date, fetched
 * client-side from the free IranHollidaysJSON dataset on GitHub.
 * `date` is typically Tehran-today or the calendar's selected day.
 * On any network/shape failure the status becomes `error` and the list
 * stays empty — occasions are never fabricated.
 */
export function useOccasionsFor(date: Ref<JalaliDate | null>): {
  occasions: ComputedRef<OccasionItem[]>
  status: Ref<OccasionsStatus>
} {
  const status = shallowRef<OccasionsStatus>('idle')
  const version = shallowRef(0)

  watch(
    date,
    async (value) => {
      if (!value || import.meta.server) return
      status.value = 'loading'
      try {
        await loadYear(value.jy)
        version.value++
        status.value = 'ready'
      } catch {
        status.value = 'error'
      }
    },
    { immediate: true },
  )

  const occasions = computed<OccasionItem[]>(() => {
    void version.value
    const value = date.value
    if (!value) return []
    const yearItems = cache.get(value.jy)
    return yearItems ? occasionsOn(yearItems, value) : []
  })

  return { occasions, status }
}
