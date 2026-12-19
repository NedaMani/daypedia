<script setup lang="ts">
import { calendars, sources, type Calendar, type Observance, type Source } from '#shared/types/holiday'
import { monthDay, shiftDay } from '#shared/utils/occurrences'

const props = defineProps<{ events: Observance[], today: Date | null, active: boolean }>()
defineEmits<{ select: [event: Observance], surprise: [] }>()
const { t, calName, sourceName, number, format, fa } = useI18nState()
const search = ref('')
const calendar = ref<Calendar | ''>('')
const source = ref<Source | ''>('')
const month = ref(0)
const limit = ref(12)
// Keep an active month filter stable while translating its label.
const defaultCalendar = computed(() => fa.value ? 'jalali' : 'gregorian')
const basis = computed<Calendar>(previous => calendar.value || (month.value && previous ? previous : defaultCalendar.value))
const months = computed(() => {
  const result: string[] = []
  if (props.today) {
    // Sample more frequently than the shortest month, including the next year's first month.
    for (let d = 0; d <= 366 + 27; d += 27) {
      const date = shiftDay(props.today, d)
      result[monthDay(date, basis.value)[0] - 1] = format(date, basis.value, { month: 'long' })
    }
  }
  return result
})
const normalize = (s: string) => s.toLowerCase().replaceAll('ي', 'ی').replaceAll('ك', 'ک').replace(/[\s\u200c'’-]/g, '').replace(/[\u064b-\u065f]/g, '')
const filtered = computed(() => {
  const q = normalize(search.value)
  return props.events.filter(({ raw, sources, calendar: cal, date }) =>
    (!calendar.value || cal === calendar.value)
    && (!source.value || sources.includes(source.value))
    && (!month.value || monthDay(date, basis.value)[0] === month.value)
    && (!q || normalize([raw.title.en, raw.title.fa, ...sources].join(' ')).includes(q)),
  )
})
watch(calendar, () => { month.value = 0 })
watch([calendar, source, search, month], () => { limit.value = 12 })
function reset() {
  search.value = ''
  calendar.value = ''
  month.value = 0
  source.value = ''
}
</script>

<template>
  <section class="catalog">
    <div class="section-head">
      <h2><Icon name="lucide:compass" />{{ t('کاوش در مناسبت‌ها', 'Explore observances') }}</h2>
      <button v-if="active" class="btn" :disabled="!events.length" @click="$emit('surprise')">
        <Icon name="lucide:shuffle" />{{ t('غافلگیرم کن', 'Surprise me') }}
      </button>
    </div>
    <div class="filters">
      <label class="control search">
        <Icon name="lucide:search" />
        <input v-model="search" type="search" :aria-label="t('جست‌وجو', 'Search')" :placeholder="t('جست‌وجو به فارسی یا انگلیسی…', 'Search in English or Persian…')">
      </label>
      <label class="control">
        <Icon name="lucide:calendar-days" />
        <select v-model="calendar" :aria-label="t('تقویم', 'Calendar')">
          <option value="">{{ t('همه تقویم‌ها', 'All calendars') }}</option>
          <option v-for="cal in calendars" :key="cal" :value="cal">{{ calName(cal) }}</option>
        </select>
        <Icon name="lucide:chevron-down" />
      </label>
      <label class="control">
        <Icon name="lucide:landmark" />
        <select v-model="source" :aria-label="t('منبع', 'Source')">
          <option value="">{{ t('همه منابع', 'All sources') }}</option>
          <option v-for="s in sources" :key="s" :value="s">{{ sourceName(s) }}</option>
        </select>
        <Icon name="lucide:chevron-down" />
      </label>
      <label class="control">
        <Icon name="lucide:calendar-range" />
        <select v-model="month" :aria-label="t('ماه', 'Month') + ' · ' + calName(basis)">
          <option :value="0">{{ t('همه ماه‌ها', 'All months') }}</option>
          <option v-for="(label, i) in months" :key="i" :value="i + 1">{{ label }}</option>
        </select>
        <Icon name="lucide:chevron-down" />
      </label>
    </div>
    <div class="count">
      <span aria-live="polite">{{ number(filtered.length) }} {{ t('مناسبت', 'observances') }}</span>
      <button v-if="calendar || source || month || search" @click="reset"><Icon name="lucide:x" /> {{ t('حذف فیلترها', 'Clear filters') }}</button>
    </div>
    <div class="results">
      <HolidayCard v-for="event in filtered.slice(0, limit)" :key="event.raw.id" :event="event" @click="$emit('select', event)" />
    </div>
    <p v-if="today && !filtered.length" class="empty">{{ t('مناسبتی پیدا نشد. عبارت یا فیلترها را تغییر دهید.', 'No matches. Try another keyword or clear the filters.') }}</p>
    <button v-if="limit < filtered.length" class="btn more" @click="limit += 12">
      {{ t('نمایش بیشتر', 'Show more') }} <Icon name="lucide:chevron-down" />
    </button>
  </section>
</template>
