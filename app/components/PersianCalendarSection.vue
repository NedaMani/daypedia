<script setup lang="ts">
import type { JalaliDate } from "#shared/types/date";
import {
  dateToJalali,
  hijriIranianFromJalali,
  jalaliMonthCells,
  jalaliMonthLength,
  jalaliToGregorianFields,
  shiftJalaliMonth,
  type CalendarGridCell,
} from "#shared/utils/persianCalendar";
import { JALALI_MONTHS, PERSIAN_WEEKDAYS } from "#shared/utils/jalali";

const { t, fa, lang, format } = useI18nState();
const now = useNow();
const { events } = useHolidays();

const today = computed<JalaliDate | null>(() => (now.value ? dateToJalali(now.value) : null));
const viewed = shallowRef<JalaliDate | null>(null);
const selected = shallowRef<JalaliDate | null>(null);

watch(
  today,
  (value) => {
    if (!value) return;
    viewed.value ??= { ...value };
    selected.value ??= { ...value };
  },
  { immediate: true },
);

const cells = computed<CalendarGridCell[]>(() =>
  viewed.value ? jalaliMonthCells(viewed.value.jy, viewed.value.jm) : [],
);

const blankCount = computed(() => {
  const weekday = cells.value[0]?.weekday ?? 0;
  return weekday;
});

function sameDay(a: JalaliDate | null, b: JalaliDate | null): boolean {
  return Boolean(a && b && a.jy === b.jy && a.jm === b.jm && a.jd === b.jd);
}

function shiftMonth(delta: number): void {
  if (!viewed.value) return;
  viewed.value = shiftJalaliMonth(viewed.value.jy, viewed.value.jm, delta);
}

function goToday(): void {
  if (!today.value) return;
  viewed.value = { ...today.value };
  selected.value = { ...today.value };
}

function selectDay(jalali: JalaliDate): void {
  selected.value = { ...jalali };
}

// --- Month selector dropdown ---
const monthOpen = shallowRef(false);
const selectorRef = useTemplateRef<HTMLElement>("selector");

function onDocumentClick(event: MouseEvent): void {
  if (!monthOpen.value) return;
  const root = selectorRef.value;
  if (root && event.target instanceof Node && !root.contains(event.target)) {
    monthOpen.value = false;
  }
}

onMounted(() => document.addEventListener("click", onDocumentClick));
onBeforeUnmount(() => document.removeEventListener("click", onDocumentClick));

const gregorianRange = computed(() => {
  if (!viewed.value) return "";
  const first = jalaliToGregorianFields({ ...viewed.value, jd: 1 });
  const lastDay = jalaliMonthLength(viewed.value.jy, viewed.value.jm);
  const last = jalaliToGregorianFields({ ...viewed.value, jd: lastDay });
  const monthName = (gy: number, gm: number) =>
    new Intl.DateTimeFormat("en-US", { month: "long", timeZone: "Asia/Tehran" }).format(
      new Date(Date.UTC(gy, gm - 1, 1)),
    );
  return `${monthName(first.gy, first.gm)} – ${monthName(last.gy, last.gm)} ${last.gy}`;
});

const monthTitle = computed(() => {
  if (!viewed.value) return "";
  const monthName = fa.value
    ? (JALALI_MONTHS[viewed.value.jm - 1] ?? "")
    : new Intl.DateTimeFormat("en-US", { month: "long", calendar: "persian" }).format(
        jalaliInstant(viewed.value),
      );
  return `${monthName} ${toLocaleDigits(viewed.value.jy)}`;
});

function jalaliInstant(j: JalaliDate): Date {
  const g = jalaliToGregorianFields(j);
  return new Date(Date.UTC(g.gy, g.gm - 1, g.gd, 12));
}

function toLocaleDigits(n: number): string {
  return n.toLocaleString(fa.value ? "fa" : "en");
}

function pickMonth(jm: number): void {
  if (!viewed.value) return;
  viewed.value = { jy: viewed.value.jy, jm, jd: 1 };
  monthOpen.value = false;
}

