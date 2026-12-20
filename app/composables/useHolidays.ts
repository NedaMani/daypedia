import { calendars, type Observance } from "#shared/types/holiday";
import { occurrenceFinder, shiftDay } from "#shared/utils/occurrences";
import {
  fetchHolidays,
  getCachedHolidays,
  HOLIDAYS_BASE_URL,
  type HolidayDataset,
} from "~/utils/holidayData";

export function useHolidays() {
  const config = useRuntimeConfig();
  const baseUrl = computed(() => config.public.holidaysBaseUrl || HOLIDAYS_BASE_URL);
  const now = useNow(10000);
  const dataset = shallowRef<HolidayDataset | null>(null);
  const loading = ref(false);
  const error = shallowRef<Error | null>(null);

  const today = computed<Date | null>((previous) => {
    if (!now.value) return null;
    const date = shiftDay(now.value, 0);
    return date.getTime() === previous?.getTime() ? previous : date;
  });

  const events = computed<Observance[]>(() => {
    const start = today.value;
    const data = dataset.value;
    if (!start || !data) return [];
    const result: Observance[] = [];
    for (const calendar of calendars) {
      const entries = data[calendar];
      const find = occurrenceFinder(start, calendar, entries);
      for (const raw of entries) {
        const dates = find(raw);
        if (dates) result.push({ raw, calendar, ...dates, ...metadata(raw, calendar) });
      }
    }
    return result.sort((a, b) => a.date.getTime() - b.date.getTime());
  });

  async function load(forceRefresh = false) {
    error.value = null;
    if (!forceRefresh) {
      const cached = getCachedHolidays(baseUrl.value);
      if (cached) {
        dataset.value = cached;
        loading.value = false;
        return;
      }
    }
    loading.value = true;
    try {
      dataset.value = await fetchHolidays({ baseUrl: baseUrl.value, forceRefresh });
    } catch (err) {
      error.value = err instanceof Error ? err : new Error(String(err));
    } finally {
      loading.value = false;
    }
  }

  onMounted(() => {
    void load();
  });

  const selected = shallowRef<Observance>();
  let lastSurprise: string | undefined;
  function surprise() {
    const pool = events.value.filter((e) => e.raw.id !== lastSurprise);
    selected.value = pool[Math.floor(Math.random() * pool.length)];
    lastSurprise = selected.value?.raw.id;
  }
  return { today, events, selected, surprise, loading, error, reload: () => load(true) };
}
