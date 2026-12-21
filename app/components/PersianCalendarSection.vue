<script setup lang="ts">
import type { JalaliDate } from "#shared/types/date";
import {
  HIJRI_MONTHS_FA,
  gregorianFieldsToTehranNoon,
  hijriFieldsFromGregorian,
  hijriIranianFromJalali,
  monthGrid42,
  officialHolidayGregorianKeys,
  occasionsInMonth,
  occasionsOnGregorian,
  todayInCalendar,
  type CalendarKind,
  type MonthGridCell,
} from "#shared/utils/persianCalendar";
import {
  JALALI_MONTHS,
  PERSIAN_WEEKDAYS,
  dateToJalali,
  jalaliMonthLength,
  shiftJalaliMonth,
  tehranDateTime,
} from "#shared/utils/jalali";

const { t, fa, lang, format } = useI18nState();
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

function enMonthName(gy: number, gm: number): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    timeZone: "Asia/Tehran",
  }).format(new Date(Date.UTC(gy, gm - 1, 1)));
}

function jalaliInstant(j: JalaliDate): Date {
  const cell = monthGrid42("jalali", j.jy, j.jm).find((c) => c.jalali.jd === j.jd && c.inMonth);
  return gregorianFieldsToTehranNoon(cell?.gy ?? j.jy + 621, cell?.gm ?? 3, cell?.gd ?? j.jd);
}

const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";
const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
function toArDigits(n: number): string {
  return String(n).replace(/\d/g, (d) => AR_DIGITS[Number(d)] ?? d);
}
function toFaDigitsLocal(n: number): string {
  return String(n).replace(/\d/g, (d) => FA_DIGITS[Number(d)] ?? d);
}

/** Small range lines above/below the big month title (like the reference). */
const subtitleLines = computed<readonly string[]>(() => {
  const v = viewed.value;
  if (!v) return [];
  // Gregorian range (English names, Latin digits)
  const firstDay = cells.value.find((c) => c.inMonth) ?? cells.value[0];
  const lastDay = [...cells.value].reverse().find((c) => c.inMonth) ?? cells.value.at(-1);
  const gregRange =
    firstDay && lastDay
      ? `${enMonthName(firstDay.gy, firstDay.gm)} – ${enMonthName(lastDay.gy, lastDay.gm)} ${lastDay.gy}`
      : "";
  // Hijri range (Arabic month names / Arabic-Indic digits in fa mode)
  const hijriOf = (cell: MonthGridCell | undefined) =>
    cell ? hijriFieldsFromGregorian(cell.gy, cell.gm, cell.gd) : null;
  const hFirst = hijriOf(firstDay);
  const hLast = hijriOf(lastDay);
  const hijriRange =
    hFirst && hLast
      ? fa.value
        ? `${HIJRI_MONTHS_FA[hFirst.m - 1] ?? ""} – ${HIJRI_MONTHS_FA[hLast.m - 1] ?? ""} ${toArDigits(hLast.y)}`
        : `${new Intl.DateTimeFormat("en-US", { month: "long", calendar: "islamic-umalqura" }).format(jalaliInstant(firstDay?.jalali ?? { jy: 1405, jm: 1, jd: 1 }))} – ${new Intl.DateTimeFormat("en-US", { month: "long", calendar: "islamic-umalqura" }).format(jalaliInstant(lastDay?.jalali ?? { jy: 1405, jm: 1, jd: 1 }))} ${hLast.y}`
      : "";
  return fa.value ? [hijriRange, gregRange] : [hijriRange, gregRange];
});

const monthNames = computed<readonly string[]>(() => {
  if (primaryKind.value === "jalali") {
    if (fa.value) return JALALI_MONTHS;
    const jy = viewed.value?.y ?? 1405;
    return Array.from({ length: 12 }, (_, i) =>
      new Intl.DateTimeFormat("en-US", { month: "long", calendar: "persian" }).format(
        jalaliInstant({ jy, jm: i + 1, jd: 1 }),
      ),
    );
  }
  return Array.from({ length: 12 }, (_, i) =>
    format(new Date(Date.UTC(2020, i, 1, 12)), "gregorian", { month: "long" }),
  );
});

function toLocaleDigits(n: number): string {
  return n.toLocaleString(fa.value ? "fa" : "en");
}

