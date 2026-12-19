<script setup lang="ts">
import { formatHijriDate, formatPersianDate, toFaDigits } from '#shared/utils/format'
import { JALALI_MONTHS, dateToJalali, jalaliToDate, jalaliMonthLength } from '#shared/utils/jalali'

const now = useNow()

/** Gregorian input (native date picker value, YYYY-MM-DD). */
const gregorianInput = ref('')

/** Jalali form fields, edited independently of the Gregorian input. */
const jalali = reactive({ jy: 1405, jm: 1, jd: 1 })

const monthLength = computed(() => jalaliMonthLength(jalali.jy, jalali.jm))
const jalaliDays = computed(() => Array.from({ length: monthLength.value }, (_, i) => i + 1))

const jalaliDate = computed(() => jalaliToDate(jalali))
const persianResult = computed(() => formatPersianDate(jalaliDate.value))
const hijriResult = computed(
  () => formatHijriDate(jalaliDate.value) || 'خارج از بازه داده‌های استهلال ایران',
)
const gregorianResult = computed(() =>
  jalaliDate.value.toLocaleDateString('fa-IR-u-ca-gregory', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }),
)

/** Syncing from the Gregorian picker updates the Jalali fields. */
watch(gregorianInput, (value) => {
  if (!value) return
  const [gy, gm, gd] = value.split('-').map(Number)
  if (!gy || !gm || !gd) return
  const j = dateToJalali(new Date(gy, gm - 1, gd, 12))
  jalali.jy = j.jy
  jalali.jm = j.jm
  jalali.jd = j.jd
})

/** Clamp the Jalali day when switching to a shorter month (e.g. Esfand). */
watch(
  () => jalali.jm,
  () => {
    if (jalali.jd > monthLength.value) jalali.jd = monthLength.value
  },
)

/** Seed both sides with today once the client is mounted (SSR-safe). */
watch(
  now,
  (value) => {
    if (!value) return
    const j = dateToJalali(value)
    jalali.jy = j.jy
    jalali.jm = j.jm
    jalali.jd = j.jd
    const pad = (n: number) => String(n).padStart(2, '0')
    gregorianInput.value = `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}`
  },
  { once: true },
)
</script>

<template>
  <SectionCard title="تبدیل تاریخ" subtitle="شمسی، میلادی و قمری" anchor-id="converter">
    <div class="grid gap-6 md:grid-cols-2">
      <!-- Jalali input -->
      <fieldset>
        <legend class="mb-3 text-sm font-bold text-navy">تاریخ شمسی</legend>
        <div class="grid grid-cols-3 gap-2">
          <label class="block">
            <span class="mb-1 block text-xs text-muted-foreground">روز</span>
            <select
              v-model.number="jalali.jd"
              class="tnum w-full rounded-lg border border-border bg-surface px-2 py-2.5 text-center text-sm"
            >
              <option v-for="d in jalaliDays" :key="d" :value="d">{{ toFaDigits(d) }}</option>
            </select>
          </label>
          <label class="block col-span-1">
            <span class="mb-1 block text-xs text-muted-foreground">ماه</span>
            <select
              v-model.number="jalali.jm"
              class="w-full rounded-lg border border-border bg-surface px-2 py-2.5 text-sm"
            >
              <option v-for="(name, i) in JALALI_MONTHS" :key="name" :value="i + 1">
                {{ name }}
              </option>
            </select>
          </label>
          <label class="block">
            <span class="mb-1 block text-xs text-muted-foreground">سال</span>
            <input
              v-model.number="jalali.jy"
              type="number"
              min="1200"
              max="1500"
              class="tnum w-full rounded-lg border border-border bg-surface px-2 py-2.5 text-center text-sm"
              dir="ltr"
            />
          </label>
        </div>

        <label class="mt-4 block">
          <span class="mb-1 block text-xs text-muted-foreground">تاریخ میلادی متناظر</span>
          <input
            v-model="gregorianInput"
            type="date"
            class="tnum w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-sm"
            dir="ltr"
          />
        </label>
      </fieldset>

      <!-- Results -->
      <div class="rounded-xl bg-page/70 p-4">
        <h3 class="mb-3 text-sm font-bold text-navy">نتیجه تبدیل</h3>
        <dl class="space-y-3 text-sm">
          <div class="flex items-center justify-between gap-3">
            <dt class="text-muted-foreground">شمسی</dt>
            <dd class="font-semibold text-ink">{{ persianResult }}</dd>
          </div>
          <div class="flex items-center justify-between gap-3">
            <dt class="text-muted-foreground">میلادی</dt>
            <dd class="font-semibold text-ink">{{ gregorianResult }}</dd>
          </div>
          <div class="flex items-center justify-between gap-3">
            <dt class="text-muted-foreground">قمری</dt>
            <dd class="font-semibold text-ink">{{ hijriResult }}</dd>
          </div>
        </dl>
        <p class="mt-4 text-xs leading-6 text-muted-foreground">
          تبدیل شمسی با کتابخانه معتبر جلالی و تاریخ قمری با تقویم ام‌القری انجام می‌شود.
        </p>
      </div>
    </div>
  </SectionCard>
</template>
