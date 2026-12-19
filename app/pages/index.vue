<script setup lang="ts">
useSeoMeta({
  title: 'دی‌پدیا | تقویم شمسی، ساعت زنده و تبدیل تاریخ',
})
</script>

<template>
  <div class="space-y-6 py-6 sm:py-8">
    <ClockLiveClock />

    <div class="grid items-stretch gap-6 lg:grid-cols-5">
      <div class="lg:col-span-3">
        <CalendarPersianCalendar />
      </div>
      <div class="flex flex-col gap-6 lg:col-span-2">
        <OccasionsDailyOccasions />
        <PrayerTimes class="flex-1" />
      </div>
    </div>

    <ConverterDateConverter />
  </div>
</template>
