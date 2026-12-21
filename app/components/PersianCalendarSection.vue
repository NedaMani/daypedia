<script setup lang="ts">
import type { JalaliDate } from "#shared/types/date";
import {
  HIJRI_MONTHS_FA,
  dateToJalali,
  gregorianFieldsToTehranNoon,
  hijriIranianFromJalali,
  hijriMonthInfo,
  jalaliMonthLength,
  monthGrid42,
  occasionsInMonth,
  occasionsOnGregorian,
  officialHolidayGregorianKeys,
  shiftJalaliMonth,
  tehranDateTime,
  todayInCalendar,
  type CalendarKind,
  type MonthGridCell,
} from "#shared/utils/persianCalendar";
import { JALALI_MONTHS, PERSIAN_WEEKDAYS } from "#shared/utils/jalali";

const { t, fa, lang, format } = useI18nState();
const now = useNow();

type GregorianFields = { gy: number; gm: number; gd: number };

const kind = shallowRef<CalendarKind>("jalali");
const viewed = reactive<Record<CalendarKind, { y: number; m: number } | null>>({
  jalali: null,
  gregorian: null,
  hijri: null,
});
const selectedGregorian = shallowRef<GregorianFields | null>(null);

const todayJalali = computed<JalaliDate | null>(() => (now.value ? dateToJalali(now.value) : null));

watch(
  now,
  (value) => {
    if (!value) return;
    const kinds: CalendarKind[] = ["jalali", "gregorian", "hijri"];
    for (const k of kinds) {
      if (viewed[k]) continue;
      const t = todayInCalendar(k, value);
      if (t) viewed[k] = { y: t.y, m: t.m };
    }
    if (!selectedGregorian.value) {
      const t = tehranDateTime(value);
      selectedGregorian.value = { gy: t.year, gm: t.month, gd: t.day };
    }
  },
  { immediate: true },
);

const viewedCurrent = computed(() => viewed[kind.value]);

const cells = computed<MonthGridCell[]>(() => {
  const v = viewedCurrent.value;
  return v ? monthGrid42(kind.value, v.y, v.m) : [];
});

const selectedJalali = computed<JalaliDate | null>(() =>
  selectedGregorian.value
    ? dateToJalali(
        gregorianFieldsToTehranNoon(
          selectedGregorian.value.gy,
          selectedGregorian.value.gm,
          selectedGregorian.value.gd,
        ),
      )
    : null,
);

function isSelected(cell: MonthGridCell): boolean {
  const s = selectedGregorian.value;
  return Boolean(s && s.gy === cell.gy && s.gm === cell.gm && s.gd === cell.gd);
}

function isCellToday(cell: MonthGridCell): boolean {
  if (!now.value) return false;
  const t = tehranDateTime(now.value);
  return cell.gy === t.year && cell.gm === t.month && cell.gd === t.day;
}

function selectGregorianOf(date: Date): void {
  const t = tehranDateTime(date);
  selectedGregorian.value = { gy: t.year, gm: t.month, gd: t.day };
  const inKind = todayInCalendar(kind.value, date);
  if (inKind) viewed[kind.value] = { y: inKind.y, m: inKind.m };
}

function shiftMonth(delta: number): void {
  const v = viewedCurrent.value;
  if (!v) return;
  if (kind.value === "jalali") {
    const shifted = shiftJalaliMonth(v.y, v.m, delta);
    viewed.jalali = { y: shifted.jy, m: shifted.jm };
    return;
  }
  const total = v.y * 12 + (v.m - 1) + delta;
  viewed[kind.value] = { y: Math.floor(total / 12), m: (total % 12) + 1 };
}

function goToday(): void {
  if (!now.value) return;
  const t = tehranDateTime(now.value);
  selectedGregorian.value = { gy: t.year, gm: t.month, gd: t.day };
  const current = todayInCalendar(kind.value, now.value);
  if (current) viewed[kind.value] = { y: current.y, m: current.m };
}

