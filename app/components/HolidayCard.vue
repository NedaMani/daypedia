<script setup lang="ts">
import type { Observance } from '#shared/types/holiday'
defineProps<{ event: Observance }>()
const { lang, other, calName, sourceName, format, fa } = useI18nState()
</script>

<template>
  <button class="result" :class="event.calendar">
    <span class="result-info">
      <time><Icon :name="calendarIcons[event.calendar]" />{{ format(event.date, event.calendar) }}</time>
      <Icon :name="fa ? 'lucide:arrow-up-left' : 'lucide:arrow-up-right'" />
    </span>
    <strong>{{ event.raw.title[lang] }}</strong>
    <span :lang="other" dir="auto">{{ event.raw.title[other] }}</span>
    <small>{{ calName(event.calendar) }} · {{ event.sources.map(sourceName).join(' / ') }}</small>
  </button>
</template>
