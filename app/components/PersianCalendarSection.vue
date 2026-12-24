<script setup lang="ts">
import * as m from "#shared/paraglide/messages.js";
import { hijriMonthName } from "#shared/utils/format";
import type { JalaliDate } from "#shared/types/date";
import {
  gregorianFieldsToTehranNoon,
  hijriFieldsFromGregorian,
  monthGrid42,
  officialHolidayGregorianKeys,
  occasionsInMonth,
  occasionsOnGregorian,
  todayInCalendar,
  type CalendarKind,
  type MonthGridCell,
} from "#shared/utils/persianCalendar";
import {
  dateToJalali,
  jalaliToGregorianFields,
  jalaliMonthLength,
  shiftJalaliMonth,
  tehranDateTime,
} from "#shared/utils/jalali";

const { fa, lang, dir, options } = useLocale();
const { format } = useHolidayFormat();
const now = useNow();

type GregorianFields = { gy: number; gm: number; gd: number };

/** Primary calendar follows the page language: Solar in Persian, Gregorian in English. */
const primaryKind = computed<CalendarKind>(() => (fa.value ? "jalali" : "gregorian"));

const viewed = shallowRef<{ y: number; m: number } | null>(null);
const selectedGregorian = shallowRef<GregorianFields | null>(null);

const todayJalali = computed<JalaliDate | null>(() => (now.value ? dateToJalali(now.value) : null));

function seedViewed(): void {
  if (!now.value || viewed.value) return;
  const current = todayInCalendar(primaryKind.value, now.value);
  if (current) viewed.value = { y: current.y, m: current.m };
  if (!selectedGregorian.value) {
    const t = tehranDateTime(now.value);
    selectedGregorian.value = { gy: t.year, gm: t.month, gd: t.day };
  }
}

watch(now, seedViewed, { immediate: true });
watch(primaryKind, () => {
  if (!now.value) return;
  const current = todayInCalendar(primaryKind.value, now.value);
  if (current) viewed.value = { y: current.y, m: current.m };
});

const cells = computed<MonthGridCell[]>(() =>
  viewed.value ? monthGrid42(primaryKind.value, viewed.value.y, viewed.value.m) : [],
);

const cellRows = computed<MonthGridCell[][]>(() => {
  const rows: MonthGridCell[][] = [];
  for (let i = 0; i < cells.value.length; i += 7) rows.push(cells.value.slice(i, i + 7));
  return rows;
});

function weekNumber(row: MonthGridCell[]): number {
  const first = row[0];
  if (!first) return 0;
  let doy = first.jalali.jd;
  for (let m = 1; m < first.jalali.jm; m++) doy += jalaliMonthLength(first.jalali.jy, m);
  return Math.floor((doy - 1) / 7) + 1;
}

function selectGregorianOf(date: Date): void {
  const t = tehranDateTime(date);
  selectedGregorian.value = { gy: t.year, gm: t.month, gd: t.day };
  const inPrimary = todayInCalendar(primaryKind.value, date);
  if (inPrimary) viewed.value = { y: inPrimary.y, m: inPrimary.m };
}

function isCellToday(cell: MonthGridCell): boolean {
  if (!now.value) return false;
  const t = tehranDateTime(now.value);
  return cell.gy === t.year && cell.gm === t.month && cell.gd === t.day;
}

function isSelected(cell: MonthGridCell): boolean {
  const s = selectedGregorian.value;
  return Boolean(s && s.gy === cell.gy && s.gm === cell.gm && s.gd === cell.gd);
}

function selectCell(cell: MonthGridCell): void {
  selectedGregorian.value = { gy: cell.gy, gm: cell.gm, gd: cell.gd };
  if (!cell.inMonth) {
    const inPrimary = todayInCalendar(
      primaryKind.value,
      gregorianFieldsToTehranNoon(cell.gy, cell.gm, cell.gd),
    );
    if (inPrimary) viewed.value = { y: inPrimary.y, m: inPrimary.m };
  }
}