function selectCell(cell: MonthGridCell): void {
  selectedGregorian.value = { gy: cell.gy, gm: cell.gm, gd: cell.gd };
  if (!cell.inMonth) {
    const inKind = todayInCalendar(
      kind.value,
      gregorianFieldsToTehranNoon(cell.gy, cell.gm, cell.gd),
    );
    if (inKind) viewed[kind.value] = { y: inKind.y, m: inKind.m };
  }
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

function enMonthName(gy: number, gm: number): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    timeZone: "Asia/Tehran",
  }).format(new Date(Date.UTC(gy, gm - 1, 1)));
}

function gregorianRange(): string {
  const v = viewedCurrent.value;
  if (!v) return "";
  if (kind.value === "gregorian") return `${enMonthName(v.y, v.m)} ${v.y}`;
  if (kind.value === "hijri") {
    const info = hijriMonthInfo(v.y, v.m);
    if (!info) return "";
    const endOffset = info.length - 1;
    const end = new Date(Date.UTC(info.start.gy, info.start.gm - 1, info.start.gd + endOffset));
    return `${enMonthName(info.start.gy, info.start.gm)} – ${enMonthName(end.getUTCFullYear(), end.getUTCMonth() + 1)} ${end.getUTCFullYear()}`;
  }
  const first = jalaliToGregorianLocal(v.y, v.m, 1);
  const last = jalaliToGregorianLocal(v.y, v.m, jalaliMonthLength(v.y, v.m));
  return `${enMonthName(first.gy, first.gm)} – ${enMonthName(last.gy, last.gm)} ${last.gy}`;
}

function jalaliToGregorianLocal(jy: number, jm: number, jd: number) {
  const cell = monthGrid42("jalali", jy, jm).find((c) => c.jalali.jd === jd && c.inMonth);
  return { gy: cell?.gy ?? jy + 621, gm: cell?.gm ?? 1 };
}

const monthNames = computed<readonly string[]>(() => {
  if (kind.value === "jalali") {
    if (fa.value) return JALALI_MONTHS;
    const jy = viewed.jalali?.y ?? 1405;
    return Array.from({ length: 12 }, (_, i) =>
      new Intl.DateTimeFormat("en-US", { month: "long", calendar: "persian" }).format(
        gregorianFieldsToTehranNoon(...gregorianOfJalali(jy, i + 1, 1)),
      ),
    );
  }
  if (kind.value === "gregorian") {
    return Array.from({ length: 12 }, (_, i) =>
      format(new Date(Date.UTC(2020, i, 1, 12)), "gregorian", { month: "long" }),
    );
  }
  if (fa.value) return HIJRI_MONTHS_FA;
  const hy = viewed.hijri?.y ?? 1448;
  return Array.from({ length: 12 }, (_, i) => {
    const info = hijriMonthInfo(hy, i + 1);
    return info
      ? new Intl.DateTimeFormat("en-US", {
          month: "long",
          calendar: "islamic-umalqura",
          timeZone: "Asia/Tehran",
        }).format(new Date(Date.UTC(info.start.gy, info.start.gm - 1, info.start.gd, 12)))
      : "";
  });
});

function gregorianOfJalali(jy: number, jm: number, jd: number): [number, number, number] {
  const cell = monthGrid42("jalali", jy, jm).find((c) => c.jalali.jd === jd && c.inMonth);
  return [cell?.gy ?? jy + 621, cell?.gm ?? 1, cell?.gd ?? jd];
}

function toLocaleDigits(n: number): string {
  return n.toLocaleString(fa.value ? "fa" : "en");
}

const monthTitle = computed(() => {
  const v = viewedCurrent.value;
  if (!v) return "";
  return `${monthNames.value[v.m - 1] ?? ""} ${toLocaleDigits(v.y)}`;
});

function pickMonth(m: number): void {
  const v = viewedCurrent.value;
  if (!v) return;
  viewed[kind.value] = { y: v.y, m };
  monthOpen.value = false;
}