function shiftYear(delta: number): void {
  if (!viewed.value) return;
  viewed.value = { ...viewed.value, jy: viewed.value.jy + delta };
}

// --- Display settings ---
const showGregorian = shallowRef(false);
const showOccasionDots = shallowRef(true);
const settingsOpen = shallowRef(false);

// --- Occasions (real data from useHolidays) ---
const monthOccasions = computed(() => {
  if (!viewed.value) return [];
  const { jy, jm } = viewed.value;
  return events.value
    .filter((event) => {
      const j = dateToJalali(event.date);
      return j.jy === jy && j.jm === jm;
    })
    .sort((a, b) => dateToJalali(a.date).jd - dateToJalali(b.date).jd);
});

const occasionsByDay = computed(() => {
  const map = new Map<number, string>();
  for (const event of monthOccasions.value) {
    const j = dateToJalali(event.date);
    if (!map.has(j.jd)) map.set(j.jd, event.calendar);
  }
  return map;
});

const selectedOccasions = computed(() =>
  selected.value
    ? events.value.filter((event) => sameDay(dateToJalali(event.date), selected.value))
    : [],
);

function dotColor(jd: number): string {
  const calendar = occasionsByDay.value.get(jd);
  return calendar ? (accentByCalendar[calendar] ?? "var(--color-mint)") : "transparent";
}

const accentByCalendar: Record<string, string> = {
  jalali: "var(--color-jalali)",
  hijri: "var(--color-hijri)",
  gregorian: "var(--color-gregorian)",
};

// --- Selected day details ---
const selectedDetails = computed(() => {
  const j = selected.value;
  if (!j) return null;
  const instant = jalaliInstant(j);
  return {
    weekday: format(instant, "jalali", { weekday: "long" }),
    jalaliLabel: `${format(instant, "jalali", { day: "numeric", month: "long", year: "numeric" })}`,
    gregorianLabel: format(instant, "gregorian", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }),
    hijriLabel: hijriIranianFromJalali(j),
    isToday: sameDay(j, today.value),
  };
});

// --- Keyboard navigation on the grid ---
function moveSelection(deltaDays: number): void {
  if (!selected.value) return;
  const instant = jalaliInstant(selected.value);
  instant.setUTCDate(instant.getUTCDate() + deltaDays);
  const next = dateToJalali(instant);
  selected.value = next;
  if (viewed.value && (next.jy !== viewed.value.jy || next.jm !== viewed.value.jm)) {
    viewed.value = { ...next, jd: 1 };
  }
}

function onGridKeydown(event: KeyboardEvent): void {
  const step = fa.value
    ? { ArrowLeft: 1, ArrowRight: -1, ArrowDown: 7, ArrowUp: -7 }
    : { ArrowLeft: -1, ArrowRight: 1, ArrowDown: 7, ArrowUp: -7 };
  const delta = step[event.key as keyof typeof step];
  if (delta !== undefined) {
    event.preventDefault();
    moveSelection(delta);
  } else if (event.key === "PageDown") {
    event.preventDefault();
    shiftMonth(1);
  } else if (event.key === "PageUp") {
    event.preventDefault();
    shiftMonth(-1);
  }
}

const monthNames = computed<readonly string[]>(() => {
  if (fa.value) return JALALI_MONTHS;
  const jy = viewed.value?.jy ?? 1405;
  return Array.from({ length: 12 }, (_, i) =>
    new Intl.DateTimeFormat("en-US", { month: "long", calendar: "persian" }).format(
      jalaliInstant({ jy, jm: i + 1, jd: 1 }),
    ),
  );
});

const weekdayLabels = computed(() =>
  fa.value ? [...PERSIAN_WEEKDAYS] : ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"],
);
</script>

