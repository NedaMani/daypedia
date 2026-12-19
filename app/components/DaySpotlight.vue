<script setup lang="ts">
import type { Observance } from '#shared/types/holiday'
import { shiftDay } from '#shared/utils/occurrences'

const props = defineProps<{ today: Date | null, events: Observance[] }>()
defineEmits<{ select: [event: Observance] }>()
const { t, lang, fa, number, format } = useI18nState()
const indices = reactive([0, 0])
watch(() => props.today, () => indices.fill(0))
const days = computed(() => [0, 1].map((delta) => {
  const date = props.today && shiftDay(props.today, delta)
  const list = date ? props.events.filter(event => event.date <= date && event.end >= date) : []
  return { date, list, selected: list[indices[delta] ?? 0] }
}))
</script>

<template>
  <section class="spotlight" :aria-label="t('امروز و فردا', 'Today and tomorrow')">
    <article v-for="({ date, list, selected }, index) in days" :key="index" class="landscape">
      <div class="day-label">
        <Icon :name="index ? 'lucide:moon' : 'lucide:sun'" />
        <strong>{{ index ? t('فردا', 'Tomorrow') : t('امروز', 'Today') }}</strong>
        <i />
        <time v-if="date">{{ format(date, fa ? 'jalali' : 'gregorian', { weekday: 'long', month: 'long', day: 'numeric' }) }}</time>
      </div>
      <button v-if="selected" class="day-event" @click="$emit('select', selected)">
        <span>{{ selected.raw.title[lang] }}</span>
        <Icon :name="fa ? 'lucide:arrow-up-left' : 'lucide:arrow-up-right'" />
      </button>
      <p v-else-if="date">{{ t('مناسبتی ثبت نشده است', 'No observances listed') }}</p>
      <button v-if="list.length > 1" class="cycle" @click="indices[index] = ((indices[index] ?? 0) + 1) % list.length">
        {{ number((indices[index] ?? 0) + 1) }} / {{ number(list.length) }}
        <Icon name="lucide:repeat-2" /> {{ t('مناسبت بعدی', 'Next observance') }}
      </button>
    </article>
  </section>
</template>
