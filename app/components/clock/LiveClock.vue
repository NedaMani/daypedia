<script setup lang="ts">
import {
  formatGregorianDate,
  formatHijriDate,
  formatPersianDate,
  formatPersianTime,
  formatPersianWeekday,
} from '#shared/utils/format'

const now = useNow()

const time = computed(() => (now.value ? formatPersianTime(now.value) : '--:--:--'))
const weekday = computed(() => (now.value ? formatPersianWeekday(now.value) : ''))
const persianDate = computed(() => (now.value ? formatPersianDate(now.value) : ''))
const gregorianDate = computed(() => (now.value ? formatGregorianDate(now.value) : ''))
const hijriDate = computed(() => (now.value ? formatHijriDate(now.value) : ''))
</script>

<template>
  <section
    class="relative overflow-hidden rounded-card bg-navy px-5 py-10 text-white shadow-lift sm:px-10 sm:py-12"
    aria-label="ساعت و تاریخ امروز"
  >
    <!-- Decorative ring, kept subtle and static -->
    <div
      class="pointer-events-none absolute -end-24 -top-24 size-72 rounded-full border-[28px] border-white/5"
      aria-hidden="true"
    />
    <div
      class="pointer-events-none absolute -bottom-32 start-1/3 size-64 rounded-full border-[22px] border-teal/10"
      aria-hidden="true"
    />

    <div class="relative mx-auto max-w-2xl text-center">
      <p
        class="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white/85"
      >
        <span class="relative flex size-2" aria-hidden="true">
          <span
            class="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal opacity-60"
          />
          <span class="relative inline-flex size-2 rounded-full bg-teal" />
        </span>
        ساعت رسمی ایران — زنده
      </p>

      <p
        class="tnum mt-5 text-clock font-extrabold leading-none tracking-tight"
        dir="ltr"
        :aria-label="now ? `ساعت ${time}` : 'ساعت'"
      >
        {{ time }}
      </p>

      <h1 class="mt-5 text-2xl font-bold sm:text-3xl">
        {{ weekday ? `${weekday}، ${persianDate}` : '…در حال بارگذاری تاریخ' }}
      </h1>

      <div class="mt-6 flex flex-wrap items-center justify-center gap-2 text-sm">
        <span class="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5">
          <Icon name="lucide:calendar" class="size-4 text-teal" aria-hidden="true" />
          {{ gregorianDate || 'میلادی' }}
        </span>
        <span class="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5">
          <Icon name="lucide:moon-star" class="size-4 text-teal" aria-hidden="true" />
          {{ hijriDate || 'قمری' }}
        </span>
      </div>

      <time v-if="now" :datetime="now.toISOString()" class="sr-only">
        {{ persianDate }}
      </time>
    </div>
  </section>
</template>
