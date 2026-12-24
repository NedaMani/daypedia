import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Holiday } from "../shared/types/holiday";
import {
  clearHolidayCache,
  fetchHolidays,
  getCachedHolidays,
  HOLIDAY_FILES,
  HOLIDAYS_BASE_URL,
} from "../app/utils/holidayData";

const sampleHoliday = (id: string, en: string): Holiday => ({
  id,
  type: "fixed",
  month: 1,
  day: 1,
  title: { fa: en, en },
  categories: ["international"],
  isHolidayInIran: false,
});

const sampleDataset = {
  jalali: [sampleHoliday("jalali-1", "Nowruz")],
  hijri: [sampleHoliday("hijri-1", "Islamic New Year")],
  gregorian: [sampleHoliday("gregorian-1", "New Year")],
};

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear: () => store.clear(),
    getItem: (key) => store.get(key) ?? null,
    key: (index) => [...store.keys()][index] ?? null,
    removeItem: (key) => {
      store.delete(key);
    },
    setItem: (key, value) => {
      store.set(key, value);
    },
  };
}

function mockFetchOk() {
  return vi.fn(async (input: string | URL | Request) => {
    const url = String(input);
    const calendar = url.endsWith(HOLIDAY_FILES.jalali)
      ? "jalali"
      : url.endsWith(HOLIDAY_FILES.hijri)
        ? "hijri"
        : "gregorian";
    return new Response(JSON.stringify(sampleDataset[calendar]), {
      status: 200,
      headers: { "content-type": "application/json" },
    });
  });
}

describe("holidayData utility", () => {
  beforeEach(() => {
    vi.stubGlobal("localStorage", createMemoryStorage());
    clearHolidayCache();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("uses the pinned jsDelivr 2.5.0 base URL by default and fetches all three calendars", async () => {
    const fetchMock = mockFetchOk();
    vi.stubGlobal("fetch", fetchMock);

    const result = await fetchHolidays();
    expect(result).toEqual(sampleDataset);
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(fetchMock).toHaveBeenCalledWith(`${HOLIDAYS_BASE_URL}/jalali.json`);
    expect(fetchMock).toHaveBeenCalledWith(`${HOLIDAYS_BASE_URL}/hijri.json`);
    expect(fetchMock).toHaveBeenCalledWith(`${HOLIDAYS_BASE_URL}/gregorian.json`);
  });

  it("returns cached data without redundant network requests and respects forceRefresh", async () => {
    const fetchMock = mockFetchOk();
    vi.stubGlobal("fetch", fetchMock);

    await fetchHolidays({ baseUrl: "https://example.test/data/" });
    expect(fetchMock).toHaveBeenCalledTimes(3);

    const cached = getCachedHolidays("https://example.test/data");
    expect(cached).toEqual(sampleDataset);

    const second = await fetchHolidays({ baseUrl: "https://example.test/data" });
    expect(second).toEqual(sampleDataset);
    expect(fetchMock).toHaveBeenCalledTimes(3);

    await fetchHolidays({ baseUrl: "https://example.test/data", forceRefresh: true });
    expect(fetchMock).toHaveBeenCalledTimes(6);
  });

  it("deduplicates concurrent in-flight requests", async () => {
    const fetchMock = mockFetchOk();
    vi.stubGlobal("fetch", fetchMock);

    const [a, b] = await Promise.all([fetchHolidays(), fetchHolidays()]);
    expect(a).toEqual(sampleDataset);
    expect(b).toEqual(sampleDataset);
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it("falls back to stale localStorage cache when the network fails", async () => {
    const staleKey = `daypedia:holidays:${HOLIDAYS_BASE_URL}`;
    localStorage.setItem(
      staleKey,
      JSON.stringify({
        savedAt: Date.now() - 48 * 60 * 60 * 1000,
        data: sampleDataset,
      }),
    );
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("Unavailable", { status: 503 })),
    );

    expect(getCachedHolidays()).toBeNull();
    const result = await fetchHolidays();
    expect(result).toEqual(sampleDataset);
  });

  it("throws a descriptive error when no cache exists and the fetch fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("Not found", { status: 404 })),
    );

    await expect(fetchHolidays()).rejects.toThrow(/HTTP 404/);
  });

  it("rejects malformed JSON payloads", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify([{ invalid: true }]), { status: 200 })),
    );

    await expect(fetchHolidays()).rejects.toThrow(/Invalid holiday dataset/);
  });

  it("rejects events whose categories are outside the package taxonomy", async () => {
    const fetchMock = mockFetchOk();
    fetchMock.mockImplementation(async (input: string | URL | Request) => {
      const url = String(input);
      const calendar = url.endsWith(HOLIDAY_FILES.jalali)
        ? "jalali"
        : url.endsWith(HOLIDAY_FILES.hijri)
          ? "hijri"
          : "gregorian";
      const data =
        calendar === "jalali"
          ? [{ ...sampleHoliday("jalali-1", "Nowruz"), categories: ["unknown_category"] }]
          : sampleDataset[calendar];
      return new Response(JSON.stringify(data), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    });
    vi.stubGlobal("fetch", fetchMock);

    await expect(fetchHolidays({ baseUrl: "https://example.test/categories" })).rejects.toThrow(
      /Invalid holiday dataset/,
    );
  });
});
