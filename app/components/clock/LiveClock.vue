<script setup lang="ts">
import {
  formatGregorianDate,
  formatHijriDate,
  formatHijriNumeric,
  formatPersianDate,
  formatPersianTime,
  formatPersianWeekday,
  toFaDigits,
  zodiacSign,
} from '#shared/utils/format'
import { dateToJalali, jalaliMonthLength, tehranDateTime } from '#shared/utils/jalali'

const now = useNow()

const time = computed(() => (now.value ? formatPersianTime(now.value) : '--:--:--'))
const weekday = computed(() => (now.value ? formatPersianWeekday(now.value) : ''))
const persianDate = computed(() => (now.value ? formatPersianDate(now.value) : ''))
const gregorianDate = computed(() => (now.value ? formatGregorianDate(now.value) : ''))
const hijriDate = computed(() => (now.value ? formatHijriDate(now.value) : ''))

/** Reference-style date details: solar / Gregorian / lunar / zodiac. */
const jalaliNumeric = computed(() => {
  if (!now.value) return ''
  const j = dateToJalali(now.value)
  const mm = String(j.jm).padStart(2, '0')
  const dd = String(j.jd).padStart(2, '0')
  return toFaDigits(`${j.jy}/${mm}/${dd}`)
})
const gregorianNumeric = computed(() => {
  if (!now.value) return ''
  const t = tehranDateTime(now.value)
  return `${t.year}-${String(t.month).padStart(2, '0')}-${String(t.day).padStart(2, '0')}`
})
const hijriNumeric = computed(() => (now.value ? formatHijriNumeric(now.value) : ''))
const zodiac = computed(() => (now.value ? zodiacSign(now.value) : ''))

/**
 * Quote of the day, like the reference's سخن روز card. Free quote APIs
 * (verified: dummyjson, type.fit) only serve English text, which would
 * clash with the fully Persian UI, so the quote rotates deterministically
 * by Jalali day-of-year from this small attributed list instead.
 */
const QUOTES: readonly { text: string; author: string }[] = [
  { text: 'بنی‌آدم اعضای یک پیکرند، که در آفرینش ز یک گوهرند', author: 'سعدی' },
  { text: 'یوسف گمگشته بازآید به کنعان غم مخور', author: 'حافظ' },
  { text: 'توانا بود هر که دانا بود', author: 'فردوسی' },
  { text: 'بیرون ز تو نیست هرچه در عالم هست، از خود بطلب هر آنچه خواهی که توئی', author: 'مولانا' },
  { text: 'این کوزه چو من عاشق زاری بوده‌ست', author: 'خیام' },
  {
    text: 'همه‌چیز را یک انسان می‌تواند فراموش کند، اما خود را، وجود خویشتن خود را، هرگز',
    author: 'آرتور شوپنهاور',
  },
]

const dailyQuote = computed<{ text: string; author: string }>(() => {
  const fallback = QUOTES[0] ?? { text: '', author: '' }
  if (!now.value) return fallback
  const j = dateToJalali(now.value)
  let dayOfYear = j.jd
  for (let m = 1; m < j.jm; m++) dayOfYear += jalaliMonthLength(j.jy, m)
  return QUOTES[(dayOfYear - 1) % QUOTES.length] ?? fallback
})
</script>

<template>
  <!-- Layout and colors follow the time.ir clock section (measured from the
       reference, not guessed): light-gray outer container (#f2f2f2, #dddddd
       border, 16px radius), analog clock column, white details card with
       rust (#ad3d00) labels on dark (#313131) text, quote card below. -->
  <section
    class="rounded-[16px] border border-[#dddddd] bg-[#f2f2f2] p-4 sm:p-6"
    aria-label="ساعت و تاریخ امروز"
  >
    <div class="flex flex-col items-center gap-6 lg:flex-row lg:items-center">
      <!-- Analog clock column (right side in RTL, like the reference) -->
      <div class="flex shrink-0 flex-col items-center">
        <ClockAnalogClock />
      </div>

      <!-- White details card -->
      <div class="min-w-0 flex-1 rounded-[16px] bg-white px-5 py-5 sm:px-7">
        <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
          <h1 class="text-2xl font-bold text-[#313131]">ساعت و تقویم ایران</h1>
          <span class="hidden h-8 w-px bg-[#dddddd] sm:block" aria-hidden="true" />
          <p class="text-xl font-bold text-[#ad3d00] sm:text-2xl">
            {{ weekday ? `${weekday} - ${persianDate}` : '…در حال بارگذاری تاریخ' }}
          </p>
        </div>

        <hr class="my-4 border-[#dddddd]" />

        <div class="grid grid-cols-2 gap-4 text-center lg:grid-cols-4">
          <div>
            <p class="text-base font-bold text-[#ad3d00]">تاریخ خورشیدی</p>
            <p class="tnum mt-2 text-base text-[#313131]">{{ jalaliNumeric || '—' }}</p>
            <p class="mt-1 text-sm text-[#313131]">
              {{ weekday && persianDate ? `${weekday} - ${persianDate}` : '—' }}
            </p>
          </div>
          <div>
            <p class="text-base font-bold text-[#ad3d00]">تاریخ میلادی</p>
            <p class="tnum mt-2 text-base text-[#313131]" dir="ltr">
              {{ gregorianNumeric || '—' }}
            </p>
            <p class="mt-1 text-sm text-[#313131]">{{ gregorianDate || '—' }}</p>
          </div>
          <div>
            <p class="text-base font-bold text-[#ad3d00]">تاریخ قمری</p>
            <p class="tnum mt-2 text-base text-[#313131]">
              {{ hijriNumeric || hijriDate || '—' }}
            </p>
            <p v-if="hijriNumeric" class="mt-1 text-sm text-[#313131]">{{ hijriDate }}</p>
          </div>
          <div>
            <p class="text-base font-bold text-[#ad3d00]">برج فلکی</p>
            <p class="mt-2 flex items-center justify-center gap-2 text-base text-[#313131]">
              <span class="text-2xl leading-none text-[#ad3d00]" aria-hidden="true">♐︎</span>
              {{ zodiac || '—' }}
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- Quote of the day (سخن روز), like the reference card below the clock -->
    <figure class="mt-6 flex gap-4 rounded-[16px] bg-white px-5 py-5 sm:px-7">
      <Icon name="lucide:quote" class="size-10 shrink-0 text-[#dddddd]" aria-hidden="true" />
      <div class="min-w-0 flex-1">
        <blockquote class="text-base leading-8 text-[#313131]">«{{ dailyQuote.text }}»</blockquote>
        <figcaption class="mt-3 text-left text-sm font-bold text-[#ad3d00]">
          {{ dailyQuote.author }}
        </figcaption>
      </div>
    </figure>

    <time v-if="now" :datetime="now.toISOString()" class="sr-only">
      {{ persianDate }}، ساعت {{ time }}
    </time>
  </section>
</template>
