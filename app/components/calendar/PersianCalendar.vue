<script setup lang="ts">
import type { JalaliDate } from '#shared/types/date'
import { toFaDigits } from '#shared/utils/format'
import {
  JALALI_MONTHS,
  PERSIAN_WEEKDAYS,
  buildMonthGrid,
  dateToJalali,
  shiftJalaliMonth,
} from '#shared/utils/jalali'

const now = useNow()

/**
 * Viewed month. Initialised on the client (after mount) so SSR never
 * disagrees with the browser about "today" near midnight.
 */
const viewed = ref<JalaliDate | null>(null)

watch(
  now,
  (value) => {
    if (value && !viewed.value)
      viewed.value = dateToJalali(value)
  },
  { immediate: true },
)

const today = computed<JalaliDate | null>(() => (now.value ? dateToJalali(now.value) : null))

const cells = computed(() => {
  if (!viewed.value || !today.value)
    return []
  return buildMonthGrid(viewed.value.jy, viewed.value.jm, today.value)
})

const title = computed(() => {
  if (!viewed.value)
    return 'تقویم شمسی'
  return `${JALALI_MONTHS[viewed.value.jm - 1]} ${toFaDigits(viewed.value.jy)}`
})

function shift(delta: number) {
  if (!viewed.value)
    return
  viewed.value = shiftJalaliMonth(viewed.value.jy, viewed.value.jm, delta)
}

function goToday() {
  if (today.value)
    viewed.value = { ...today.value }
}

const isCurrentMonth = computed(() =>
  Boolean(
    viewed.value && today.value
    && viewed.value.jy === today.value.jy
    && viewed.value.jm === today.value.jm,
  ),
)
</script>

<template>
  <UiSectionCard title="تقویم شمسی" :subtitle="title" anchor-id="calendar">
    <template #action>
      <div class="flex items-center gap-1.5">
        <button
          type="button"
          class="rounded-lg border border-border px-3 py-1.5 text-xs font-semibold text-navy transition-colors hover:border-teal hover:text-teal-dark disabled:opacity-40"
          :disabled="isCurrentMonth"
          @click="goToday"
        >
          امروز
        </button>
        <button
          type="button"
          class="grid size-9 place-items-center rounded-lg border border-border text-navy transition-colors hover:border-teal hover:text-teal-dark"
          aria-label="ماه قبل"
          @click="shift(-1)"
        >
          <Icon name="lucide:chevron-right" class="size-5" aria-hidden="true" />
        </button>
        <button
          type="button"
          class="grid size-9 place-items-center rounded-lg border border-border text-navy transition-colors hover:border-teal hover:text-teal-dark"
          aria-label="ماه بعد"
          @click="shift(1)"
        >
          <Icon name="lucide:chevron-left" class="size-5" aria-hidden="true" />
        </button>
      </div>
    </template>

    <div v-if="!viewed" class="grid grid-cols-7 gap-1.5" aria-hidden="true">
      <div v-for="n in 42" :key="n" class="aspect-square animate-pulse rounded-lg bg-page" />
    </div>

    <div v-else>
      <div class="grid grid-cols-7 gap-1.5 text-center" role="row">
        <span
          v-for="(dayName, i) in PERSIAN_WEEKDAYS"
          :key="dayName"
          class="pb-1 text-[11px] font-semibold sm:text-sm"
          :class="i === 6 ? 'text-friday' : 'text-muted'"
        >
          {{ dayName }}
        </span>
      </div>

      <div class="grid grid-cols-7 gap-1.5" role="grid" :aria-label="title">
        <template v-for="(cell, i) in cells" :key="i">
          <span
            v-if="cell.day === null"
            class="aspect-square rounded-lg"
            :class="cell.isFriday ? 'bg-friday-soft/60' : 'bg-page/70'"
            aria-hidden="true"
          />
          <span
            v-else
            class="tnum relative grid aspect-square place-items-center rounded-lg text-sm font-medium transition-colors sm:text-base"
            :class="[
              cell.isToday
                ? 'bg-navy font-bold text-white shadow-card'
                : cell.isFriday
                  ? 'bg-friday-soft font-semibold text-friday'
                  : 'text-ink hover:bg-teal-soft',
            ]"
            :aria-current="cell.isToday ? 'date' : undefined"
            :title="cell.gregorianDay ? `میلادی: ${toFaDigits(cell.gregorianDay)}` : undefined"
          >
            <span>{{ toFaDigits(cell.day) }}</span>
            <span
              v-if="cell.gregorianDay !== null"
              class="tnum absolute bottom-0.5 end-1 text-[9px] font-normal opacity-60"
              aria-hidden="true"
            >
              {{ cell.gregorianDay }}
            </span>
          </span>
        </template>
      </div>

      <p class="mt-4 flex items-center gap-4 text-xs text-muted">
        <span class="inline-flex items-center gap-1.5">
          <span class="size-2.5 rounded-full bg-navy" aria-hidden="true" /> امروز
        </span>
        <span class="inline-flex items-center gap-1.5">
          <span class="size-2.5 rounded-full bg-friday-soft ring-1 ring-friday/30" aria-hidden="true" /> جمعه‌ها
        </span>
        <span class="hidden sm:inline">عدد کوچک، روز میلادی متناظر است</span>
      </p>
    </div>
  </UiSectionCard>
</template>
