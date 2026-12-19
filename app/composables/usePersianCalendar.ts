import type { DateValue } from '@internationalized/date'
import type { ComputedRef, Ref, WritableComputedRef } from 'vue'
import type { JalaliDate } from '#shared/types/date'
import { toFaDigits } from '#shared/utils/format'
import {
  JALALI_MONTHS,
  calendarDateToJalali,
  dateToJalali,
  jalaliMonthLength,
  jalaliToCalendarDate,
  jalaliToDate,
  shiftJalaliMonth,
} from '#shared/utils/jalali'

function addDays(date: JalaliDate, delta: number): JalaliDate {
  const d = jalaliToDate(date)
  d.setDate(d.getDate() + delta)
  return dateToJalali(d)
}

/**
 * State for the Persian month calendar, adapted to the shadcn-vue Calendar
 * (Reka UI) model: the calendar works with Persian `CalendarDate` values
 * (`@internationalized/date`), while the rest of Daypedia speaks plain
 * `JalaliDate`. This composable is the single adapter between the two.
 *
 * `today`/`viewed` start as `null` (SSR-safe: no hydration mismatch near
 * midnight) and are seeded on the client from `useNow`.
 */
export interface PersianCalendarState {
  viewed: Ref<JalaliDate | null>
  selected: Ref<JalaliDate | null>
  today: ComputedRef<JalaliDate | null>
  todayValue: ComputedRef<DateValue | null>
  placeholderValue: WritableComputedRef<DateValue | null, DateValue | null>
  selectedValue: WritableComputedRef<DateValue | null, DateValue | null>
  title: ComputedRef<string>
  isCurrentMonth: ComputedRef<boolean>
  selectedDate: ComputedRef<Date | null>
  shift: (delta: number) => void
  goToday: () => void
  jumpTo: (jy: number, jm: number) => void
  select: (date: JalaliDate) => void
  moveSelection: (deltaDays: number) => void
  moveMonth: (delta: number) => void
}

export function usePersianCalendar(): PersianCalendarState {
  const now = useNow()

  /** Month currently on screen (placeholder of the shadcn Calendar). */
  const viewed = ref<JalaliDate | null>(null)
  /** User-selected day; defaults to today once known. */
  const selected = ref<JalaliDate | null>(null)

  watch(
    now,
    (value) => {
      if (!value) return
      viewed.value ??= dateToJalali(value)
      selected.value ??= dateToJalali(value)
    },
    { immediate: true },
  )

  const today = computed<JalaliDate | null>(() => (now.value ? dateToJalali(now.value) : null))

  /** Persian `CalendarDate` for today, for the calendar's today state. */
  const todayValue = computed<DateValue | null>(() =>
    today.value ? jalaliToCalendarDate(today.value) : null,
  )

  /** v-model bridge for the shadcn Calendar `placeholder` (viewed month). */
  const placeholderValue = computed<DateValue | null>({
    get: () => (viewed.value ? jalaliToCalendarDate({ ...viewed.value, jd: 1 }) : null),
    set: (value) => {
      if (value) viewed.value = { ...calendarDateToJalali(value), jd: 1 }
    },
  })

  /** v-model bridge for the shadcn Calendar selected value. */
  const selectedValue = computed<DateValue | null>({
    get: () => (selected.value ? jalaliToCalendarDate(selected.value) : null),
    set: (value) => {
      if (value) select(calendarDateToJalali(value))
    },
  })

  const title = computed(() =>
    viewed.value
      ? `${JALALI_MONTHS[viewed.value.jm - 1] ?? ''} ${toFaDigits(viewed.value.jy)}`
      : 'تقویم شمسی',
  )

  const isCurrentMonth = computed(() =>
    Boolean(
      viewed.value &&
      today.value &&
      viewed.value.jy === today.value.jy &&
      viewed.value.jm === today.value.jm,
    ),
  )

  /** Shift the viewed month (prev/next buttons); selection follows into view. */
  function shift(delta: number) {
    if (!viewed.value) return
    viewed.value = shiftJalaliMonth(viewed.value.jy, viewed.value.jm, delta)
    if (
      selected.value &&
      (selected.value.jy !== viewed.value.jy || selected.value.jm !== viewed.value.jm)
    )
      selected.value = { ...viewed.value }
  }

  function goToday() {
    if (!today.value) return
    viewed.value = { ...today.value }
    selected.value = { ...today.value }
  }

  function jumpTo(jy: number, jm: number) {
    viewed.value = { jy, jm, jd: 1 }
    if (selected.value && (selected.value.jy !== jy || selected.value.jm !== jm))
      selected.value = { jy, jm, jd: 1 }
  }

  function select(date: JalaliDate) {
    selected.value = { ...date }
    if (viewed.value && (date.jy !== viewed.value.jy || date.jm !== viewed.value.jm))
      viewed.value = { jy: date.jy, jm: date.jm, jd: 1 }
  }

  /** Move the selection by days (keyboard navigation); follows into adjacent months. */
  function moveSelection(deltaDays: number) {
    if (!selected.value) return
    select(addDays(selected.value, deltaDays))
  }

  /** Move the selection by whole months (PageUp/PageDown), clamping the day. */
  function moveMonth(delta: number) {
    if (!selected.value) return
    const target = shiftJalaliMonth(selected.value.jy, selected.value.jm, delta)
    select({ ...target, jd: Math.min(selected.value.jd, jalaliMonthLength(target.jy, target.jm)) })
  }

  const selectedDate = computed<Date | null>(() =>
    selected.value ? jalaliToDate(selected.value) : null,
  )

  return {
    viewed,
    selected,
    today,
    todayValue,
    placeholderValue,
    selectedValue,
    title,
    isCurrentMonth,
    selectedDate,
    shift,
    goToday,
    jumpTo,
    select,
    moveSelection,
    moveMonth,
  }
}
