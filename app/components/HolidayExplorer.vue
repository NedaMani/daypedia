<script setup lang="ts">
import {
  calendars,
  sources,
  type Calendar,
  type Observance,
  type Source,
} from "#shared/types/holiday";
import { monthDay, shiftDay } from "#shared/utils/occurrences";

const props = defineProps<{
  events: Observance[];
  today: Date | null;
  active: boolean;
  loading?: boolean;
  error?: Error | null;
}>();
defineEmits<{ select: [event: Observance]; surprise: []; retry: [] }>();
const { t, calName, sourceName, number, format, fa } = useI18nState();
const search = ref("");
const calendar = ref<Calendar | "">("");
const source = ref<Source | "">("");
const month = ref(0);
const limit = ref(12);
// Keep an active month filter stable while translating its label.
const defaultCalendar = computed(() => (fa.value ? "jalali" : "gregorian"));
const basis = computed<Calendar>(
  (previous) => calendar.value || (month.value && previous ? previous : defaultCalendar.value),
);
const months = computed(() => {
  const result: string[] = [];
  if (props.today) {
    // Sample more frequently than the shortest month, including the next year's first month.
    for (let d = 0; d <= 366 + 27; d += 27) {
      const date = shiftDay(props.today, d);
      result[monthDay(date, basis.value)[0] - 1] = format(date, basis.value, { month: "long" });
    }
  }
  return result;
});
const normalize = (s: string) =>
  s
    .toLowerCase()
    .replaceAll("ي", "ی")
    .replaceAll("ك", "ک")
    .replace(/[\s\u200c'’-]/g, "")
    .replace(/[\u064b-\u065f]/g, "");
const filtered = computed(() => {
  const q = normalize(search.value);
  return props.events.filter(
    ({ raw, sources, calendar: cal, date }) =>
      (!calendar.value || cal === calendar.value) &&
      (!source.value || sources.includes(source.value)) &&
      (!month.value || monthDay(date, basis.value)[0] === month.value) &&
      (!q || normalize([raw.title.en, raw.title.fa, ...sources].join(" ")).includes(q)),
  );
});
watch(calendar, () => {
  month.value = 0;
});
watch([calendar, source, search, month], () => {
  limit.value = 12;
});
function reset() {
  search.value = "";
  calendar.value = "";
  month.value = 0;
  source.value = "";
}
</script>

<template>
  <section
    :class="active ? 'pt-[38px] pb-[72px] max-[750px]:py-9' : 'pt-14 pb-[72px] max-[750px]:py-9'"
  >
    <div class="flex items-center justify-between gap-[0.6rem] max-[750px]:flex-wrap">
      <h2
        class="flex items-center gap-[13px] text-[clamp(23px,2.1vw,32px)] font-[690] [&_.iconify]:text-[1em] [&_.iconify]:text-mint"
      >
        <Icon name="lucide:compass" />{{ t("کاوش در مناسبت‌ها", "Explore observances") }}
      </h2>
      <button
        v-if="active"
        class="flex min-h-[52px] items-center justify-center gap-3 rounded-[14px] border border-[#ffffff29] bg-[#111826bf] px-[23px] font-[560] hover:-translate-y-0.5 hover:border-[#64e7d28c] hover:bg-[#182a35] lang-en:text-sm max-[1120px]:gap-2 max-[1120px]:px-4 max-[940px]:min-h-[46px] max-[940px]:rounded-xl max-[940px]:px-3 max-[940px]:text-sm max-[750px]:min-h-[40px] max-[750px]:px-2.5 max-[750px]:text-xs max-[380px]:px-[9px] lang-en:max-[940px]:text-[13px]"
        :disabled="!events.length"
        @click="$emit('surprise')"
      >
        <Icon name="lucide:shuffle" />{{ t("غافلگیرم کن", "Surprise me") }}
      </button>
    </div>
    <div
      class="mt-6 mb-[18px] grid grid-cols-[2fr_1fr_1.1fr_1fr] gap-3 max-[980px]:grid-cols-3 max-[750px]:gap-[7px]"
    >
      <label
        class="relative flex min-w-0 items-center gap-[0.6rem] rounded-[13px] border border-line bg-surface text-[#9cacc1] focus-within:border-mint max-[980px]:col-span-full [&_.iconify]:pointer-events-none [&_.iconify]:absolute [&_.iconify]:start-3.5 [&_.iconify]:text-lg"
      >
        <Icon name="lucide:search" />
        <input
          v-model="search"
          type="search"
          class="h-[52px] w-full appearance-none bg-transparent ps-[42px] pe-3.5 text-[15px] text-ellipsis text-[#ecf1f8] outline-none"
          :aria-label="t('جست‌وجو', 'Search')"
          :placeholder="t('جست‌وجو به فارسی یا انگلیسی…', 'Search in English or Persian…')"
        />
      </label>
      <label
        class="relative flex min-w-0 items-center gap-[0.6rem] rounded-[13px] border border-line bg-surface text-[#9cacc1] focus-within:border-mint [&_.iconify]:pointer-events-none [&_.iconify]:absolute [&_.iconify]:start-3.5 [&_.iconify]:text-lg [&_.iconify:last-child]:start-auto [&_.iconify:last-child]:end-[13px] [&_.iconify:last-child]:text-base max-[750px]:[&_.iconify:first-child]:hidden max-[750px]:[&_.iconify:last-child]:end-1.5"
      >
        <Icon name="lucide:calendar-days" />
        <select
          v-model="calendar"
          class="h-[52px] w-full appearance-none bg-transparent px-[42px] text-[15px] text-ellipsis text-[#ecf1f8] outline-none max-[750px]:h-11 max-[750px]:ps-[9px] max-[750px]:pe-[23px] max-[750px]:text-[13px] [&_option]:bg-surface"
          :aria-label="t('تقویم', 'Calendar')"
        >
          <option value="">{{ t("همه تقویم‌ها", "All calendars") }}</option>
          <option v-for="cal in calendars" :key="cal" :value="cal">{{ calName(cal) }}</option>
        </select>
        <Icon name="lucide:chevron-down" />
      </label>
      <label
        class="relative flex min-w-0 items-center gap-[0.6rem] rounded-[13px] border border-line bg-surface text-[#9cacc1] focus-within:border-mint [&_.iconify]:pointer-events-none [&_.iconify]:absolute [&_.iconify]:start-3.5 [&_.iconify]:text-lg [&_.iconify:last-child]:start-auto [&_.iconify:last-child]:end-[13px] [&_.iconify:last-child]:text-base max-[750px]:[&_.iconify:first-child]:hidden max-[750px]:[&_.iconify:last-child]:end-1.5"
      >
        <Icon name="lucide:landmark" />
        <select
          v-model="source"
          class="h-[52px] w-full appearance-none bg-transparent px-[42px] text-[15px] text-ellipsis text-[#ecf1f8] outline-none max-[750px]:h-11 max-[750px]:ps-[9px] max-[750px]:pe-[23px] max-[750px]:text-[13px] [&_option]:bg-surface"
          :aria-label="t('منبع', 'Source')"
        >
          <option value="">{{ t("همه منابع", "All sources") }}</option>
          <option v-for="s in sources" :key="s" :value="s">{{ sourceName(s) }}</option>
        </select>
        <Icon name="lucide:chevron-down" />
      </label>
      <label
        class="relative flex min-w-0 items-center gap-[0.6rem] rounded-[13px] border border-line bg-surface text-[#9cacc1] focus-within:border-mint [&_.iconify]:pointer-events-none [&_.iconify]:absolute [&_.iconify]:start-3.5 [&_.iconify]:text-lg [&_.iconify:last-child]:start-auto [&_.iconify:last-child]:end-[13px] [&_.iconify:last-child]:text-base max-[750px]:[&_.iconify:first-child]:hidden max-[750px]:[&_.iconify:last-child]:end-1.5"
      >
        <Icon name="lucide:calendar-range" />
        <select
          v-model="month"
          class="h-[52px] w-full appearance-none bg-transparent px-[42px] text-[15px] text-ellipsis text-[#ecf1f8] outline-none max-[750px]:h-11 max-[750px]:ps-[9px] max-[750px]:pe-[23px] max-[750px]:text-[13px] [&_option]:bg-surface"
          :aria-label="t('ماه', 'Month') + ' · ' + calName(basis)"
        >
          <option :value="0">{{ t("همه ماه‌ها", "All months") }}</option>
          <option v-for="(label, i) in months" :key="i" :value="i + 1">{{ label }}</option>
        </select>
        <Icon name="lucide:chevron-down" />
      </label>
    </div>
    <div v-if="!loading && !error" class="mb-4 flex justify-between text-sm text-soft">
      <span aria-live="polite">{{ number(filtered.length) }} {{ t("مناسبت", "observances") }}</span>
      <button
        v-if="calendar || source || month || search"
        class="flex items-center gap-[0.6rem] text-mint"
        @click="reset"
      >
        <Icon name="lucide:x" /> {{ t("حذف فیلترها", "Clear filters") }}
      </button>
    </div>
    <div
      v-if="loading"
      class="flex flex-col items-center gap-3.5 py-[55px] text-center text-soft [&_p]:max-w-[34em] [&_p]:leading-[1.8]"
      role="status"
      aria-live="polite"
    >
      <Icon name="lucide:loader-circle" class="animate-spin text-[28px] text-mint" />
      <p>{{ t("در حال بارگذاری مناسبت‌ها…", "Loading observances…") }}</p>
    </div>
    <div
      v-else-if="error"
      class="flex flex-col items-center gap-3.5 py-[55px] text-center text-soft [&_p]:max-w-[34em] [&_p]:leading-[1.8]"
      role="alert"
    >
      <Icon name="lucide:cloud-off" class="text-[28px] text-today" />
      <p>
        {{
          t(
            "بارگذاری مناسبت‌ها از منبع آنلاین انجام نشد. اتصال اینترنت را بررسی کرده و دوباره تلاش کنید.",
            "Could not load observances from the remote source. Check your connection and try again.",
          )
        }}
      </p>
      <button
        class="flex min-h-[52px] items-center justify-center gap-3 rounded-[14px] border border-[#ffffff29] bg-[#111826bf] px-[23px] font-[560] hover:-translate-y-0.5 hover:border-[#64e7d28c] hover:bg-[#182a35] lang-en:text-sm max-[1120px]:gap-2 max-[1120px]:px-4 max-[940px]:min-h-[46px] max-[940px]:rounded-xl max-[940px]:px-3 max-[940px]:text-sm max-[750px]:min-h-[40px] max-[750px]:px-2.5 max-[750px]:text-xs lang-en:max-[940px]:text-[13px]"
        @click="$emit('retry')"
      >
        <Icon name="lucide:refresh-cw" />
        {{ t("تلاش دوباره", "Try again") }}
      </button>
    </div>
    <template v-else>
      <div class="grid grid-cols-3 gap-4 max-[980px]:grid-cols-2 max-[750px]:grid-cols-1">
        <HolidayCard
          v-for="event in filtered.slice(0, limit)"
          :key="event.raw.id"
          :event="event"
          @click="$emit('select', event)"
        />
      </div>
      <p v-if="today && !filtered.length" class="py-[55px] text-center">
        {{
          t(
            "مناسبتی پیدا نشد. عبارت یا فیلترها را تغییر دهید.",
            "No matches. Try another keyword or clear the filters.",
          )
        }}
      </p>
      <button
        v-if="limit < filtered.length"
        class="mx-auto mt-7 flex min-h-[52px] items-center justify-center gap-3 rounded-[14px] border border-[#ffffff29] bg-[#111826bf] px-[23px] font-[560] hover:-translate-y-0.5 hover:border-[#64e7d28c] hover:bg-[#182a35] lang-en:text-sm max-[1120px]:gap-2 max-[1120px]:px-4 max-[940px]:min-h-[46px] max-[940px]:rounded-xl max-[940px]:px-3 max-[940px]:text-sm max-[750px]:min-h-[40px] max-[750px]:px-2.5 max-[750px]:text-xs max-[380px]:px-[9px] lang-en:max-[940px]:text-[13px]"
        @click="limit += 12"
      >
        {{ t("نمایش بیشتر", "Show more") }} <Icon name="lucide:chevron-down" />
      </button>
    </template>
  </section>
</template>