const monthTitle = computed(() => {
  const v = viewed.value;
  if (!v) return "";
  return `${monthNames.value[v.m - 1] ?? ""} ${toLocaleDigits(v.y)}`;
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
const SEASONS_FA = ["بهار", "تابستان", "پاییز", "زمستان"] as const;
const SEASONS_EN = ["Spring", "Summer", "Autumn", "Winter"] as const;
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
const showOccasionDots = shallowRef(false);
const settingsOpen = shallowRef(false);

// --- Occasions (real data from the persian-holidays package) ---
const monthOccasions = computed(() => {
  const v = viewed.value;
  return v ? occasionsInMonth(primaryKind.value, v.y, v.m) : [];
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

const weekdayLabels = computed(() =>
  fa.value ? [...PERSIAN_WEEKDAYS] : ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"],
);

const shortWeekdayLabels = computed(() =>
  fa.value ? ["ش", "ی", "د", "س", "چ", "پ", "ج"] : ["Sa", "Su", "Mo", "Tu", "We", "Th", "Fr"],
);

const kindTitle = computed(() =>
  primaryKind.value === "jalali"
    ? t("تقویم هجری شمسی", "Solar Hijri calendar")
    : t("تقویم میلادی", "Gregorian calendar"),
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
            {{ t("همیشه در کنار شما", "Always by your side") }}
          </p>
        </div>
      </div>

      <!-- Month selector (subtitle lines like the reference) -->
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
          <span class="text-[11px] leading-tight text-soft">{{ subtitleLines[0] }}</span>
          <span class="mt-0.5 flex items-center gap-2 text-xl font-bold text-ink">
            {{ monthTitle }}
            <Icon name="lucide:chevron-down" class="size-4 text-soft" aria-hidden="true" />
          </span>
          <span class="mt-0.5 text-xs text-soft" dir="ltr">{{ subtitleLines[1] }}</span>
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
            <span class="tnum font-bold text-ink">{{ toLocaleDigits(viewed.y) }}</span>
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

    <div class="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-[1fr_340px]">
      <!-- Month grid -->
      <div>
        <!-- Season strip -->
        <div class="grid grid-cols-4 pb-2 text-center text-sm" aria-hidden="true">
          <span
            v-for="(season, i) in fa ? SEASONS_FA : SEASONS_EN"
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
          {{
            t(
              "دادهٔ قمری استهلالی برای این سال موجود نیست.",
              "Estehlal Hijri data is unavailable for this year.",
            )
          }}
        </p>
        <div
          v-else
          class="mt-2 grid grid-cols-[2rem_repeat(7,1fr)] gap-2.5 outline-none focus-visible:ring-2 focus-visible:ring-mint"
          tabindex="0"
          :aria-label="
            t('روزهای ماه؛ با کلیدهای جهت‌دار حرکت کنید', 'Days of the month; use arrow keys')
          "
          @keydown="onGridKeydown"
        >
          <template v-for="(row, rowIndex) in cellRows" :key="rowIndex">
            <span
              class="tnum flex items-center justify-center text-xs text-soft/70"
              aria-hidden="true"
            >
              {{ toLocaleDigits(weekNumber(row)) }}
            </span>
            <button
              v-for="cell in row"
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
                cell.inMonth &&
                !isCellToday(cell) &&
                (cell.weekday === 6 || isOfficialHoliday(cell))
                  ? 'text-red-400'
                  : '',
              ]"
              :aria-label="`${format(gregorianFieldsToTehranNoon(cell.gy, cell.gm, cell.gd), 'jalali', { weekday: 'long', day: 'numeric', month: 'long' })}`"
              :aria-current="isCellToday(cell) ? 'date' : undefined"
              @click="selectCell(cell)"
            >
              <span class="tnum leading-none">{{
                primaryKind === "gregorian" ? cell.label : toLocaleDigits(cell.label)
              }}</span>
              <span
                v-if="showMargins"
                class="flex items-baseline gap-2 text-[11px] leading-none opacity-70"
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
            <input v-model="showMargins" type="checkbox" class="size-4 accent-mint" />
            {{ t("نمایش اعداد میلادی و قمری", "Show Gregorian and Hijri day numbers") }}
          </label>
          <label class="flex cursor-pointer items-center gap-2">
            <input v-model="showOccasionDots" type="checkbox" class="size-4 accent-mint" />
            {{ t("نمایش نشانه مناسبت‌ها", "Show occasion dots") }}
          </label>
        </div>
      </div>

      <!-- Sidebar: selected day + month occasions -->
      <aside class="flex min-w-0 flex-col gap-4">
        <div
          class="relative flex h-[300px] items-stretch gap-3 overflow-hidden rounded-[20px] border border-line bg-surface p-6 sm:h-[320px]"
        >
          <div
            v-if="selectedDetails"
            class="flex h-full min-h-0 min-w-0 flex-1 flex-col pb-5 pt-1 sm:pb-1"
          >
            <p class="flex shrink-0 items-center gap-2 text-base font-semibold text-ink">
              <span
                v-if="selectedDetails.isToday"
                class="size-2 rounded-full bg-emerald-400"
                aria-hidden="true"
              />
              {{ selectedDetails.isToday ? t("امروز", "Today") : selectedDetails.weekday }}
            </p>
            <p
              class="mt-3 shrink-0 whitespace-nowrap text-[26px] font-extrabold leading-snug text-ink"
            >
              {{ selectedDetails.jalaliLabel }}
            </p>
            <p class="mt-2 shrink-0 text-base text-soft">{{ selectedDetails.gregorianLabel }}</p>
            <p v-if="selectedDetails.hijriLabel" class="mt-1 shrink-0 text-base text-soft">
              {{ selectedDetails.hijriLabel }}
            </p>
            <UiScrollArea
              v-if="selectedOccasions.length"
              class="mt-4 min-h-0 w-full min-w-0 flex-1 [mask-image:linear-gradient(to_bottom,black_92%,transparent_100%)]"
              :dir="fa ? 'rtl' : 'ltr'"
              :aria-label="t('مناسبت‌های این روز', 'Occasions on this day')"
            >
              <ul class="space-y-2.5 pe-2 pb-3 pt-1">
                <li
                  v-for="occasion in selectedOccasions"
                  :key="`${occasion.calendar}-${occasion.id}`"
                  class="flex items-center gap-2 text-lg text-ink"
                >
                  <span
                    class="size-2 shrink-0 rounded-full"
                    :style="{ background: accentByCalendar[occasion.calendar] }"
                    aria-hidden="true"
                  />
                  <span class="block min-w-0 break-words text-start">{{
                    occasion.title[lang]
                  }}</span>
                </li>
              </ul>
            </UiScrollArea>
          </div>
          <p v-else class="self-center text-sm text-soft">
            {{ t("در حال بارگذاری…", "Loading…") }}
          </p>
          <svg
            class="pointer-events-none h-36 w-auto shrink-0 self-end sm:h-48"
            viewBox="0 0 140 190"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="dayFlowers" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stop-color="#818cf8" />
                <stop offset="1" stop-color="#2563eb" />
              </linearGradient>
            </defs>
            <path
              d="M70 90 L70 188"
              fill="none"
              stroke="#14b8a6"
              stroke-width="6"
              stroke-linecap="round"
              opacity="0.9"
            />
            <ellipse
              cx="42"
              cy="140"
              rx="28"
              ry="13"
              fill="#0f766e"
              opacity="0.85"
              transform="rotate(-32 42 140)"
            />
            <ellipse
              cx="98"
              cy="152"
              rx="26"
              ry="12"
              fill="#0f766e"
              opacity="0.8"
              transform="rotate(28 98 152)"
            />
            <g fill="url(#dayFlowers)">
              <ellipse cx="70" cy="30" rx="24" ry="36" />
              <ellipse cx="70" cy="30" rx="24" ry="36" transform="rotate(72 70 64)" />
              <ellipse cx="70" cy="30" rx="24" ry="36" transform="rotate(144 70 64)" />
              <ellipse cx="70" cy="30" rx="24" ry="36" transform="rotate(216 70 64)" />
              <ellipse cx="70" cy="30" rx="24" ry="36" transform="rotate(288 70 64)" />
            </g>
            <circle cx="70" cy="64" r="13" fill="#1e3a8a" stroke="#93c5fd" stroke-width="3" />
          </svg>
        </div>

        <div
          class="flex h-[360px] flex-col overflow-hidden rounded-[20px] border border-line bg-surface p-6 sm:h-[400px]"
        >
          <h3 class="flex shrink-0 items-center gap-2 font-bold text-ink">
            <Icon name="lucide:star" class="size-4 text-amber-300" aria-hidden="true" />
            {{ t("مناسبت‌های ماه", "This month’s observances") }}
          </h3>
          <UiScrollArea
            v-if="monthOccasions.length"
            class="mt-4 min-h-0 w-full min-w-0 flex-1"
            :dir="fa ? 'rtl' : 'ltr'"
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
            {{
              t("مناسبت رسمی ثبت‌شده‌ای در این ماه نیست.", "No observances listed for this month.")
            }}
          </p>
          <NuxtLink
            to="/explorer"
            class="mt-4 flex shrink-0 items-center justify-between rounded-xl border border-line bg-page px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-mint/50"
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
