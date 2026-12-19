<script setup lang="ts">
import type { DateValue } from '@internationalized/date'
import { toFaDigits } from '#shared/utils/format'
import { getLocalTimeZone } from '@internationalized/date'
import { gregorianDayOf } from '#shared/utils/jalali'
import { CalendarRoot } from 'reka-ui'
import {
  CalendarCell,
  CalendarCellTrigger,
  CalendarGrid,
  CalendarGridBody,
  CalendarGridHead,
  CalendarGridRow,
  CalendarHeadCell,
} from '@/components/ui/calendar/index.ts'

const props = defineProps<{
  /** Selected Persian date (shadcn Calendar v-model). */
  modelValue: DateValue | null
  /** Viewed month anchor (shadcn Calendar placeholder). */
  placeholder: DateValue | null
  todayValue: DateValue | null
  calendarLabel: string
}>()

const emit = defineEmits<{
  'update:modelValue': [value: DateValue | null]
  'update:placeholder': [value: DateValue | null]
}>()

const selectedProxy = computed<DateValue | undefined>({
  get: () => props.modelValue ?? undefined,
  set: (value) => emit('update:modelValue', value ?? null),
})

const placeholderProxy = computed<DateValue | undefined>({
  get: () => props.placeholder ?? undefined,
  set: (value) => emit('update:placeholder', value ?? null),
})

function sameDay(a: DateValue | null | undefined, b: DateValue | null | undefined): boolean {
  return Boolean(a && b && a.year === b.year && a.month === b.month && a.day === b.day)
}

function isOutside(date: DateValue, month: DateValue): boolean {
  return date.year !== month.year || date.month !== month.month
}

/** Friday is the last column of the Saturday-first Persian week. */
function isFriday(date: DateValue): boolean {
  return date.toDate(getLocalTimeZone()).getDay() === 5
}
</script>

<template>
  <!--
    Genuine shadcn-vue Calendar foundation: Reka `CalendarRoot` (via the
    registry Calendar primitives) driven by Persian CalendarDate values.
    The header slot is rendered inside the root so the registry
    Prev/Next buttons and our month/year jump share one placeholder.
  -->
  <CalendarRoot
    v-slot="{ grid, weekDays }"
    v-model="selectedProxy"
    v-model:placeholder="placeholderProxy"
    locale="fa-IR"
    dir="rtl"
    :week-starts-on="6"
    weekday-format="short"
    :calendar-label="calendarLabel"
    class="w-full"
  >
    <slot name="header" />

    <CalendarGrid v-for="month in grid" :key="month.value.toString()" class="w-full">
      <CalendarGridHead>
        <CalendarGridRow class="w-full gap-1.5">
          <CalendarHeadCell
            v-for="(day, i) in weekDays"
            :key="day"
            class="flex-1 py-1.5 text-center text-[11px] font-semibold whitespace-nowrap sm:text-sm"
            :class="
              i === 6
                ? 'rounded-lg bg-friday-soft/70 font-bold text-friday'
                : 'text-muted-foreground'
            "
          >
            {{ day }}
          </CalendarHeadCell>
        </CalendarGridRow>
      </CalendarGridHead>

      <CalendarGridBody>
        <CalendarGridRow
          v-for="(weekDates, rowIndex) in month.rows"
          :key="`week-${rowIndex}`"
          class="mt-1.5 w-full gap-1.5"
        >
          <CalendarCell
            v-for="weekDate in weekDates"
            :key="weekDate.toString()"
            :date="weekDate"
            class="flex-1"
          >
            <CalendarCellTrigger
              :day="weekDate"
              :month="month.value"
              class="tnum flex h-12 w-full flex-col items-center justify-center gap-0.5 rounded-xl px-0.5 py-1 text-[15px] transition-colors duration-150 hover:bg-teal-soft/70 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-surface sm:h-14 sm:text-base lg:h-[4.5rem]"
              :class="[
                isOutside(weekDate, month.value)
                  ? 'opacity-0'
                  : sameDay(weekDate, todayValue) && sameDay(weekDate, selectedProxy)
                    ? 'bg-navy font-bold text-white shadow-card ring-2 ring-teal ring-offset-1 ring-offset-surface hover:bg-navy'
                    : sameDay(weekDate, todayValue)
                      ? 'bg-navy font-bold text-white shadow-card hover:bg-navy'
                      : sameDay(weekDate, selectedProxy)
                        ? 'bg-teal-soft font-bold text-navy ring-1 ring-teal/60 hover:bg-teal-soft'
                        : isFriday(weekDate)
                          ? 'bg-friday-soft/70 font-semibold text-friday hover:bg-friday-soft'
                          : 'text-ink',
              ]"
            >
              <!-- Quiet outside-view cell: footprint only, no distracting number. -->
              <template v-if="!isOutside(weekDate, month.value)">
                <span class="leading-tight">{{ toFaDigits(weekDate.day) }}</span>
                <span
                  class="text-[10px] leading-none sm:text-[11px]"
                  :class="
                    sameDay(weekDate, todayValue)
                      ? 'text-white/75'
                      : isFriday(weekDate)
                        ? 'text-friday/70'
                        : 'text-muted-foreground'
                  "
                  aria-hidden="true"
                >
                  {{ toFaDigits(gregorianDayOf(weekDate)) }}
                </span>
              </template>
            </CalendarCellTrigger>
          </CalendarCell>
        </CalendarGridRow>
      </CalendarGridBody>
    </CalendarGrid>
  </CalendarRoot>
</template>
