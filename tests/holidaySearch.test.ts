import { describe, expect, it } from "vitest";
import {
  CATEGORIES,
  categoryLabel,
  categoryMatchesQuery,
  generalCategories,
  hasCategoryLabel,
  isGeneralCategory,
  organizationCategories,
} from "../shared/utils/holidayCategories";
import { createHolidaySearchIndex, filterHolidaySearch } from "../shared/utils/holidaySearch";
import { normalizeSearchText } from "../shared/utils/searchNormalize";
import type { Holiday } from "../shared/types/holiday";

function holiday(
  id: string,
  fa: string,
  en: string,
  categories: Holiday["categories"],
): { raw: Holiday } {
  return {
    raw: {
      id,
      title: { fa, en },
      categories,
      isHolidayInIran: false,
      type: "fixed",
      month: 1,
      day: 1,
    },
  };
}

const events = [
  holiday("health", "روز جهانی بهداشت", "World Health Day", [
    "international",
    "united_nations",
    "world_health_organization",
  ]),
  holiday("children", "روز جهانی کودک", "World Children's Day", ["international", "unicef"]),
  holiday("bees", "روز جهانی زنبور عسل", "World Bee Day", [
    "international",
    "food_and_agriculture_organization",
  ]),
  holiday("oceans", "روز جهانی اقیانوس‌ها", "World Oceans Day", ["international", "unesco"]),
  holiday("health-exact", "سلامت", "Health", ["international"]),
  holiday("multicategory", "روز چند دسته‌بندی", "Multi category day", ["unesco", "unicef"]),
];

const index = createHolidaySearchIndex(events);
const search = (
  query: string,
  locale: "fa" | "en" = "en",
  categories: Holiday["categories"] = [],
) => filterHolidaySearch(index, { query, categories, locale }).map(({ raw }) => raw.id);

describe("search normalization", () => {
  it("folds Persian/Arabic letters, half-spaces, diacritics, digits and case", () => {
    expect(normalizeSearchText("  روزِ جهاني‌بهداشت ۱۴۰۵ ")).toBe(
      normalizeSearchText("روز جهانی بهداشت 1405"),
    );
    expect(normalizeSearchText("كودك")).toBe(normalizeSearchText("کودک"));
    expect(normalizeSearchText("UNICEF")).toBe(normalizeSearchText("unicef"));
  });

  it("matches Persian queries regardless of Arabic characters and spacing", () => {
    expect(search("روز جهاني بهداشت", "fa", ["world_health_organization"])).toEqual(["health"]);
    expect(search("اقيانوس ها", "fa", ["unesco"])).toEqual(["oceans"]);
  });
});

describe("holiday search", () => {
  it("searches titles, category names, organizations and common abbreviations", () => {
    expect(search("who")).toEqual(["health"]);
    expect(search("UNICEF")).toEqual(["children", "multicategory"]);
    expect(search("یونیسف", "fa")).toEqual(["children", "multicategory"]);
    expect(search("FAO")).toEqual(["bees"]);
    expect(search("فائو", "fa")).toEqual(["bees"]);
    expect(search("UNESCO")).toEqual(["oceans", "multicategory"]);
    expect(search("سازمان جهانی بهداشت", "fa")).toEqual(["health"]);
    expect(search("World Oceans Day")).toEqual(["oceans"]);
    expect(search("روز جهانی کودک", "fa")).toEqual(["children"]);
  });

  it("ranks exact titles above partial titles and category matches", () => {
    expect(search("health")).toEqual(["health-exact", "health"]);
  });

  it("combines multi-select categories with text search and deduplicates events", () => {
    expect(search("", "en", ["unesco", "unicef"])).toEqual(["children", "oceans", "multicategory"]);
    expect(search("oceans", "en", ["unesco", "unicef"])).toEqual(["oceans"]);
    expect(search("bees", "en", ["unesco"])).toEqual([]);
  });
});

describe("holiday category taxonomy", () => {
  it("keeps general and organization groups a partition of package CATEGORIES", () => {
    expect(generalCategories.length + organizationCategories.length).toBe(CATEGORIES.length);
    expect(new Set([...generalCategories, ...organizationCategories])).toEqual(new Set(CATEGORIES));
    expect(generalCategories.every(isGeneralCategory)).toBe(true);
    expect(organizationCategories.some(isGeneralCategory)).toBe(false);
  });

  it("localizes every package category in Persian and English", () => {
    for (const category of CATEGORIES) {
      expect(hasCategoryLabel(category), category).toBe(true);
      expect(categoryLabel(category, "fa"), category).not.toMatch(/_/);
      expect(categoryLabel(category, "en"), category).not.toMatch(/_/);
    }
    expect(categoryLabel("world_health_organization", "fa")).toBe("سازمان جهانی بهداشت");
    expect(categoryLabel("world_health_organization", "en")).toBe("World Health Organization");
  });

  it("matches localized category names by abbreviation or query", () => {
    expect(categoryMatchesQuery("unicef", "UNICEF")).toBe(true);
    expect(categoryMatchesQuery("unicef", "یونیسف")).toBe(true);
    expect(categoryMatchesQuery("world_health_organization", "who")).toBe(true);
    expect(categoryMatchesQuery("food_and_agriculture_organization", "FAO")).toBe(true);
    expect(categoryMatchesQuery("unesco", "not-a-category")).toBe(false);
  });
});
