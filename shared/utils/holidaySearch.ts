import type { CategoryType } from "persian-holidays";
import type { Holiday } from "../types/holiday";
import { categorySearchTerms, type SearchLocale } from "./holidayCategories";
import { normalizeSearchText, tokenizeSearchQuery } from "./searchNormalize";

export interface HolidaySearchDocument<T extends { raw: Holiday }> {
  event: T;
  titles: Record<SearchLocale, string>;
  categoryTerms: string[];
}

export interface HolidaySearchOptions {
  query: string;
  categories?: readonly CategoryType[];
  locale: SearchLocale;
}

export function createHolidaySearchIndex<T extends { raw: Holiday }>(
  events: readonly T[],
): HolidaySearchDocument<T>[] {
  return events.map((event) => ({
    event,
    titles: {
      fa: normalizeSearchText(event.raw.title.fa),
      en: normalizeSearchText(event.raw.title.en),
    },
    categoryTerms: [
      ...new Set(event.raw.categories.flatMap((category) => categorySearchTerms(category))),
    ],
  }));
}

function matchRank(
  document: HolidaySearchDocument<{ raw: Holiday }>,
  query: string,
  tokens: string[],
  locale: SearchLocale,
) {
  const other: SearchLocale = locale === "fa" ? "en" : "fa";
  const title = document.titles[locale];
  const otherTitle = document.titles[other];
  if (title === query) return 0;
  if (otherTitle === query) return 1;
  if (title.startsWith(query)) return 2;
  if (otherTitle.startsWith(query)) return 3;
  if (title.includes(query)) return 4;
  if (otherTitle.includes(query)) return 5;
  if (tokens.length > 1 && tokens.every((token) => title.includes(token))) return 4;
  if (tokens.length > 1 && tokens.every((token) => otherTitle.includes(token))) return 5;
  if (document.categoryTerms.includes(query)) return 6;
  if (document.categoryTerms.some((term) => term.includes(query))) return 7;
  if (tokens.every((token) => document.categoryTerms.some((term) => term.includes(token))))
    return 8;
  return null;
}

export function filterHolidaySearch<T extends { raw: Holiday }>(
  index: readonly HolidaySearchDocument<T>[],
  options: HolidaySearchOptions,
): T[] {
  const selected = new Set(options.categories ?? []);
  const query = normalizeSearchText(options.query);
  const tokens = tokenizeSearchQuery(options.query);
  const ranked: { event: T; rank: number; order: number }[] = [];

  index.forEach((document, order) => {
    if (
      selected.size &&
      !document.event.raw.categories.some((category) => selected.has(category))
    ) {
      return;
    }
    const rank = query ? matchRank(document, query, tokens, options.locale) : 0;
    if (rank !== null) ranked.push({ event: document.event, rank, order });
  });

  if (query) ranked.sort((a, b) => a.rank - b.rank || a.order - b.order);
  return ranked.map(({ event }) => event);
}
