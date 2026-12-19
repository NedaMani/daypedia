<script setup lang="ts">
import { calendars, type Observance } from '#shared/types/holiday'
const props = defineProps<{ event: Observance }>()
defineEmits<{ close: [] }>()
const { lang, other, t, calName, sourceName, format } = useI18nState()
const dialog = useTemplateRef('dialog')
const dev = ref(false)
const status = ref('')
const snippets = computed(() => [
  { label: 'YAML', text: props.event.yaml },
  { label: 'JSON', text: JSON.stringify(props.event.raw, null, 2) },
  { label: 'GitHub', text: repository },
])
async function copy(label: string, value: string) {
  try {
    await navigator.clipboard.writeText(value)
    status.value = label
  }
  catch {
    status.value = 'error'
  }
}
onMounted(() => dialog.value?.showModal())
onBeforeUnmount(() => dialog.value?.close())
</script>

<template>
  <dialog ref="dialog" aria-labelledby="event-title" :class="event.calendar" @close="$emit('close')" @click.self="dialog?.close()">
    <div class="detail">
      <div class="section-head">
        <span class="agency"><Icon :name="calendarIcons[event.calendar]" />{{ event.sources.map(sourceName).join(' / ') }}</span>
        <button class="round" :aria-label="t('بستن', 'Close')" @click="dialog?.close()"><Icon name="lucide:x" /></button>
      </div>
      <h2 id="event-title">{{ event.raw.title[lang] }}</h2>
      <p :lang="other" dir="auto">{{ event.raw.title[other] }}</p>
      <div class="tabs">
        <button :aria-pressed="!dev" @click="dev = false">{{ t('درباره مناسبت', 'Overview') }}</button>
        <button :aria-pressed="dev" @click="dev = true"><Icon name="lucide:code-xml" />{{ t('برای توسعه‌دهندگان', 'For developers') }}</button>
      </div>
      <template v-if="!dev">
        <p v-if="event.description">{{ event.description[lang] }}</p>
        <dl>
          <div v-for="cal in calendars" :key="cal" :class="cal">
            <dt><Icon :name="calendarIcons[cal]" />{{ calName(cal) }}</dt>
            <dd>{{ format(event.date, cal) }}<template v-if="event.date < event.end"> – {{ format(event.end, cal) }}</template></dd>
          </div>
        </dl>
        <small>{{ t('تاریخ‌های قمری بر پایه تقویم ام‌القری هستند.', 'Lunar dates follow the Umm al-Qura calendar.') }}</small>
        <a class="btn" :href="event.url" target="_blank" rel="noopener">
          {{ event.sources.includes('cultural') ? t('منبع داده', 'View data source') : t('منبع رسمی', 'Official source') }}
          <Icon name="lucide:external-link" />
        </a>
      </template>
      <template v-else>
        <div v-for="item in snippets" :key="item.label" class="snippet" dir="ltr">
          <div class="section-head">
            {{ item.label }}
            <button @click="copy(item.label, item.text)">
              <Icon :name="status === item.label ? 'lucide:check' : 'lucide:copy'" />
              {{ status === item.label ? t('کپی شد', 'Copied') : t('کپی', 'Copy') }}
            </button>
          </div>
          <pre>{{ item.text }}</pre>
        </div>
        <p v-if="status === 'error'" role="alert">{{ t('کپی خودکار ممکن نیست. متن را انتخاب کنید.', 'Clipboard unavailable. Select the text to copy it manually.') }}</p>
      </template>
    </div>
  </dialog>
</template>
