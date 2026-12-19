<script setup lang="ts">
import type { DayOccasion } from '#shared/types/date'

/**
 * SAMPLE content only — Daypedia is not connected to a verified occasions
 * dataset yet. The badge below is always shown so this data is never
 * mistaken for verified real-world information.
 */
const sampleOccasions: DayOccasion[] = [
  { title: 'شب یلدا — بلندترین شب سال', kind: 'persian' },
  { title: 'روز جهانی … (نمونه)', kind: 'international' },
]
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

    <ul class="space-y-3">
      <li
        v-for="occasion in sampleOccasions"
        :key="occasion.title"
        class="flex items-center gap-3 rounded-xl border border-border bg-page/60 px-4 py-3"
      >
        <span
          class="grid size-10 shrink-0 place-items-center rounded-lg"
          :class="
            occasion.kind === 'persian' ? 'bg-teal-soft text-teal-dark' : 'bg-navy/5 text-navy'
          "
          aria-hidden="true"
        >
          <Icon
            :name="occasion.kind === 'persian' ? 'lucide:sparkles' : 'lucide:globe-2'"
            class="size-5"
          />
        </span>
        <span class="min-w-0">
          <span class="block truncate font-medium text-ink">{{ occasion.title }}</span>
          <span class="text-xs text-muted-foreground">
            {{ occasion.kind === 'persian' ? 'مناسبت ایرانی/شمسی' : 'مناسبت بین‌المللی' }}
          </span>
        </span>
      </li>
    </ul>

    <p class="mt-4 text-xs leading-6 text-muted-foreground">
      این بخش در نسخه نخست با داده نمونه چیدمان رابط کاربری را نشان می‌دهد و پس از اتصال به منبع
      معتبر مناسبت‌ها، جایگزین خواهد شد.
    </p>
  </SectionCard>
</template>