function shiftYear(delta: number): void {
  const v = viewedCurrent.value;
  if (!v) return;
  viewed[kind.value] = { y: v.y + delta, m: v.m };
}

// --- Display settings ---
const showGregorian = shallowRef(false);
const showOccasionDots = shallowRef(false);
const settingsOpen = shallowRef(false);

// --- Occasions (real data from the persian-holidays package) ---
const monthOccasions = computed(() => {
  const v = viewedCurrent.value;
  return v ? occasionsInMonth(kind.value, v.y, v.m) : [];
});

/** Official Iranian holidays (persian-holidays isHolidayInIran) as Gregorian day keys. */
const officialHolidayKeys = computed(() => {
  const jy = cells.value.find((c) => c.inMonth)?.jalali.jy ?? todayJalali.value?.jy;
  const keys = new Set<string>();
  if (!jy) return keys;
  for (const year of [jy - 1, jy, jy + 1]) {
    for (const key of officialHolidayGregorianKeys(year)) keys.add(key);
  }
  return keys;
});

function isOfficialHoliday(cell: MonthGridCell): boolean {
  return officialHolidayKeys.value.has(`${cell.gy}-${cell.gm}-${cell.gd}`);
}

const occasionsByLabel = computed(() => {
  const map = new Map<number, string>();
  for (const item of monthOccasions.value) {
    const f = todayInCalendar(kind.value, gregorianFieldsToTehranNoon(item.gy, item.gm, item.gd));
    if (f && !map.has(f.d)) map.set(f.d, item.calendar);
  }
  return map;
});

const selectedOccasions = computed(() =>
  selectedGregorian.value
    ? occasionsOnGregorian(
        selectedGregorian.value.gy,
        selectedGregorian.value.gm,
        selectedGregorian.value.gd,
      )
    : [],
);

const accentByCalendar: Record<string, string> = {
  jalali: "var(--color-jalali)",
  hijri: "var(--color-hijri)",
  gregorian: "var(--color-gregorian)",
};

function dotColor(label: number): string {
  const calendar = occasionsByLabel.value.get(label);
  return calendar ? (accentByCalendar[calendar] ?? "var(--color-mint)") : "transparent";
}

// --- Selected day details ---
const selectedDetails = computed(() => {
  const g = selectedGregorian.value;
  if (!g) return null;
  const instant = gregorianFieldsToTehranNoon(g.gy, g.gm, g.gd);
  const todayG = now.value ? tehranDateTime(now.value) : null;
  return {
    weekday: format(instant, "gregorian", { weekday: "long" }),
    jalaliLabel: format(instant, "jalali", { day: "numeric", month: "long", year: "numeric" }),
    gregorianLabel: format(instant, "gregorian", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }),
    hijriLabel: selectedJalali.value ? hijriIranianFromJalali(selectedJalali.value) : "",
    isToday:
      todayG !== null && g.gy === todayG.year && g.gm === todayG.month && g.gd === todayG.day,
  };
});

