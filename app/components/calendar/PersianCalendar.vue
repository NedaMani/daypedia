<script setup lang="ts">
import PersianCalendarGrid from './PersianCalendarGrid.vue'
import PersianCalendarHeader from './PersianCalendarHeader.vue'

const {
  viewed,
  selected,
  todayValue,
  placeholderValue,
  selectedValue,
  title,
  isCurrentMonth,
  selectedDate,
  goToday,
  jumpTo,
} = usePersianCalendar()

const selectedIsFriday = computed(() =>
  Boolean(selectedDate.value && selectedDate.value.getDay() === 5),
)
</script>

<template>
  <SectionCard title="تقویم شمسی" anchor-id="calendar" class="h-full">
    <!-- SSR / pre-hydration skeleton keeps the final grid footprint. -->
    <div v-if="!viewed" aria-hidden="true">
      <div class="mb-4 flex items-center justify-between gap-3">
        <div class="h-9 w-44 animate-pulse rounded-lg bg-page" />
        <div class="h-8 w-20 animate-pulse rounded-lg bg-page" />
      </div>
      <div class="grid grid-cols-7 gap-1.5">
        <div v-for="n in 7" :key="n" class="h-8 animate-pulse rounded-lg bg-page/60" />
      </div>
      <div class="mt-1.5 grid grid-cols-7 gap-1.5">
        <div
          v-for="n in 42"
          :key="n"
          class="h-12 animate-pulse rounded-xl bg-page/80 sm:h-14 lg:h-[4.5rem]"
        />
      </div>
    </div>

    <PersianCalendarGrid
      v-else
      v-model="selectedValue"
      v-model:placeholder="placeholderValue"
      :today-value="todayValue"
      :calendar-label="title"
    >
      <template #header>
        <PersianCalendarHeader
          :jy="viewed.jy"
          :jm="viewed.jm"
          :title="title"
          :is-current-month="isCurrentMonth"
          @today="goToday"
          @jump="jumpTo"
        />
      </template>
    </PersianCalendarGrid>

    <template v-if="viewed">
      <CalendarSelectedDateDetails
        :jalali="selected"
        :date="selectedDate"
        :is-friday="selectedIsFriday"
      />

      <ul
        class="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground"
        aria-label="راهنمای رنگ‌ها"
      >
        <li class="inline-flex items-center gap-1.5">
          <span class="size-2.5 rounded-full bg-navy" aria-hidden="true" /> امروز
        </li>
        <li class="inline-flex items-center gap-1.5">
          <span class="size-2.5 rounded-full ring-2 ring-teal" aria-hidden="true" /> روز انتخاب‌شده
        </li>
        <li class="inline-flex items-center gap-1.5">
          <span
            class="size-2.5 rounded-full bg-friday-soft ring-1 ring-friday/40"
            aria-hidden="true"
          />
          جمعه‌ها
        </li>
        <li class="hidden sm:inline">عدد کوچک زیر هر روز، روز میلادی متناظر است</li>
      </ul>
    </template>
  </SectionCard>
</template>
