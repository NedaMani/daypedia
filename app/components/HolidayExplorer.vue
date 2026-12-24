<script setup lang="ts">
import * as m from "#shared/paraglide/messages.js";
import type { CategoryType } from "persian-holidays";
import { calendars, type Calendar, type Observance } from "#shared/types/holiday";
import {
  CATEGORIES,
  categoryLabel,
  categoryMatchesQuery,
  generalCategories,
  organizationCategories,
} from "#shared/utils/holidayCategories";
import { createHolidaySearchIndex, filterHolidaySearch } from "#shared/utils/holidaySearch";
import { monthDay, shiftDay } from "#shared/utils/occurrences";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const props = defineProps<{
  events: Observance[];
  today: Date | null;
  active: boolean;
  loading?: boolean;
  error?: Error | null;
}>();
defineEmits<{ select: [event: Observance]; surprise: []; retry: [] }>();
const { dir, fa, lang, options } = useLocale();
const { calName, number, format } = useHolidayFormat();
const search = ref("");
const calendar = ref<Calendar | "">("");
const month = ref(0);
const limit = ref(12);
const calendarModel = computed({
  get: () => calendar.value || "all",
  set: (value: string) => {
    calendar.value = value === "all" ? "" : (value as Calendar);
  },
});
const calendarLabel = computed(() =>
  calendar.value ? calName(calendar.value) : m.all_calendars({}, options.value),
);
const monthModel = computed({
  get: () => String(month.value),
  set: (value: string) => {
    month.value = Number(value);
  },
});
const monthLabel = computed(() =>
  month.value && months.value[month.value - 1]
    ? months.value[month.value - 1]
    : m.all_months({}, options.value),
);
const selectedCategories = ref<CategoryType[]>([]);
const categoryPanelOpen = ref(false);
const categoryQuery = ref("");
const showAllOrganizations = ref(false);
const ORGANIZATION_PREVIEW = 8;
const categoryOrder = new Map(CATEGORIES.map((category, index) => [category, index]));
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
const candidates = computed(() =>
  props.events.filter(
    ({ calendar: cal, date }) =>
      (!calendar.value || cal === calendar.value) &&
      (!month.value || monthDay(date, basis.value)[0] === month.value),
  ),
);
const searchIndex = computed(() => createHolidaySearchIndex(candidates.value));
const filtered = computed(() =>
  filterHolidaySearch(searchIndex.value, {
    query: search.value,
    categories: selectedCategories.value,
    locale: lang.value,
  }),
);
const categoryCounts = computed(() => {
  const counts = new Map<CategoryType, number>();
  for (const { raw } of props.events) {
    for (const category of new Set(raw.categories)) {
      counts.set(category, (counts.get(category) ?? 0) + 1);
    }
  }
  return counts;
});
const sortedOrganizations = computed(() =>
  [...organizationCategories].sort(
    (a, b) =>
      (categoryCounts.value.get(b) ?? 0) - (categoryCounts.value.get(a) ?? 0) ||
      (categoryOrder.get(a) ?? 0) - (categoryOrder.get(b) ?? 0),
  ),
);
const matchedCategories = computed(() => {
  if (!categoryQuery.value.trim()) return null;
  return {
    general: generalCategories.filter((category) =>
      categoryMatchesQuery(category, categoryQuery.value),
    ),
    organization: sortedOrganizations.value.filter((category) =>
      categoryMatchesQuery(category, categoryQuery.value),
    ),
  };
});
const visibleGeneral = computed(() => matchedCategories.value?.general ?? generalCategories);
const visibleOrganizations = computed(() => {
  if (matchedCategories.value) return matchedCategories.value.organization;
  return showAllOrganizations.value
    ? sortedOrganizations.value
    : sortedOrganizations.value.slice(0, ORGANIZATION_PREVIEW);
});
function toggleCategory(category: CategoryType) {
  selectedCategories.value = selectedCategories.value.includes(category)
    ? selectedCategories.value.filter((item) => item !== category)
    : [...selectedCategories.value, category];
}
watch(calendar, () => {
  month.value = 0;
});
watch([calendar, search, month, selectedCategories], () => {
  limit.value = 12;
});
const hasFilters = computed(
  () => !!(calendar.value || month.value || search.value || selectedCategories.value.length),
);
function reset() {
  search.value = "";
  calendar.value = "";
  month.value = 0;
  selectedCategories.value = [];
  categoryQuery.value = "";
  showAllOrganizations.value = false;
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
        <Icon name="lucide:compass" />{{ m.explore_observances({}, options) }}
      </h2>
      <button
        v-if="active"
        class="flex min-h-[52px] items-center justify-center gap-3 rounded-[14px] border border-[#ffffff29] bg-[#111826bf] px-[23px] font-[560] hover:-translate-y-0.5 hover:border-[#64e7d28c] hover:bg-[#182a35] lang-en:text-sm max-[1120px]:gap-2 max-[1120px]:px-4 max-[940px]:min-h-[46px] max-[940px]:rounded-xl max-[940px]:px-3 max-[940px]:text-sm max-[750px]:min-h-[40px] max-[750px]:px-2.5 max-[750px]:text-xs max-[380px]:px-[9px] lang-en:max-[940px]:text-[13px]"
        :disabled="!events.length"
        @click="$emit('surprise')"
      >
        <Icon name="lucide:shuffle" />{{ m.surprise_me({}, options) }}
      </button>
    </div>
    <div
      class="mt-6 mb-[18px] grid grid-cols-[2fr_1fr_1fr_1.1fr] gap-3 max-[980px]:grid-cols-3 max-[750px]:gap-[7px] max-[620px]:grid-cols-2"
    >
      <label
        class="relative flex min-w-0 items-center gap-[0.6rem] rounded-[13px] border border-line bg-surface text-[#9cacc1] focus-within:border-mint max-[980px]:col-span-full [&_.iconify]:pointer-events-none [&_.iconify]:absolute [&_.iconify]:start-3.5 [&_.iconify]:text-lg"
      >
        <Icon name="lucide:search" />
        <input
          v-model="search"
          type="search"
          autocomplete="off"
          class="h-[52px] w-full appearance-none bg-transparent ps-[42px] pe-3.5 text-[15px] text-ellipsis text-[#ecf1f8] outline-none"
          :aria-label="m.search({}, options)"
          :placeholder="m.search_placeholder({}, options)"
        />
      </label>
      <Select v-model="calendarModel" :dir="dir">
        <SelectTrigger :aria-label="m.calendar({}, options)">
          <span class="flex min-w-0 items-center gap-[0.6rem]">
            <Icon
              name="lucide:calendar-days"
              class="shrink-0 text-lg text-[#9cacc1] max-[750px]:hidden"
              aria-hidden="true"
            />
            <SelectValue :placeholder="m.all_calendars({}, options)">
              {{ calendarLabel }}
            </SelectValue>
          </span>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">{{ m.all_calendars({}, options) }}</SelectItem>
          <SelectItem v-for="cal in calendars" :key="cal" :value="cal">
            {{ calName(cal) }}
          </SelectItem>
        </SelectContent>
      </Select>
      <Select v-model="monthModel" :dir="dir">
        <SelectTrigger :aria-label="m.month_filter({ calendar: calName(basis) }, options)">
          <span class="flex min-w-0 items-center gap-[0.6rem]">
            <Icon
              name="lucide:calendar-range"
              class="shrink-0 text-lg text-[#9cacc1] max-[750px]:hidden"
              aria-hidden="true"
            />
            <SelectValue :placeholder="m.all_months({}, options)">
              {{ monthLabel }}
            </SelectValue>
          </span>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="0">{{ m.all_months({}, options) }}</SelectItem>
          <SelectItem v-for="(label, i) in months" :key="i" :value="String(i + 1)">
            {{ label }}
          </SelectItem>
        </SelectContent>
      </Select>
      <button
        type="button"
        class="relative flex min-h-[52px] min-w-0 items-center gap-[0.6rem] rounded-[13px] border border-line bg-surface px-[13px] text-start text-[15px] text-[#ecf1f8] hover:border-mint hover:text-[#ecf1f8] max-[750px]:min-h-11 max-[750px]:px-2.5 max-[750px]:text-[13px] max-[620px]:col-span-2"
        :class="selectedCategories.length ? 'border-mint/50' : ''"
        :aria-expanded="categoryPanelOpen"
        aria-controls="category-filter-panel"
        @click="categoryPanelOpen = !categoryPanelOpen"
      >
        <Icon name="lucide:tags" class="text-[#9cacc1]" />
        <span class="flex min-w-0 flex-1 items-center gap-2">
          <span class="truncate">{{ m.categories({}, options) }}</span>
          <span
            v-if="selectedCategories.length"
            class="inline-flex min-w-5 items-center justify-center rounded-full bg-mint/15 px-1.5 text-xs text-mint"
            >{{ number(selectedCategories.length) }}</span
          >
        </span>
        <Icon
          name="lucide:chevron-down"
          class="text-[#9cacc1]"
          :class="categoryPanelOpen ? 'rotate-180' : ''"
        />
      </button>
    </div>
    <div
      v-if="categoryPanelOpen"
      id="category-filter-panel"
      class="mb-4 rounded-[16px] border border-line bg-surface/95 p-4 max-[750px]:p-3"
      @keydown.esc="categoryPanelOpen = false"
    >
      <label
        class="relative flex min-w-0 items-center gap-[0.6rem] rounded-xl border border-line bg-[#0b111d] text-[#9cacc1] focus-within:border-mint [&_.iconify]:pointer-events-none [&_.iconify]:absolute [&_.iconify]:start-3 [&_.iconify]:text-base"
      >
        <Icon name="lucide:search" />
        <input
          v-model="categoryQuery"
          type="search"
          autocomplete="off"
          class="h-11 w-full appearance-none bg-transparent ps-[38px] pe-3 text-sm text-ellipsis text-[#ecf1f8] outline-none"
          :aria-label="m.search_categories({}, options)"
          :placeholder="m.search_categories({}, options)"
        />
      </label>
      <div v-if="visibleGeneral.length || visibleOrganizations.length" class="mt-4 grid gap-4">
        <section v-if="visibleGeneral.length" aria-labelledby="general-categories-title">
          <h3 id="general-categories-title" class="mb-2 text-xs font-[620] text-soft">
            {{ m.general_categories({}, options) }}
          </h3>
          <div class="flex flex-wrap gap-2" role="group" aria-labelledby="general-categories-title">
            <button
              v-for="category in visibleGeneral"
              :key="category"
              type="button"
              class="flex min-h-9 items-center gap-1.5 rounded-full border px-3 text-[13px]"
              :class="
                selectedCategories.includes(category)
                  ? 'border-mint/60 bg-mint/15 text-mint'
                  : 'border-line bg-[#0e1624] text-[#c6d2e4] hover:border-mint/40'
              "
              :aria-pressed="selectedCategories.includes(category)"
              @click="toggleCategory(category)"
            >
              <Icon
                v-if="selectedCategories.includes(category)"
                name="lucide:check"
                class="text-sm"
              />
              {{ categoryLabel(category, lang) }}
            </button>
          </div>
        </section>
        <section v-if="visibleOrganizations.length" aria-labelledby="organization-categories-title">
          <h3 id="organization-categories-title" class="mb-2 text-xs font-[620] text-soft">
            {{ m.organization_categories({}, options) }}
          </h3>
          <div
            class="flex flex-wrap gap-2"
            role="group"
            aria-labelledby="organization-categories-title"
          >
            <button
              v-for="category in visibleOrganizations"
              :key="category"
              type="button"
              class="flex min-h-9 items-center gap-1.5 rounded-full border px-3 text-start text-[13px]"
              :class="
                selectedCategories.includes(category)
                  ? 'border-mint/60 bg-mint/15 text-mint'
                  : 'border-line bg-[#0e1624] text-[#c6d2e4] hover:border-mint/40'
              "
              :aria-pressed="selectedCategories.includes(category)"
              @click="toggleCategory(category)"
            >
              <Icon
                v-if="selectedCategories.includes(category)"
                name="lucide:check"
                class="text-sm"
              />
              {{ categoryLabel(category, lang) }}
            </button>
          </div>
          <button
            v-if="!categoryQuery.trim() && organizationCategories.length > ORGANIZATION_PREVIEW"
            type="button"
            class="mt-2 text-xs font-medium text-mint"
            @click="showAllOrganizations = !showAllOrganizations"
          >
            {{
              showAllOrganizations
                ? m.show_fewer_organizations({}, options)
                : m.show_all_organizations(
                    { count: number(organizationCategories.length) },
                    options,
                  )
            }}
          </button>
        </section>
      </div>
      <p v-else class="mt-4 text-sm text-soft" role="status">
        {{ m.no_categories_found({}, options) }}
      </p>
    </div>
    <div v-if="selectedCategories.length" class="mb-4 flex flex-wrap items-center gap-2">
      <span
        v-for="category in selectedCategories"
        :key="category"
        class="flex items-center gap-1.5 rounded-full border border-mint/40 bg-mint/10 py-1 ps-3 pe-1.5 text-xs text-mint"
      >
        {{ categoryLabel(category, lang) }}
        <button
          type="button"
          class="grid size-6 place-items-center rounded-full hover:bg-mint/15"
          :aria-label="m.remove_category({ category: categoryLabel(category, lang) }, options)"
          @click="toggleCategory(category)"
        >
          <Icon name="lucide:x" class="text-xs" />
        </button>
      </span>
    </div>
    <div v-if="!loading && !error" class="mb-4 flex justify-between text-sm text-soft">
      <span aria-live="polite">{{
        m.observance_count({ count: number(filtered.length) }, options)
      }}</span>
      <button v-if="hasFilters" class="flex items-center gap-[0.6rem] text-mint" @click="reset">
        <Icon name="lucide:x" /> {{ m.clear_filters({}, options) }}
      </button>
    </div>
    <div
      v-if="loading"
      class="flex flex-col items-center gap-3.5 py-[55px] text-center text-soft [&_p]:max-w-[34em] [&_p]:leading-[1.8]"
      role="status"
      aria-live="polite"
    >
      <Icon name="lucide:loader-circle" class="animate-spin text-[28px] text-mint" />
      <p>{{ m.loading_observances({}, options) }}</p>
    </div>
    <div
      v-else-if="error"
      class="flex flex-col items-center gap-3.5 py-[55px] text-center text-soft [&_p]:max-w-[34em] [&_p]:leading-[1.8]"
      role="alert"
    >
      <Icon name="lucide:cloud-off" class="text-[28px] text-today" />
      <p>
        {{ m.load_failed({}, options) }}
      </p>
      <button
        class="flex min-h-[52px] items-center justify-center gap-3 rounded-[14px] border border-[#ffffff29] bg-[#111826bf] px-[23px] font-[560] hover:-translate-y-0.5 hover:border-[#64e7d28c] hover:bg-[#182a35] lang-en:text-sm max-[1120px]:gap-2 max-[1120px]:px-4 max-[940px]:min-h-[46px] max-[940px]:rounded-xl max-[940px]:px-3 max-[940px]:text-sm max-[750px]:min-h-[40px] max-[750px]:px-2.5 max-[750px]:text-xs lang-en:max-[940px]:text-[13px]"
        @click="$emit('retry')"
      >
        <Icon name="lucide:refresh-cw" />
        {{ m.try_again({}, options) }}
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
        {{ m.no_matches({}, options) }}
      </p>
      <button
        v-if="limit < filtered.length"
        class="mx-auto mt-7 flex min-h-[52px] items-center justify-center gap-3 rounded-[14px] border border-[#ffffff29] bg-[#111826bf] px-[23px] font-[560] hover:-translate-y-0.5 hover:border-[#64e7d28c] hover:bg-[#182a35] lang-en:text-sm max-[1120px]:gap-2 max-[1120px]:px-4 max-[940px]:min-h-[46px] max-[940px]:rounded-xl max-[940px]:px-3 max-[940px]:text-sm max-[750px]:min-h-[40px] max-[750px]:px-2.5 max-[750px]:text-xs max-[380px]:px-[9px] lang-en:max-[940px]:text-[13px]"
        @click="limit += 12"
      >
        {{ m.show_more({}, options) }} <Icon name="lucide:chevron-down" />
      </button>
    </template>
  </section>
</template>