<template>
  <section
    class="rounded-[22px] border border-line bg-panel p-4 sm:p-6"
    :aria-label="t('تقویم هجری شمسی', 'Solar Hijri calendar')"
  >
    <!-- Header -->
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div class="flex items-center gap-3">
        <span
          class="grid size-11 place-items-center rounded-xl border border-line bg-surface text-mint"
          aria-hidden="true"
        >
          <Icon name="lucide:calendar-days" class="size-5" />
        </span>
        <div>
          <h2 class="text-lg font-bold text-ink">
            {{ t("تقویم هجری شمسی", "Solar Hijri calendar") }}
          </h2>
          <p class="text-xs text-soft">{{ t("همیشه در کنار شما", "Always by your side") }}</p>
        </div>
      </div>

      <!-- Month selector -->
      <div ref="selector" class="relative">
        <button
          type="button"
          class="flex min-w-52 flex-col items-center rounded-2xl border border-line bg-surface px-5 py-2 transition-colors hover:border-mint/50"
          :aria-expanded="monthOpen"
          aria-haspopup="true"
          @click="monthOpen = !monthOpen"
        >
          <span class="flex items-center gap-2 text-base font-bold text-ink">
            {{ monthTitle }}
            <Icon name="lucide:chevron-down" class="size-4 text-soft" aria-hidden="true" />
          </span>
          <span class="text-xs text-soft" dir="ltr">{{ gregorianRange }}</span>
        </button>
        <div
          v-if="monthOpen && viewed"
          class="absolute left-1/2 top-full z-30 mt-2 w-72 -translate-x-1/2 rounded-2xl border border-line bg-surface-elevated p-3"
        >
          <div class="mb-2 flex items-center justify-between">
            <button
              type="button"
              class="rounded-lg p-1.5 text-soft transition-colors hover:bg-white/10 hover:text-ink"
              :aria-label="t('سال قبل', 'Previous year')"
              @click="shiftYear(-1)"
            >
              <Icon name="lucide:chevron-right" class="size-4" aria-hidden="true" />
            </button>
            <span class="tnum font-bold text-ink">{{ toLocaleDigits(viewed.jy) }}</span>
            <button
              type="button"
              class="rounded-lg p-1.5 text-soft transition-colors hover:bg-white/10 hover:text-ink"
              :aria-label="t('سال بعد', 'Next year')"
              @click="shiftYear(1)"
            >
              <Icon name="lucide:chevron-left" class="size-4" aria-hidden="true" />
            </button>
          </div>
          <div class="grid grid-cols-3 gap-1.5">
            <button
              v-for="(name, i) in monthNames"
              :key="name"
              type="button"
              class="tnum rounded-lg px-2 py-2 text-sm transition-colors"
              :class="
                i + 1 === viewed.jm
                  ? 'bg-mint font-bold text-[#041d1b]'
                  : 'text-soft hover:bg-white/10 hover:text-ink'
              "
              @click="pickMonth(i + 1)"
            >
              {{ name }}
            </button>
          </div>
        </div>
      </div>

      <div class="flex items-center gap-2">
        <button
          type="button"
          class="rounded-xl border border-line bg-surface p-2.5 text-soft transition-colors hover:text-ink"
          :aria-label="t('ماه قبل', 'Previous month')"
          @click="shiftMonth(-1)"
        >
          <Icon
            :name="fa ? 'lucide:chevron-right' : 'lucide:chevron-left'"
            class="size-4"
            aria-hidden="true"
          />
        </button>
        <button
          type="button"
          class="rounded-xl border border-line bg-surface p-2.5 text-soft transition-colors hover:text-ink"
          :aria-label="t('ماه بعد', 'Next month')"
          @click="shiftMonth(1)"
        >
          <Icon
            :name="fa ? 'lucide:chevron-left' : 'lucide:chevron-right'"
            class="size-4"
            aria-hidden="true"
          />
        </button>
        <button
          type="button"
          class="flex items-center gap-1.5 rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-mint/50"
          @click="goToday"
        >
          <Icon name="lucide:calendar-check" class="size-4" aria-hidden="true" />
          {{ t("امروز", "Today") }}
        </button>
      </div>
    </div>

    <div class="mt-5 grid gap-5 lg:grid-cols-[1fr_340px]">
      <!-- Month grid -->
      <div>
        <div class="grid grid-cols-7 gap-1.5 text-center" role="row">
          <div
            v-for="(label, i) in weekdayLabels"
            :key="label"
            class="rounded-lg py-1.5 text-sm"
            :class="
              i === 0
                ? 'bg-gradient-to-l from-indigo-500 to-blue-600 font-bold text-white'
                : 'text-soft'
            "
          >
            {{ label }}
          </div>
        </div>
        <div
          class="mt-1.5 grid grid-cols-7 gap-1.5 outline-none focus-visible:ring-2 focus-visible:ring-mint"
          tabindex="0"
          :aria-label="
            t('روزهای ماه؛ با کلیدهای جهت‌دار حرکت کنید', 'Days of the month; use arrow keys')
          "
          @keydown="onGridKeydown"
        >
          <span v-for="n in blankCount" :key="`blank-${n}`" aria-hidden="true" />
          <button
            v-for="cell in cells"
            :key="cell.jalali.jd"
            type="button"
            class="relative flex aspect-square flex-col items-center justify-center gap-0.5 rounded-xl border text-lg transition-colors"
            :class="[
              sameDay(cell.jalali, today)
                ? 'border-indigo-400/60 bg-gradient-to-br from-indigo-500 to-blue-600 font-bold text-white'
                : 'border-line bg-surface text-ink hover:border-mint/50',
              sameDay(cell.jalali, selected) ? 'font-bold ring-2 ring-mint' : '',
              cell.weekday === 6 && !sameDay(cell.jalali, today) ? 'text-red-400' : '',
            ]"
            :aria-label="`${format(jalaliInstant(cell.jalali), 'jalali', { weekday: 'long', day: 'numeric', month: 'long' })}`"
            :aria-current="sameDay(cell.jalali, today) ? 'date' : undefined"
            @click="selectDay(cell.jalali)"
          >
            <span class="tnum leading-none">{{ toLocaleDigits(cell.jalali.jd) }}</span>
            <span v-if="showGregorian" class="tnum text-[11px] leading-none opacity-60">
              {{ toLocaleDigits(cell.gregorianDay) }}
            </span>
            <span
              v-if="showOccasionDots && occasionsByDay.has(cell.jalali.jd)"
              class="size-1.5 rounded-full"
              :style="{ background: dotColor(cell.jalali.jd) }"
              aria-hidden="true"
            />
          </button>
        </div>

        <!-- Legend + display settings -->
        <div
          class="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line pt-3 text-xs text-soft"
        >
          <span class="inline-flex items-center gap-1.5">
            <span
              class="size-2.5 rounded-full bg-gradient-to-br from-indigo-500 to-blue-600"
              aria-hidden="true"
            />
            {{ t("امروز", "Today") }}
          </span>
          <span class="inline-flex items-center gap-1.5">
            <span class="size-2.5 rounded-full bg-red-400" aria-hidden="true" />
            {{ t("تعطیلات رسمی", "Official holidays") }}
          </span>
          <span class="inline-flex items-center gap-1.5">
            <span class="size-2.5 rounded-full bg-emerald-400" aria-hidden="true" />
            {{ t("مناسبت‌ها", "Observances") }}
          </span>
          <button
            type="button"
            class="ms-auto inline-flex items-center gap-1.5 rounded-lg px-2 py-1 transition-colors hover:text-ink"
            :aria-expanded="settingsOpen"
            @click="settingsOpen = !settingsOpen"
          >
            <Icon name="lucide:settings-2" class="size-4" aria-hidden="true" />
            {{ t("تنظیمات نمایش", "Display settings") }}
            <Icon name="lucide:chevron-down" class="size-3.5" aria-hidden="true" />
          </button>
        </div>
        <div
          v-if="settingsOpen"
          class="mt-2 flex flex-wrap gap-4 rounded-xl border border-line bg-surface px-4 py-3 text-sm text-soft"
        >
          <label class="flex cursor-pointer items-center gap-2">
            <input v-model="showGregorian" type="checkbox" class="size-4 accent-mint" />
            {{ t("نمایش روزهای میلادی", "Show Gregorian days") }}
          </label>
          <label class="flex cursor-pointer items-center gap-2">
            <input v-model="showOccasionDots" type="checkbox" class="size-4 accent-mint" />
            {{ t("نمایش نشانه مناسبت‌ها", "Show occasion dots") }}
          </label>
        </div>
      </div>

      <!-- Sidebar: selected day + month occasions -->
      <aside class="flex flex-col gap-4">
        <div class="relative overflow-hidden rounded-2xl border border-line bg-surface p-5">
          <Icon
            name="lucide:flower-2"
            class="pointer-events-none absolute -end-2 -top-2 size-20 text-indigo-400/30"
            aria-hidden="true"
          />
          <template v-if="selectedDetails">
            <p class="flex items-center gap-2 text-sm font-semibold text-ink">
              <span
                v-if="selectedDetails.isToday"
                class="size-2 rounded-full bg-emerald-400"
                aria-hidden="true"
              />
              {{ selectedDetails.isToday ? t("امروز", "Today") : selectedDetails.weekday }}
            </p>
            <p class="mt-2 text-xl font-bold text-ink">{{ selectedDetails.jalaliLabel }}</p>
            <p class="mt-1 text-sm text-soft">{{ selectedDetails.gregorianLabel }}</p>
            <p v-if="selectedDetails.hijriLabel" class="mt-1 text-sm text-soft">
              {{ selectedDetails.hijriLabel }}
            </p>
            <ul
              v-if="selectedOccasions.length"
              class="mt-3 space-y-1.5"
              :aria-label="t('مناسبت‌های این روز', 'Occasions on this day')"
            >
              <li
                v-for="occasion in selectedOccasions"
                :key="occasion.raw.id"
                class="flex items-center gap-2 text-sm text-ink"
              >
                <span
                  class="size-2 shrink-0 rounded-full"
                  :style="{ background: accentByCalendar[occasion.calendar] }"
                  aria-hidden="true"
                />
                {{ occasion.raw.title[lang] }}
              </li>
            </ul>
          </template>
          <p v-else class="text-sm text-soft">{{ t("در حال بارگذاری…", "Loading…") }}</p>
        </div>

        <div class="rounded-2xl border border-line bg-surface p-5">
          <h3 class="flex items-center gap-2 font-bold text-ink">
            <Icon name="lucide:star" class="size-4 text-amber-300" aria-hidden="true" />
            {{ t("مناسبت‌های ماه", "This month’s observances") }}
          </h3>
          <ul v-if="monthOccasions.length" class="mt-3 space-y-3">
            <li v-for="occasion in monthOccasions" :key="occasion.raw.id">
              <button
                type="button"
                class="flex w-full items-center gap-2 text-start"
                @click="selectDay(dateToJalali(occasion.date))"
              >
                <span
                  class="size-2.5 shrink-0 rounded-full"
                  :style="{ background: accentByCalendar[occasion.calendar] }"
                  aria-hidden="true"
                />
                <span class="min-w-0">
                  <span class="tnum block text-xs text-soft">
                    {{
                      format(occasion.date, "jalali", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })
                    }}
                  </span>
                  <span class="block truncate text-sm font-medium text-ink">
                    {{ occasion.raw.title[lang] }}
                  </span>
                </span>
              </button>
            </li>
          </ul>
          <p v-else class="mt-3 text-sm text-soft">
            {{
              t("مناسبت رسمی ثبت‌شده‌ای در این ماه نیست.", "No observances listed for this month.")
            }}
          </p>
          <NuxtLink
            to="/explorer"
            class="mt-4 flex items-center justify-between rounded-xl border border-line bg-page px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-mint/50"
          >
            {{ t("مشاهده همه مناسبت‌ها", "View all observances") }}
            <Icon
              :name="fa ? 'lucide:chevron-left' : 'lucide:chevron-right'"
              class="size-4 text-soft"
              aria-hidden="true"
            />
          </NuxtLink>
        </div>
      </aside>
    </div>
  </section>
</template>
