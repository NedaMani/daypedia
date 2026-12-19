<script setup lang="ts">
import type { PrayerTime } from '#shared/types/date'

/**
 * Placeholder structure only: no location-based prayer-time calculation is
 * wired up yet, so every time stays `null` and renders as «—». We never
 * show fabricated times as if they were real.
 */
const prayers: PrayerTime[] = [
  { key: 'fajr', label: 'اذان صبح', time: null },
  { key: 'sunrise', label: 'طلوع آفتاب', time: null },
  { key: 'dhuhr', label: 'اذان ظهر', time: null },
  { key: 'sunset', label: 'غروب آفتاب', time: null },
  { key: 'maghrib', label: 'اذان مغرب', time: null },
  { key: 'midnight', label: 'نیمه‌شب شرعی', time: null },
]

const icons: Record<string, string> = {
  fajr: 'lucide:sunrise',
  sunrise: 'lucide:sun',
  dhuhr: 'lucide:sun-medium',
  sunset: 'lucide:sunset',
  maghrib: 'lucide:moon-star',
  midnight: 'lucide:moon',
}
</script>

<template>
  <SectionCard
    title="اوقات شرعی"
    subtitle="تهران — پس از انتخاب موقعیت فعال می‌شود"
    anchor-id="prayer-times"
    class="flex h-full flex-col"
  >
    <template #action>
      <span
        class="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-700 ring-1 ring-amber-200"
      >
        <Icon name="lucide:map-pin" class="size-3.5" aria-hidden="true" />
        بدون موقعیت
      </span>
    </template>

    <ul class="grid flex-1 auto-rows-fr grid-cols-2 gap-3 sm:grid-cols-3">
      <li
        v-for="prayer in prayers"
        :key="prayer.key"
        class="flex flex-col items-center justify-center rounded-xl border border-border bg-page/60 px-3 py-4 text-center"
      >
        <Icon
          :name="icons[prayer.key] ?? 'lucide:clock'"
          class="mx-auto size-5 text-teal-dark"
          aria-hidden="true"
        />
        <p class="mt-2 text-sm font-medium text-ink">{{ prayer.label }}</p>
        <p class="tnum mt-1 text-base font-bold text-muted-foreground" dir="ltr">
          {{ prayer.time ?? '--:--' }}
        </p>
      </li>
    </ul>

    <p class="mt-4 text-xs leading-6 text-muted-foreground">
      این بخش هنوز به سرویس محاسبه اوقات شرعی بر اساس موقعیت جغرافیایی متصل نیست؛ به همین دلیل هیچ
      زمانی به‌عنوان داده واقعی نمایش داده نمی‌شود.
    </p>
  </SectionCard>
</template>
