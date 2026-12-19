<script setup lang="ts">
import type { JalaliDate } from '#shared/types/date'
import {
  formatGregorianDate,
  formatHijriDate,
  formatPersianDate,
  formatPersianWeekday,
} from '#shared/utils/format'

const props = defineProps<{
  jalali: JalaliDate | null
  /** Gregorian Date (local noon) for the selected Jalali day. */
  date: Date | null
  isFriday: boolean
}>()

const rows = computed(() => {
  if (!props.date) return []
  return [
    { key: 'persian', label: 'شمسی', value: formatPersianDate(props.date) },
    { key: 'gregorian', label: 'میلادی', value: formatGregorianDate(props.date) },
    {
      key: 'hijri',
      label: 'قمری (استهلال ایران)',
      value: formatHijriDate(props.date) || 'خارج از بازه داده (تا ۲۹ شوال ۱۴۴۸)',
    },
  ]
})

const heading = computed(() => {
  if (!props.date) return 'روز انتخاب‌شده'
  return formatPersianWeekday(props.date)
})
</script>

<template>
  <section
    class="mt-3 rounded-xl border border-border bg-page/60 px-4 py-3"
    aria-label="جزئیات روز انتخاب‌شده"
    aria-live="polite"
  >
    <!-- A. Header: Title (right) + Friday badge (left) in RTL -->
    <header class="flex items-center justify-between gap-3 mb-3">
      <h3 class="flex items-center gap-2 text-sm font-bold text-navy shrink-0">
        <Icon name="lucide:calendar-check-2" class="size-4 text-teal-dark" aria-hidden="true" />
        {{ heading }}
      </h3>
      <span
        v-if="isFriday"
        class="inline-flex items-center gap-1 rounded-full bg-friday-soft px-2.5 py-0.5 text-[11px] font-semibold text-friday ring-1 ring-friday/20 shrink-0"
      >
        جمعه — تعطیل هفتگی
      </span>
    </header>

    <!-- B. Date Information: Three equal columns via CSS Grid -->
    <dl v-if="rows.length" class="grid grid-cols-3 gap-4 text-sm">
      <div v-for="row in rows" :key="row.key" class="flex flex-col items-center gap-1">
        <dt class="text-xs font-medium text-muted-foreground">{{ row.label }}</dt>
        <dd class="font-semibold text-ink text-center w-full leading-snug">{{ row.value }}</dd>
      </div>
    </dl>

    <!-- C. Informational Message: Compact footer -->
    <footer class="mt-3 pt-3 border-t border-border/50">
      <p class="flex items-start gap-2 text-xs leading-5 text-muted-foreground">
        <Icon
          name="lucide:info"
          class="mt-0.5 size-3.5 shrink-0 text-muted-foreground/70"
          aria-hidden="true"
        />
        <span class="flex-1">
          <template v-if="isFriday">این روز جمعه و تعطیل هفتگی است.</template>
          <template v-else>برای این روز مناسبت خاصی ثبت نشده است.</template>
          <br class="hidden sm:block" />
          داده مناسبت‌های رسمی هنوز به Daypedia متصل نیست.
        </span>
      </p>
    </footer>
  </section>
</template>
