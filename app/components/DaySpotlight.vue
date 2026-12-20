<script setup lang="ts">
import type { Observance } from '#shared/types/holiday'
import { shiftDay } from '#shared/utils/occurrences'

const props = defineProps<{ today: Date | null, events: Observance[], loading?: boolean, error?: Error | null }>()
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
  <section class="grid grid-cols-2 gap-[22px] max-[980px]:gap-3.5 max-[750px]:grid-cols-1" :aria-label="t('امروز و فردا', 'Today and tomorrow')">
    <article
      v-for="({ date, list, selected }, index) in days"
      :key="index"
      class="landscape-card relative isolate min-h-[clamp(165px,13vw,198px)] overflow-hidden rounded-[22px] border border-[#ffffff24] bg-surface-elevated px-[30px] py-[26px] max-[980px]:p-5 max-[750px]:min-h-[145px] max-[750px]:rounded-[17px]"
      :class="index ? '[--accent:var(--color-tomorrow)]' : '[--accent:var(--color-today)]'"
      :style="{ '--landscape-img': index ? 'url(/tomorrow.webp)' : 'url(/today.webp)' }"
    >
      <div class="flex items-center gap-2.5 text-(--accent) [&_.iconify]:text-[23px]">
        <Icon :name="index ? 'lucide:moon' : 'lucide:sun'" />
        <strong class="text-[19px] font-[680] max-[750px]:text-[17px]">{{ index ? t('فردا', 'Tomorrow') : t('امروز', 'Today') }}</strong>
        <i class="mx-[3px] size-1 rounded-full bg-[#708098]" />
        <time v-if="date" class="flex items-center gap-[0.6rem] text-[15px] text-[#c9d2e0] max-[750px]:text-sm">
          {{ format(date, fa ? 'jalali' : 'gregorian', { weekday: 'long', month: 'long', day: 'numeric' }) }}
        </time>
      </div>
      <button
        v-if="selected"
        class="mt-[15px] flex w-[66%] items-center gap-[0.6rem] text-start text-[clamp(17px,1.4vw,21px)] leading-[1.75] font-semibold [text-shadow:0_1px_5px_#050710] lang-en:text-[clamp(15px,1.25vw,18px)] lang-en:leading-[1.45] max-[980px]:w-[65%] max-[750px]:text-base [&_.iconify]:text-lg [&_.iconify]:text-[#ced7e4]"
        @click="$emit('select', selected)"
      >
        <span>{{ selected.raw.title[lang] }}</span>
        <Icon :name="fa ? 'lucide:arrow-up-left' : 'lucide:arrow-up-right'" />
      </button>
      <p
        v-else-if="loading"
        class="mt-[15px] w-[66%] text-start text-[clamp(17px,1.4vw,21px)] leading-[1.75] font-normal text-soft [text-shadow:0_1px_5px_#050710]"
      >
        {{ t('در حال دریافت مناسبت‌ها…', 'Loading observances…') }}
      </p>
      <p
        v-else-if="error"
        class="mt-[15px] w-[66%] text-start text-[clamp(17px,1.4vw,21px)] leading-[1.75] font-normal text-soft [text-shadow:0_1px_5px_#050710]"
      >
        {{ t('خطا در دریافت مناسبت‌ها', 'Unable to load observances') }}
      </p>
      <p
        v-else-if="date"
        class="mt-[15px] w-[66%] text-start text-[clamp(17px,1.4vw,21px)] leading-[1.75] font-normal text-soft [text-shadow:0_1px_5px_#050710]"
      >
        {{ t('مناسبتی ثبت نشده است', 'No observances listed') }}
      </p>
      <button
        v-if="list.length > 1"
        class="mt-2.5 flex items-center gap-[0.6rem] text-[13px] text-[#c6d1de]"
        @click="indices[index] = ((indices[index] ?? 0) + 1) % list.length"
      >
        {{ number((indices[index] ?? 0) + 1) }} / {{ number(list.length) }}
        <Icon name="lucide:repeat-2" /> {{ t('مناسبت بعدی', 'Next observance') }}
      </button>
    </article>
  </section>
</template>
