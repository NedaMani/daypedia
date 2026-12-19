<script setup lang="ts">
import type { PrayerTime } from '#shared/types/date'
import { mapPrayerTimings, type AladhanTimings } from '#shared/utils/prayerTimes'

/**
 * Prayer times for Tehran from the free Aladhan API (no key required),
 * using the University of Tehran calculation method — the same convention
 * time.ir uses. Fetched client-side only; while loading or on any network
 * failure every time stays `null` and renders as «--:--». Times are never
 * fabricated: a failed fetch looks identical to the old placeholder.
 */
const PLACEHOLDER: PrayerTime[] = [
  { key: 'fajr', label: 'اذان صبح', time: null },
  { key: 'sunrise', label: 'طلوع آفتاب', time: null },
  { key: 'dhuhr', label: 'اذان ظهر', time: null },
  { key: 'sunset', label: 'غروب آفتاب', time: null },
  { key: 'maghrib', label: 'اذان مغرب', time: null },
  { key: 'midnight', label: 'نیمه‌شب شرعی', time: null },
]

const icons: Record<string, string> = {
  fajr: 'lucide:sunrise',
  sunrise: 'lucide:sun',
  dhuhr: 'lucide:sun-medium',
  sunset: 'lucide:sunset',
  maghrib: 'lucide:moon-star',
  midnight: 'lucide:moon',
}

const prayers = shallowRef<PrayerTime[]>(PLACEHOLDER)
const loaded = shallowRef(false)

interface AladhanResponse {
  data?: { timings?: AladhanTimings }
}

async function fetchTimings(datePath: string): Promise<AladhanTimings | null> {
  const segment = datePath ? `/${datePath}` : ''
  const url = `https://api.aladhan.com/v1/timingsByCity${segment}?city=Tehran&country=Iran&method=7`
  const res = await fetch(url)
  if (!res.ok) return null
  const body = (await res.json()) as AladhanResponse
  return body.data?.timings ?? null
}

function tomorrowPath(): string {
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  const dd = String(tomorrow.getDate()).padStart(2, '0')
  const mm = String(tomorrow.getMonth() + 1).padStart(2, '0')
  return `${dd}-${mm}-${tomorrow.getFullYear()}`
}

onMounted(async () => {
  try {
    const [today, tomorrow] = await Promise.all([
      fetchTimings(''),
      fetchTimings(tomorrowPath()).catch(() => null),
    ])
    if (!today) return
    prayers.value = mapPrayerTimings(today, tomorrow?.Fajr ?? null)
    loaded.value = prayers.value.some((p) => p.time !== null)
  } catch {
    // Offline/API failure: keep the honest «--:--» placeholder state.
  }
})

const subtitle = computed(() =>
  loaded.value ? 'تهران — مؤسسه ژئوفیزیک دانشگاه تهران' : 'تهران — پس از انتخاب موقعیت فعال می‌شود',
)

const note = computed(() =>
  loaded.value
    ? 'اوقات شرعی تهران با روش مؤسسه ژئوفیزیک دانشگاه تهران، از سرویس رایگان Aladhan دریافت می‌شود؛ نیمه‌شب شرعی نقطهٔ میانی غروب تا اذان صبح فرداست.'
    : 'این بخش هنوز به سرویس محاسبه اوقات شرعی بر اساس موقعیت جغرافیایی متصل نیست؛ به همین دلیل هیچ زمانی به‌عنوان داده واقعی نمایش داده نمی‌شود.',
)
</script>

<template>
  <SectionCard
    title="اوقات شرعی"
    :subtitle="subtitle"
    anchor-id="prayer-times"
    class="flex h-full flex-col"
  >
    <template #action>
      <span
        v-if="loaded"
        class="inline-flex shrink-0 items-center gap-1 rounded-full bg-teal-soft px-2.5 py-1 text-[11px] font-semibold text-teal-dark ring-1 ring-teal/30"
      >
        <Icon name="lucide:map-pin" class="size-3.5" aria-hidden="true" />
        تهران
      </span>
      <span
        v-else
        class="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-700 ring-1 ring-amber-200"
      >
        <Icon name="lucide:map-pin" class="size-3.5" aria-hidden="true" />
        بدون موقعیت
      </span>
    </template>

    <ul class="grid flex-1 auto-rows-fr grid-cols-2 gap-3 sm:grid-cols-3">
      <li
        v-for="prayer in prayers"
        :key="prayer.key"
        class="flex flex-col items-center justify-center rounded-xl border border-border bg-page/60 px-3 py-4 text-center"
      >
        <Icon
          :name="icons[prayer.key] ?? 'lucide:clock'"
          class="mx-auto size-5 text-teal-dark"
          aria-hidden="true"
        />
        <p class="mt-2 text-sm font-medium text-ink">{{ prayer.label }}</p>
        <p class="tnum mt-1 text-base font-bold text-muted-foreground" dir="ltr">
          {{ prayer.time ?? '--:--' }}
        </p>
      </li>
    </ul>

    <p class="mt-4 text-xs leading-6 text-muted-foreground">
      {{ note }}
    </p>
  </SectionCard>
</template>