// --- Keyboard navigation on the grid ---
function moveSelection(deltaDays: number): void {
  const current = selectedGregorian.value;
  if (!current) return;
  const instant = gregorianFieldsToTehranNoon(current.gy, current.gm, current.gd);
  instant.setUTCDate(instant.getUTCDate() + deltaDays);
  const t = tehranDateTime(instant);
  selectedGregorian.value = { gy: t.year, gm: t.month, gd: t.day };
  const inKind = todayInCalendar(kind.value, instant);
  const v = viewedCurrent.value;
  if (inKind && v && (inKind.y !== v.y || inKind.m !== v.m)) {
    viewed[kind.value] = { y: inKind.y, m: inKind.m };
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

const weekdayLabels = computed(() =>
  fa.value ? [...PERSIAN_WEEKDAYS] : ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"],
);

const shortWeekdayLabels = computed(() =>
  fa.value ? ["ش", "ی", "د", "س", "چ", "پ", "ج"] : ["Sa", "Su", "Mo", "Tu", "We", "Th", "Fr"],
);

const kindOptions = computed(() => [
  { value: "jalali" as const, label: t("شمسی", "Solar Hijri"), icon: "lucide:sun" },
  { value: "gregorian" as const, label: t("میلادی", "Gregorian"), icon: "lucide:globe" },
  { value: "hijri" as const, label: t("قمری", "Lunar Hijri"), icon: "lucide:moon" },
]);

const kindTitle = computed(() =>
  kind.value === "jalali"
    ? t("تقویم هجری شمسی", "Solar Hijri calendar")
    : kind.value === "gregorian"
      ? t("تقویم میلادی", "Gregorian calendar")
      : t("تقویم هجری قمری", "Lunar Hijri calendar"),
);
</script>

<template>
  <section
    class="mt-10 mb-10 rounded-[24px] border border-white/10 bg-[linear-gradient(180deg,#0e1729,#090f1d)] p-5 sm:p-7 sm:mb-14"
    :aria-label="kindTitle"
  >
    <!-- Header -->
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div class="flex items-center gap-3">
        <span
          class="grid size-12 place-items-center rounded-2xl border border-line bg-surface text-mint"
          aria-hidden="true"
        >
          <Icon name="lucide:calendar-days" class="size-6" />
        </span>
        <div>
          <h2 class="text-2xl font-bold text-ink">{{ kindTitle }}</h2>
          <p class="mt-0.5 text-sm text-soft">
            {{ t("همیشه در کنار شما", "Always by your side") }}
          </p>
        </div>
      </div>

      <!-- Month selector -->
      <div ref="selector" class="relative">
        <button
          type="button"
          class="relative flex min-w-64 flex-col items-center rounded-2xl border border-line bg-surface px-8 py-2.5 transition-colors hover:border-mint/50 sm:min-w-80"
          :aria-expanded="monthOpen"
          aria-haspopup="true"
          @click="monthOpen = !monthOpen"
        >
          <Icon
            name="lucide:leaf"
            class="pointer-events-none absolute -start-9 top-1/2 size-10 -translate-y-1/2 -scale-x-100 text-teal-400/60"
            aria-hidden="true"
          />
          <Icon
            name="lucide:leaf"
            class="pointer-events-none absolute -end-9 top-1/2 size-10 -translate-y-1/2 rotate-[20deg] text-teal-400/60"
            aria-hidden="true"
          />
          <span class="flex items-center gap-2 text-xl font-bold text-ink">
            {{ monthTitle }}
            <Icon name="lucide:chevron-down" class="size-4 text-soft" aria-hidden="true" />
          </span>
          <span class="mt-0.5 text-xs text-soft" dir="ltr">{{ gregorianRange() }}</span>
        </button>
        <div
          v-if="monthOpen && viewedCurrent"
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
            <span class="tnum font-bold text-ink">{{ toLocaleDigits(viewedCurrent.y) }}</span>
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
                i + 1 === viewedCurrent.m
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
          class="grid size-12 place-items-center rounded-2xl border border-line bg-surface text-soft transition-colors hover:text-ink"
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
          class="grid size-12 place-items-center rounded-2xl border border-line bg-surface text-soft transition-colors hover:text-ink"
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
          class="flex h-12 items-center gap-2 rounded-2xl border border-line bg-surface px-5 text-base font-semibold text-ink transition-colors hover:border-mint/50"
          @click="goToday"
        >
          <Icon name="lucide:calendar-check" class="size-5" aria-hidden="true" />
          {{ t("امروز", "Today") }}
        </button>
      </div>
    </div>

    <!-- Calendar switcher: Solar / Gregorian / Lunar (same style) -->
    <div class="mt-5 flex justify-center">
      <div
        class="inline-flex rounded-full border border-line bg-surface p-1"
        role="tablist"
        :aria-label="t('نوع تقویم', 'Calendar type')"
      >
        <button
          v-for="option in kindOptions"
          :key="option.value"
          type="button"
          role="tab"
          :aria-selected="kind === option.value"
          class="inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-semibold transition-colors"
          :class="kind === option.value ? 'bg-mint text-[#041d1b]' : 'text-soft hover:text-ink'"
          @click="kind = option.value"
        >
          <Icon :name="option.icon" class="size-4" aria-hidden="true" />
          {{ option.label }}
        </button>
      </div>
    </div>

    <div class="mt-5 grid gap-5 lg:grid-cols-[1fr_340px]">
      <!-- Month grid -->
      <div>
        <div class="grid grid-cols-7 gap-2.5 text-center" role="row">
          <div
            v-for="(label, i) in weekdayLabels"
            :key="label"
            class="truncate rounded-xl px-0.5 py-2 text-[11px] leading-tight sm:text-base"
            :class="
              i === 0
                ? 'bg-gradient-to-l from-indigo-500 to-blue-600 font-bold text-white'
                : 'text-soft'
            "
          >
            <span class="sm:hidden">{{ shortWeekdayLabels[i] }}</span>
            <span class="hidden sm:inline">{{ label }}</span>
          </div>
        </div>
        <p
          v-if="!cells.length"
          class="mt-2 rounded-xl border border-line bg-surface px-4 py-6 text-center text-sm text-soft"
        >
          {{
            t(
              "دادهٔ قمری استهلالی برای این سال موجود نیست.",
              "Estehlal Hijri data is unavailable for this year.",
            )
          }}
        </p>
        <div
          v-else
          class="mt-2 grid grid-cols-7 gap-2.5 outline-none focus-visible:ring-2 focus-visible:ring-mint"
          tabindex="0"
          :aria-label="
            t('روزهای ماه؛ با کلیدهای جهت‌دار حرکت کنید', 'Days of the month; use arrow keys')
          "
          @keydown="onGridKeydown"
        >
          <button
            v-for="cell in cells"
            :key="`${cell.gy}-${cell.gm}-${cell.gd}`"
            type="button"
            class="relative flex aspect-[8/7] flex-col items-center justify-center gap-1 rounded-[14px] border text-[26px] transition-colors"
            :class="[
              isCellToday(cell)
                ? 'border-indigo-400/60 bg-gradient-to-br from-indigo-500 to-blue-600 font-bold text-white'
                : cell.inMonth
                  ? 'border-line bg-surface text-ink hover:border-mint/50'
                  : 'border-line/60 bg-surface/40 text-soft/50 hover:border-mint/40',
              isSelected(cell) ? 'font-bold ring-2 ring-mint' : '',
              cell.inMonth && !isCellToday(cell) && (cell.weekday === 6 || isOfficialHoliday(cell))
                ? 'text-red-400'
                : '',
            ]"
            :aria-label="`${format(gregorianFieldsToTehranNoon(cell.gy, cell.gm, cell.gd), 'jalali', { weekday: 'long', day: 'numeric', month: 'long' })}`"
            :aria-current="isCellToday(cell) ? 'date' : undefined"
            @click="selectCell(cell)"
          >
            <span class="tnum leading-none">{{ toLocaleDigits(cell.label) }}</span>
            <span v-if="showGregorian" class="tnum text-[11px] leading-none opacity-60">
              {{ toLocaleDigits(cell.gd) }}
            </span>
            <span
              v-if="cell.inMonth && showOccasionDots && occasionsByLabel.has(cell.label)"
              class="size-1.5 rounded-full"
              :style="{ background: dotColor(cell.label) }"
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
        <div class="relative overflow-hidden rounded-[20px] border border-line bg-surface p-6">
          <svg
            class="pointer-events-none absolute bottom-0 end-3 hidden h-[86%] w-auto text-indigo-400/80 sm:block"
            viewBox="0 0 100 140"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="dayFlowers" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stop-color="#818cf8" />
                <stop offset="1" stop-color="#2563eb" />
              </linearGradient>
            </defs>
            <path
              d="M50 62 C47 88 53 112 50 138"
              fill="none"
              stroke="#2dd4bf"
              stroke-width="3"
              opacity="0.7"
            />
            <ellipse
              cx="38"
              cy="100"
              rx="16"
              ry="7"
              fill="#2dd4bf"
              opacity="0.45"
              transform="rotate(-32 38 100)"
            />
            <ellipse
              cx="63"
              cy="112"
              rx="15"
              ry="6.5"
              fill="#2dd4bf"
              opacity="0.4"
              transform="rotate(28 63 112)"
            />
            <g fill="url(#dayFlowers)">
              <ellipse cx="50" cy="26" rx="13" ry="23" />
              <ellipse cx="50" cy="26" rx="13" ry="23" transform="rotate(72 50 46)" />
              <ellipse cx="50" cy="26" rx="13" ry="23" transform="rotate(144 50 46)" />
              <ellipse cx="50" cy="26" rx="13" ry="23" transform="rotate(216 50 46)" />
              <ellipse cx="50" cy="26" rx="13" ry="23" transform="rotate(288 50 46)" />
            </g>
            <circle cx="50" cy="46" r="7.5" fill="#1e3a8a" stroke="#93c5fd" stroke-width="1.5" />
          </svg>
          <template v-if="selectedDetails">
            <p class="flex items-center gap-2 text-sm font-semibold text-ink">
              <span
                v-if="selectedDetails.isToday"
                class="size-2 rounded-full bg-emerald-400"
                aria-hidden="true"
              />
              {{ selectedDetails.isToday ? t("امروز", "Today") : selectedDetails.weekday }}
            </p>
            <p class="mt-2 text-2xl font-bold text-ink">{{ selectedDetails.jalaliLabel }}</p>
            <p class="mt-1.5 text-base text-soft">{{ selectedDetails.gregorianLabel }}</p>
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
                :key="`${occasion.calendar}-${occasion.id}-${occasion.gy}`"
                class="flex items-center gap-2 text-sm text-ink"
              >
                <span
                  class="size-2 shrink-0 rounded-full"
                  :style="{ background: accentByCalendar[occasion.calendar] }"
                  aria-hidden="true"
                />
                {{ occasion.title[lang] }}
              </li>
            </ul>
          </template>
          <p v-else class="text-sm text-soft">{{ t("در حال بارگذاری…", "Loading…") }}</p>
        </div>

        <div class="rounded-[20px] border border-line bg-surface p-6">
          <h3 class="flex items-center gap-2 font-bold text-ink">
            <Icon name="lucide:star" class="size-4 text-amber-300" aria-hidden="true" />
            {{ t("مناسبت‌های ماه", "This month’s observances") }}
          </h3>
          <ul v-if="monthOccasions.length" class="mt-4 max-h-80 space-y-5 overflow-y-auto pe-1">
            <li
              v-for="occasion in monthOccasions"
              :key="`${occasion.calendar}-${occasion.id}-${occasion.gy}`"
            >
              <button
                type="button"
                class="flex w-full items-center gap-2 text-start"
                @click="
                  selectGregorianOf(
                    gregorianFieldsToTehranNoon(occasion.gy, occasion.gm, occasion.gd),
                  )
                "
              >
                <span
                  class="mt-1.5 size-2.5 shrink-0 rounded-full"
                  :style="{ background: accentByCalendar[occasion.calendar] }"
                  aria-hidden="true"
                />
                <span class="min-w-0">
                  <span class="tnum block text-sm text-soft">
                    {{
                      format(
                        gregorianFieldsToTehranNoon(occasion.gy, occasion.gm, occasion.gd),
                        kind,
                        {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        },
                      )
                    }}
                  </span>
                  <span class="mt-0.5 block text-lg font-medium leading-snug text-ink">
                    {{ occasion.title[lang] }}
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
