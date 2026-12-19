import type { ComputedRef, Ref } from 'vue'
import { dateToJalali } from '#shared/utils/jalali'
import { isSeason, seasonForJalaliMonth, type Season } from '#shared/utils/season'

export interface SeasonState {
  /** Current season, or `null` until the client clock is known (SSR-safe). */
  season: ComputedRef<Season | null>
  /** Current Jalali month (1–12), or `null` before mount / on the server. */
  jalaliMonth: ComputedRef<number | null>
  /** The reactive "now" source the season derives from. */
  now: Ref<Date | null>
}

/**
 * Centralized seasonal state for the decorative header.
 *
 * Derived from the actual current Jalali date via `useNow` + `dateToJalali`
 * (`@internationalized/date`) — never from the calendar's viewed/selected
 * month, never hardcoded, no external API. Because it derives from the
 * ticking `now`, it rolls over automatically when the Jalali month changes.
 *
 * Development-only preview: on the dev server (`import.meta.dev`) the URL
 * query `?season=spring|summer|autumn|winter` overrides the derived season
 * so all four scenes can be inspected. In production builds the override is
 * compiled out and the real current season is always used.
 */
export function useSeason(): SeasonState {
  const now = useNow()
  const route = useRoute()

  const previewSeason = computed<Season | null>(() => {
    if (!import.meta.dev) return null
    const value = route.query.season
    const raw = Array.isArray(value) ? value[0] : value
    return isSeason(raw) ? raw : null
  })

  const jalaliMonth = computed<number | null>(() => (now.value ? dateToJalali(now.value).jm : null))

  const season = computed<Season | null>(() => {
    if (previewSeason.value) return previewSeason.value
    return jalaliMonth.value === null ? null : seasonForJalaliMonth(jalaliMonth.value)
  })

  return { season, jalaliMonth, now }
}
