<script setup lang="ts">
import type { Observance } from "#shared/types/holiday";
defineProps<{ event: Observance }>();
const { lang, other, fa } = useLocale();
const { calName, categoryName, format } = useHolidayFormat();
</script>

<template>
  <button
    class="flex flex-col items-stretch gap-1.5 rounded-[18px] border border-line bg-panel p-[22px] text-start hover:-translate-y-[3px] hover:border-[color-mix(in_srgb,var(--accent)_60%,transparent)] hover:text-white"
    :class="event.calendar"
  >
    <span class="mb-2.5 flex items-center justify-between text-soft">
      <time
        class="flex items-center gap-[0.6rem] font-mono text-sm text-(--accent) [&_.iconify]:text-(--accent)"
      >
        <Icon :name="calendarIcons[event.calendar]" />{{ format(event.date, event.calendar) }}
      </time>
      <Icon :name="fa ? 'lucide:arrow-up-left' : 'lucide:arrow-up-right'" />
    </span>
    <strong class="text-lg font-[620]">{{ event.raw.title[lang] }}</strong>
    <span class="self-start text-sm text-soft [text-align:match-parent]" :lang="other" dir="auto">{{
      event.raw.title[other]
    }}</span>
    <small class="mt-auto pt-3.5 text-[#b6c4d8]"
      >{{ calName(event.calendar) }} ·
      {{ event.raw.categories.map(categoryName).join(" / ") }}</small
    >
  </button>
</template>