function shiftMonth(delta: number): void {
  const v = viewed.value;
  if (!v) return;
  if (primaryKind.value === "jalali") {
    const shifted = shiftJalaliMonth(v.y, v.m, delta);
    viewed.value = { y: shifted.jy, m: shifted.jm };
    return;
  }
  const total = v.y * 12 + (v.m - 1) + delta;
  viewed.value = { y: Math.floor(total / 12), m: (total % 12) + 1 };
}

function goToday(): void {
  if (!now.value) return;
  const t = tehranDateTime(now.value);
  selectedGregorian.value = { gy: t.year, gm: t.month, gd: t.day };
  const current = todayInCalendar(primaryKind.value, now.value);
  if (current) viewed.value = { y: current.y, m: current.m };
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

const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";
const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
function toArDigits(n: number): string {
  return String(n).replace(/\d/g, (d) => AR_DIGITS[Number(d)] ?? d);
}
function toFaDigitsLocal(n: number): string {
  return String(n).replace(/\d/g, (d) => FA_DIGITS[Number(d)] ?? d);
}

const monthRanges = computed(() => {
  if (!viewed.value) return { gregorian: "", hijri: "" };
  const firstDay = cells.value.find((c) => c.inMonth);
  const lastDay = [...cells.value].reverse().find((c) => c.inMonth);
  if (!firstDay || !lastDay) return { gregorian: "", hijri: "" };
  const gregorianMonth = (cell: MonthGridCell) =>
    format(gregorianFieldsToTehranNoon(cell.gy, cell.gm, cell.gd), "gregorian", { month: "long" });
  const gregorian = m.month_range(
    {
      first: gregorianMonth(firstDay),
      last: gregorianMonth(lastDay),
      year: toLocaleDigits(lastDay.gy),
    },
    options.value,
  );
  const hFirst = hijriFieldsFromGregorian(firstDay.gy, firstDay.gm, firstDay.gd);
  const hLast = hijriFieldsFromGregorian(lastDay.gy, lastDay.gm, lastDay.gd);
  const hijri =
    hFirst && hLast
      ? m.month_range(
          {
            first: hijriMonthName(hFirst.m, lang.value),
            last: hijriMonthName(hLast.m, lang.value),
            year: fa.value ? toArDigits(hLast.y) : String(hLast.y),
          },
          options.value,
        )
      : "";
  return { gregorian, hijri };
});

const monthNames = computed<readonly string[]>(() => {
  const year = viewed.value?.y;
  if (!year) return [];
  const kind = primaryKind.value;
  return Array.from({ length: 12 }, (_, i) => {
    const { gy, gm, gd } =
      kind === "jalali"
        ? jalaliToGregorianFields({ jy: year, jm: i + 1, jd: 1 })
        : { gy: year, gm: i + 1, gd: 1 };
    return format(gregorianFieldsToTehranNoon(gy, gm, gd), kind, { month: "long" });
  });
});

function toLocaleDigits(n: number): string {
  return n.toLocaleString(lang.value, { useGrouping: false });
}

const monthTitle = computed(() => {
  const v = viewed.value;
  if (!v) return "";
  return m.month_year(
    { month: monthNames.value[v.m - 1]!, year: toLocaleDigits(v.y) },
    options.value,
  );
});

function pickMonth(m: number): void {
  if (!viewed.value) return;
  viewed.value = { y: viewed.value.y, m };
  monthOpen.value = false;
}

function shiftYear(delta: number): void {
  if (!viewed.value) return;
  viewed.value = { y: viewed.value.y + delta, m: viewed.value.m };
}

// --- Season strip (reference: spring/summer/autumn/winter segments) ---
const activeSeason = computed(() => {
  const v = viewed.value;
  if (!v) return 0;
  if (primaryKind.value === "jalali") {
    return v.m <= 3 ? 0 : v.m <= 6 ? 1 : v.m <= 9 ? 2 : 3;
  }
  return v.m >= 3 && v.m <= 5 ? 0 : v.m >= 6 && v.m <= 8 ? 1 : v.m >= 9 && v.m <= 11 ? 2 : 3;
});

// --- Display settings ---
const showMargins = shallowRef(true);
const showOccasionDots = shallowRef(true);
const settingsOpen = shallowRef(false);

// --- Occasions (real data from the persian-holidays package) ---
const monthOccasions = computed(() => {
  const v = viewed.value;
  return v ? occasionsInMonth(primaryKind.value, v.y, v.m) : [];
});

/** Remounts the month scroll area on every month change so its list always starts at the top. */
const viewedMonthKey = computed(() => {
  const v = viewed.value;
  return v ? `${primaryKind.value}:${v.y}-${v.m}` : "";
});

const occasionsByDay = computed(() => {
  const map = new Map<string, string[]>();
  for (const cell of cells.value) {
    const items = occasionsOnGregorian(cell.gy, cell.gm, cell.gd);
    if (items.length)
      map.set(
        `${cell.gy}-${cell.gm}-${cell.gd}`,
        items.map((i) => i.calendar),
      );
  }
  return map;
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

/** Occasions of the selected day (today by default, any clicked day after). */
const selectedOccasions = computed(() =>
  selectedGregorian.value
    ? occasionsOnGregorian(
        selectedGregorian.value.gy,
        selectedGregorian.value.gm,
        selectedGregorian.value.gd,
      )
    : [],
);

const selectedIsToday = computed(() => {
  const g = selectedGregorian.value;
  const t = now.value ? tehranDateTime(now.value) : null;
  return Boolean(g && t && g.gy === t.year && g.gm === t.month && g.gd === t.day);
});

const selectedDayLabel = computed(() => {
  const g = selectedGregorian.value;
  if (!g) return "";
  return format(gregorianFieldsToTehranNoon(g.gy, g.gm, g.gd), primaryKind.value, {
    day: "numeric",
    month: fa.value ? "long" : "short",
    year: "numeric",
  });
});

const selectedOccasionsTitle = computed(() =>
  selectedIsToday.value || !selectedDayLabel.value
    ? m.today_observance({}, options.value)
    : m.observances_for({ date: selectedDayLabel.value }, options.value),
);

const accentByCalendar: Record<string, string> = {
  jalali: "var(--color-jalali)",
  hijri: "var(--color-hijri)",
  gregorian: "var(--color-gregorian)",
};

function dotColors(cell: MonthGridCell): string[] {
  const calendars = occasionsByDay.value.get(`${cell.gy}-${cell.gm}-${cell.gd}`) ?? [];
  return calendars.slice(0, 4).map((cal) => accentByCalendar[cal] ?? "var(--color-mint)");
}

// Margin numbers: other two calendars (Gregorian Latin, Hijri Arabic-Indic,
// Jalali Persian digits), ordered per page language like the reference.
function marginNumbers(cell: MonthGridCell): readonly string[] {
  const hijri = hijriFieldsFromGregorian(cell.gy, cell.gm, cell.gd);
  const hijriText = hijri ? toArDigits(hijri.d) : "";
  if (primaryKind.value === "jalali") {
    return [hijriText, String(cell.gd)];
  }
  return [toFaDigitsLocal(cell.jalali.jd), hijriText];
}

// --- Keyboard navigation on the grid ---
function moveSelection(deltaDays: number): void {
  const current = selectedGregorian.value;
  if (!current) return;
  const instant = gregorianFieldsToTehranNoon(current.gy, current.gm, current.gd);
  instant.setUTCDate(instant.getUTCDate() + deltaDays);
  const t = tehranDateTime(instant);
  selectedGregorian.value = { gy: t.year, gm: t.month, gd: t.day };
  const inPrimary = todayInCalendar(primaryKind.value, instant);
  const v = viewed.value;
  if (inPrimary && v && (inPrimary.y !== v.y || inPrimary.m !== v.m)) {
    viewed.value = { y: inPrimary.y, m: inPrimary.m };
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

const seasons = computed(() => [
  m.spring({}, options.value),
  m.summer({}, options.value),
  m.autumn({}, options.value),
  m.winter({}, options.value),
]);
const weekdayLabels = computed(() => [
  m.saturday({}, options.value),
  m.sunday({}, options.value),
  m.monday({}, options.value),
  m.tuesday({}, options.value),
  m.wednesday({}, options.value),
  m.thursday({}, options.value),
  m.friday({}, options.value),
]);
const shortWeekdayLabels = computed(() => [
  m.saturday_short({}, options.value),
  m.sunday_short({}, options.value),
  m.monday_short({}, options.value),
  m.tuesday_short({}, options.value),
  m.wednesday_short({}, options.value),
  m.thursday_short({}, options.value),
  m.friday_short({}, options.value),
]);
const kindTitle = computed(() =>
  primaryKind.value === "jalali"
    ? m.solar_calendar({}, options.value)
    : m.gregorian_calendar({}, options.value),
);
</script>

<template>
  <section
    class="mt-10 mb-10 rounded-[24px] border border-white/10 bg-[linear-gradient(180deg,#0e1729,#090f1d)] p-5 sm:mb-14 sm:p-7"
    :aria-label="kindTitle"
  >
    <!-- Header -->
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div class="flex min-w-[210px] shrink-0 items-center gap-3">
        <span
          class="grid size-12 place-items-center rounded-2xl border border-line bg-surface text-mint"
          aria-hidden="true"
        >
          <Icon name="lucide:calendar-days" class="size-6" />
        </span>
        <div>
          <h2 class="text-2xl font-bold text-ink">{{ kindTitle }}</h2>
          <p class="mt-0.5 text-sm text-soft">
            {{ m.always_by_your_side({}, options) }}
          </p>
        </div>
      </div>

      <!-- Month selector -->
      <div ref="selector" class="relative">
        <button
          type="button"
          class="relative flex w-64 shrink-0 flex-col items-center rounded-2xl border border-line bg-surface px-8 py-2.5 transition-colors hover:border-mint/50 sm:w-80"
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
          <span class="mt-0.5 text-xs text-soft">{{ monthRanges.gregorian }}</span>
          <span class="mt-0.5 text-[11px] leading-tight text-soft">{{ monthRanges.hijri }}</span>
        </button>
        <div
          v-if="monthOpen && viewed"
          class="absolute left-1/2 top-full z-30 mt-2 w-72 -translate-x-1/2 rounded-2xl border border-line bg-surface-elevated p-3"
        >
          <div class="mb-2 flex items-center justify-between">
            <button
              type="button"
              class="rounded-lg p-1.5 text-soft transition-colors hover:bg-white/10 hover:text-ink"
              :aria-label="m.previous_year({}, options)"
              @click="shiftYear(-1)"
            >
              <Icon name="lucide:chevron-right" class="size-4" aria-hidden="true" />
            </button>
            <span class="tnum font-bold text-ink">{{ toLocaleDigits(viewed.y) }}</span>
            <button
              type="button"
              class="rounded-lg p-1.5 text-soft transition-colors hover:bg-white/10 hover:text-ink"
              :aria-label="m.next_year({}, options)"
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
                i + 1 === viewed.m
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

      <div class="flex shrink-0 items-center gap-2">
        <button
          type="button"
          class="grid size-12 place-items-center rounded-2xl border border-line bg-surface text-soft transition-colors hover:text-ink"
          :aria-label="m.previous_month({}, options)"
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
          :aria-label="m.next_month({}, options)"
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
          {{ m.today({}, options) }}
        </button>
      </div>
    </div>

    <div class="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-[1fr_340px]">
      <!-- Month grid -->
      <div>
        <!-- Season strip -->
        <div class="grid grid-cols-4 pb-2 text-center text-sm" aria-hidden="true">
          <span
            v-for="(season, i) in seasons"
            :key="season"
            :class="i === activeSeason ? 'font-bold text-amber-400' : 'text-soft/70'"
          >
            {{ season }}
          </span>
        </div>
        <div class="grid grid-cols-[2rem_repeat(7,1fr)] gap-2.5 text-center" role="row">
          <span aria-hidden="true" />
          <div
            v-for="(label, i) in weekdayLabels"
            :key="label"
            class="truncate rounded-xl px-0.5 py-2 text-[11px] leading-tight text-soft sm:text-base"
          >
            <span class="sm:hidden">{{ shortWeekdayLabels[i] }}</span>
            <span class="hidden sm:inline">{{ label }}</span>
          </div>
        </div>
        <p
          v-if="!cells.length"
          class="mt-2 rounded-xl border border-line bg-surface px-4 py-6 text-center text-sm text-soft"
        >
          {{ m.hijri_unavailable({}, options) }}
        </p>
        <div
          v-else
          class="mt-2 grid grid-cols-[1.25rem_repeat(7,minmax(0,1fr))] gap-1.5 outline-none focus-visible:ring-2 focus-visible:ring-mint sm:grid-cols-[2rem_repeat(7,1fr)] sm:gap-2.5"
          tabindex="0"
          :aria-label="m.day_grid({}, options)"
          @keydown="onGridKeydown"
        >
          <template v-for="(row, rowIndex) in cellRows" :key="rowIndex">
            <span
              class="tnum flex items-center justify-center text-[10px] text-soft/70 sm:text-xs"
              aria-hidden="true"
            >
              {{ toLocaleDigits(weekNumber(row)) }}
            </span>
            <button
              v-for="cell in row"
              :key="`${cell.gy}-${cell.gm}-${cell.gd}`"
              type="button"
              class="relative flex aspect-[7/8] min-h-[56px] flex-col items-center justify-center gap-1.5 rounded-[14px] border text-[22px] transition-colors sm:aspect-[8/7] sm:gap-2 sm:text-[26px]"
              :class="[
                isCellToday(cell)
                  ? 'border-indigo-400/60 bg-gradient-to-br from-indigo-500 to-blue-600 font-bold text-white'
                  : cell.inMonth
                    ? 'border-line bg-surface text-ink hover:border-mint/50'
                    : 'border-line/60 bg-surface/40 text-soft/50 hover:border-mint/40',
                isSelected(cell) ? 'font-bold ring-2 ring-mint' : '',
                cell.inMonth &&
                !isCellToday(cell) &&
                (cell.weekday === 6 || isOfficialHoliday(cell))
                  ? 'text-red-400'
                  : '',
              ]"
              :aria-label="`${format(gregorianFieldsToTehranNoon(cell.gy, cell.gm, cell.gd), primaryKind, { weekday: 'long', day: 'numeric', month: 'long' })}`"
              :aria-current="isCellToday(cell) ? 'date' : undefined"
              @click="selectCell(cell)"
            >
              <span class="tnum leading-none">{{
                primaryKind === "gregorian" ? cell.label : toLocaleDigits(cell.label)
              }}</span>
              <span
                v-if="showMargins"
                class="flex items-baseline gap-2 text-[11px] leading-[1.2] opacity-70 sm:gap-2.5 sm:text-xs"
                dir="ltr"
              >
                <span v-for="(margin, mi) in marginNumbers(cell)" :key="mi" class="tnum">{{
                  margin
                }}</span>
              </span>
              <span
                v-if="showOccasionDots && dotColors(cell).length"
                class="flex items-center gap-0.5"
                aria-hidden="true"
              >
                <span
                  v-for="(color, di) in dotColors(cell)"
                  :key="di"
                  class="size-1.5 rounded-full"
                  :style="{ background: color }"
                />
              </span>
            </button>
          </template>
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
            {{ m.today({}, options) }}
          </span>
          <span class="inline-flex items-center gap-1.5">
            <span class="size-2.5 rounded-full bg-red-400" aria-hidden="true" />
            {{ m.official_holidays({}, options) }}
          </span>
          <span class="inline-flex items-center gap-1.5">
            <span class="size-2.5 rounded-full bg-emerald-400" aria-hidden="true" />
            {{ m.observances({}, options) }}
          </span>
          <button
            type="button"
            class="ms-auto inline-flex items-center gap-1.5 rounded-lg px-2 py-1 transition-colors hover:text-ink"
            :aria-expanded="settingsOpen"
            @click="settingsOpen = !settingsOpen"
          >
            <Icon name="lucide:settings-2" class="size-4" aria-hidden="true" />
            {{ m.display_settings({}, options) }}
            <Icon name="lucide:chevron-down" class="size-3.5" aria-hidden="true" />
          </button>
        </div>
        <div
          v-if="settingsOpen"
          class="mt-2 flex flex-wrap gap-4 rounded-xl border border-line bg-surface px-4 py-3 text-sm text-soft"
        >
          <label class="flex cursor-pointer items-center gap-2">
            <input v-model="showMargins" type="checkbox" class="size-4 accent-mint" />
            {{ m.show_day_numbers({}, options) }}
          </label>
          <label class="flex cursor-pointer items-center gap-2">
            <input v-model="showOccasionDots" type="checkbox" class="size-4 accent-mint" />
            {{ m.show_dots({}, options) }}
          </label>
        </div>
      </div>

      <!-- Sidebar: selected day + month occasions -->
      <aside class="flex min-w-0 flex-col gap-4">
        <div
          class="flex h-[340px] flex-col overflow-hidden rounded-[20px] border border-line bg-surface p-6"
        >
          <h3 class="flex shrink-0 items-center gap-2 font-bold text-ink">
            <Icon name="lucide:sun" class="size-4 text-amber-300" aria-hidden="true" />
            {{ selectedOccasionsTitle }}
          </h3>
          <UiScrollArea
            v-if="selectedOccasions.length"
            class="mt-4 min-h-0 w-full min-w-0 flex-1"
            :dir="dir"
            :aria-label="selectedOccasionsTitle"
          >
            <ul class="space-y-5 pe-2 pb-3">
              <li
                v-for="occasion in selectedOccasions"
                :key="`${occasion.calendar}-${occasion.id}`"
              >
                <div class="flex w-full items-center gap-2 text-start">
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
                          primaryKind,
                          {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                          },
                        )
                      }}
                    </span>
                    <span
                      class="mt-0.5 block truncate text-start text-base font-medium leading-snug text-ink"
                    >
                      {{ occasion.title[lang] }}
                    </span>
                  </span>
                </div>
              </li>
            </ul>
          </UiScrollArea>
          <p v-else class="mt-3 text-sm text-soft">
            {{
              selectedIsToday
                ? m.no_observances_today({}, options)
                : m.no_observances_day({}, options)
            }}
          </p>
        </div>

        <div
          class="flex h-[360px] flex-col overflow-hidden rounded-[20px] border border-line bg-surface p-6 sm:h-[400px]"
        >
          <h3 class="flex shrink-0 items-center gap-2 font-bold text-ink">
            <Icon name="lucide:star" class="size-4 text-amber-300" aria-hidden="true" />
            {{ m.month_observances({}, options) }}
          </h3>
          <UiScrollArea
            :key="viewedMonthKey"
            v-if="monthOccasions.length"
            class="mt-4 min-h-0 w-full min-w-0 flex-1"
            :dir="dir"
            :aria-label="m.month_observances({}, options)"
          >
            <ul class="space-y-5 pe-2">
              <li v-for="occasion in monthOccasions" :key="`${occasion.calendar}-${occasion.id}`">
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
                          primaryKind,
                          {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                          },
                        )
                      }}
                    </span>
                    <span
                      class="mt-0.5 block truncate text-start text-base font-medium leading-snug text-ink"
                    >
                      {{ occasion.title[lang] }}
                    </span>
                  </span>
                </button>
              </li>
            </ul>
          </UiScrollArea>
          <p v-else class="mt-3 text-sm text-soft">
            {{ m.no_observances_month({}, options) }}
          </p>
          <NuxtLink
            to="/explorer"
            class="mt-4 flex shrink-0 items-center justify-between rounded-xl border border-line bg-page px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-mint/50"
          >
            {{ m.view_all_observances({}, options) }}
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
