import { CATEGORIES } from "persian-holidays";
import type { Calendar, Holiday } from "#shared/types/holiday";

// Single source of truth for the remote persian-holidays dataset.
// Bump the @<version> tag here (or set NUXT_PUBLIC_HOLIDAYS_BASE_URL) to update data.
export const HOLIDAYS_BASE_URL =
  "https://cdn.jsdelivr.net/gh/karfekr/persian-holidays@2.5.0/src/data";

const CATEGORY_SET = new Set<string>(CATEGORIES);

export const HOLIDAY_FILES: Record<Calendar, string> = {
  jalali: "jalali.json",
  hijri: "hijri.json",
  gregorian: "gregorian.json",
};

export type HolidayDataset = Record<Calendar, Holiday[]>;

interface CacheEntry {
  savedAt: number;
  data: HolidayDataset;
}

export interface FetchHolidaysOptions {
  baseUrl?: string;
  forceRefresh?: boolean;
  ttlMs?: number;
}

const DEFAULT_TTL_MS = 24 * 60 * 60 * 1000;
const STORAGE_PREFIX = "daypedia:holidays:";
const CALENDAR_KEYS: readonly Calendar[] = ["jalali", "hijri", "gregorian"];

const memoryCache = new Map<string, CacheEntry>();
const inflightRequests = new Map<string, Promise<HolidayDataset>>();

function normalizeBaseUrl(baseUrl: string) {
  return baseUrl.replace(/\/+$/, "");
}

function storageKey(baseUrl: string) {
  return STORAGE_PREFIX + baseUrl;
}

function getStorage(): Storage | null {
  try {
    return typeof localStorage !== "undefined" ? localStorage : null;
  } catch {
    return null;
  }
}

function isHolidayEntry(value: unknown): value is Holiday {
  if (!value || typeof value !== "object") return false;
  const entry = value as Record<string, unknown>;
  const title = entry.title as Record<string, unknown> | undefined;
  return (
    typeof entry.id === "string" &&
    (entry.type === "fixed" || entry.type === "relative") &&
    !!title &&
    typeof title.fa === "string" &&
    typeof title.en === "string" &&
    Array.isArray(entry.categories) &&
    entry.categories.every(
      (category) => typeof category === "string" && CATEGORY_SET.has(category),
    ) &&
    typeof entry.isHolidayInIran === "boolean"
  );
}

function isHolidayDataset(value: unknown): value is HolidayDataset {
  if (!value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  return CALENDAR_KEYS.every((cal) => {
    const list = record[cal];
    return Array.isArray(list) && list.every(isHolidayEntry);
  });
}

function readCacheEntry(baseUrl: string): CacheEntry | null {
  const inMemory = memoryCache.get(baseUrl);
  if (inMemory) return inMemory;

  const storage = getStorage();
  if (!storage) return null;
  try {
    const raw = storage.getItem(storageKey(baseUrl));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CacheEntry>;
    if (typeof parsed.savedAt !== "number" || !isHolidayDataset(parsed.data)) {
      storage.removeItem(storageKey(baseUrl));
      return null;
    }
    const entry: CacheEntry = { savedAt: parsed.savedAt, data: parsed.data };
    memoryCache.set(baseUrl, entry);
    return entry;
  } catch {
    return null;
  }
}

function writeCacheEntry(baseUrl: string, data: HolidayDataset) {
  const entry: CacheEntry = { savedAt: Date.now(), data };
  memoryCache.set(baseUrl, entry);
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.setItem(storageKey(baseUrl), JSON.stringify(entry));
  } catch {
    // Ignore storage quota or privacy-mode errors; in-memory cache still works.
  }
}

function isFresh(entry: CacheEntry, ttlMs: number) {
  return Date.now() - entry.savedAt < ttlMs;
}

export function getCachedHolidays(
  baseUrl = HOLIDAYS_BASE_URL,
  ttlMs = DEFAULT_TTL_MS,
): HolidayDataset | null {
  const normalized = normalizeBaseUrl(baseUrl);
  const entry = readCacheEntry(normalized);
  return entry && isFresh(entry, ttlMs) ? entry.data : null;
}

export function clearHolidayCache(baseUrl?: string) {
  const storage = getStorage();
  if (baseUrl) {
    const normalized = normalizeBaseUrl(baseUrl);
    memoryCache.delete(normalized);
    inflightRequests.delete(normalized);
    try {
      storage?.removeItem(storageKey(normalized));
    } catch {
      // Ignore storage access errors.
    }
    return;
  }

  memoryCache.clear();
  inflightRequests.clear();
  if (!storage) return;
  try {
    for (let i = storage.length - 1; i >= 0; i--) {
      const key = storage.key(i);
      if (key?.startsWith(STORAGE_PREFIX)) storage.removeItem(key);
    }
  } catch {
    // Ignore storage access errors.
  }
}

async function fetchCalendarFile(baseUrl: string, calendar: Calendar): Promise<Holiday[]> {
  const filename = HOLIDAY_FILES[calendar];
  const url = `${baseUrl}/${filename}`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch ${filename} (HTTP ${response.status})`);
  }
  const json: unknown = await response.json();
  if (!Array.isArray(json) || !json.every(isHolidayEntry)) {
    throw new Error(`Invalid holiday dataset received from ${filename}`);
  }
  return json;
}

export async function fetchHolidays(options: FetchHolidaysOptions = {}): Promise<HolidayDataset> {
  const baseUrl = normalizeBaseUrl(options.baseUrl ?? HOLIDAYS_BASE_URL);
  const ttlMs = options.ttlMs ?? DEFAULT_TTL_MS;
  const cached = readCacheEntry(baseUrl);

  if (!options.forceRefresh && cached && isFresh(cached, ttlMs)) {
    return cached.data;
  }

  if (!options.forceRefresh) {
    const inflight = inflightRequests.get(baseUrl);
    if (inflight) return inflight;
  }

  const request = (async () => {
    try {
      const [jalali, hijri, gregorian] = await Promise.all(
        CALENDAR_KEYS.map((calendar) => fetchCalendarFile(baseUrl, calendar)),
      );
      const data: HolidayDataset = {
        jalali: jalali!,
        hijri: hijri!,
        gregorian: gregorian!,
      };
      writeCacheEntry(baseUrl, data);
      return data;
    } catch (error) {
      // Fall back to stale cached data when offline or when the CDN is unreachable.
      if (cached) return cached.data;
      throw error;
    }
  })();

  const tracked = request.finally(() => {
    if (inflightRequests.get(baseUrl) === tracked) {
      inflightRequests.delete(baseUrl);
    }
  });

  inflightRequests.set(baseUrl, tracked);
  return tracked;
}
