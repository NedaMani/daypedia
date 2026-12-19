<script setup lang="ts">
import type { DayOccasion } from '#shared/types/date'
import { toFaDigits } from '#shared/utils/format'
import { JALALI_MONTHS, dateToJalali } from '#shared/utils/jalali'

/**
 * Iranian solar occasions for *today in Tehran* (Asia/Tehran via
 * `dateToJalali`), from a small fixed-date sample set. Still SAMPLE data —
 * the badge stays until a verified occasions dataset is connected; days
 * without a sample occasion show an honest empty state instead of
 * unrelated entries.
 */
interface FixedOccasion extends DayOccasion {
  jm: number
  jd: number
}

const FIXED_OCCASIONS: readonly FixedOccasion[] = [
  { jm: 1, jd: 1, title: 'نوروز — آغاز سال نو', kind: 'persian' },
  { jm: 1, jd: 12, title: 'روز جمهوری اسلامی', kind: 'persian' },
  { jm: 1, jd: 13, title: 'سیزده‌بدر', kind: 'persian' },
  { jm: 9, jd: 30, title: 'شب یلدا — بلندترین شب سال', kind: 'persian' },
  { jm: 11, jd: 22, title: 'پیروزی انقلاب اسلامی', kind: 'persian' },
]

const now = useNow()
const today = computed(() => (now.value ? dateToJalali(now.value) : null))

const occasions = computed<FixedOccasion[]>(() =>
  today.value
    ? FIXED_OCCASIONS.filter((o) => o.jm === today.value?.jm && o.jd === today.value?.jd)
    : [],
)

const todayLabel = computed(() =>
  today.value
    ? `${toFaDigits(today.value.jd)} ${JALALI_MONTHS[today.value.jm - 1] ?? ''}`
    : 'امروز',
)
</script>

<template>
  <SectionCard
    title="مناسبت‌های امروز"
    subtitle="تقویم رویدادهای شمسی و میلادی"
    anchor-id="occasions"
  >
    <template #action>
      <span
        class="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-700 ring-1 ring-amber-200"
      >
        <Icon name="lucide:flask-conical" class="size-3.5" aria-hidden="true" />
        داده نمونه
      </span>
    </template>

    <ul v-if="occasions.length > 0" class="space-y-3">
      <li
        v-for="occasion in occasions"
        :key="occasion.title"
        class="flex items-center gap-3 rounded-xl border border-border bg-page/60 px-4 py-3"
      >
        <span
          class="grid size-10 shrink-0 place-items-center rounded-lg bg-teal-soft text-teal-dark"
          aria-hidden="true"
        >
          <Icon name="lucide:sparkles" class="size-5" />
        </span>
        <span class="min-w-0">
          <span class="block truncate font-medium text-ink">{{ occasion.title }}</span>
          <span class="text-xs text-muted-foreground">مناسبت ایرانی/شمسی</span>
        </span>
      </li>
    </ul>
    <p
      v-else
      class="rounded-xl border border-border bg-page/60 px-4 py-3 text-sm text-muted-foreground"
    >
      برای امروز ({{ todayLabel }}) مناسبت ثبت‌شده‌ای در داده نمونه نیست.
    </p>

    <p class="mt-4 text-xs leading-6 text-muted-foreground">
      مناسبت‌های ثابت سالانهٔ ایران با داده نمونه بر اساس تاریخ امروز تهران نمایش داده می‌شوند و پس از
      اتصال به منبع معتبر مناسبت‌ها، جایگزین خواهد شد.
    </p>
  </SectionCard>
</template>
