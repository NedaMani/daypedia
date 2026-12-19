<script setup lang="ts">
import { toFaDigits } from '#shared/utils/format'
import { JALALI_MONTHS, dateToJalali } from '#shared/utils/jalali'

/**
 * Today's Iranian occasions (official holidays) for Tehran's current
 * Jalali date, fetched live from the IranHollidaysJSON dataset on GitHub
 * (see `useOccasions`). No sample data: loading shows a waiting state and
 * any failure becomes an honest empty/error state.
 */
const now = useNow()
const today = computed(() => (now.value ? dateToJalali(now.value) : null))
const { occasions, status } = useOccasionsFor(today)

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
        v-if="status === 'ready'"
        class="inline-flex shrink-0 items-center gap-1 rounded-full bg-teal-soft px-2.5 py-1 text-[11px] font-semibold text-teal-dark ring-1 ring-teal/30"
      >
        <Icon name="lucide:badge-check" class="size-3.5" aria-hidden="true" />
        داده واقعی
      </span>
    </template>

    <ul v-if="occasions.length > 0" class="space-y-3">
      <li
        v-for="occasion in occasions"
        :key="occasion.slug"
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
          <span class="text-xs text-muted-foreground">تعطیل رسمی ایران</span>
        </span>
      </li>
    </ul>
    <p
      v-else-if="status === 'loading' || status === 'idle'"
      class="rounded-xl border border-border bg-page/60 px-4 py-3 text-sm text-muted-foreground"
    >
      در حال دریافت مناسبت‌های امروز…
    </p>
    <p
      v-else-if="status === 'error'"
      class="rounded-xl border border-border bg-page/60 px-4 py-3 text-sm text-muted-foreground"
    >
      مناسبت‌های امروز از سرویس دریافت نشد؛ اتصال اینترنت را بررسی کنید.
    </p>
    <p
      v-else
      class="rounded-xl border border-border bg-page/60 px-4 py-3 text-sm text-muted-foreground"
    >
      برای امروز ({{ todayLabel }}) مناسبت رسمی ثبت‌شده‌ای در منبع نیست.
    </p>

    <p class="mt-4 text-xs leading-6 text-muted-foreground">
      مناسبت‌ها تعطیلات رسمی ایران‌اند که از دادهٔ IranHollidaysJSON در GitHub دریافت می‌شود؛ مناسبت‌های
      غیرتعطیل در این منبع پوشش داده نشده‌اند.
    </p>
  </SectionCard>
</template>
