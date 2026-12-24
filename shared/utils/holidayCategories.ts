import { CATEGORIES, type CategoryType } from "persian-holidays";
import * as messages from "../paraglide/messages.js";
import { normalizeSearchText, tokenizeSearchQuery } from "./searchNormalize";

export { CATEGORIES };
export type Category = CategoryType;
export type SearchLocale = "fa" | "en";

const GENERAL_CATEGORY_KEYS = new Set<CategoryType>([
  "government",
  "religious",
  "shia",
  "sunni",
  "ancient",
  "international",
  "historical",
]);

const categoryAliases: Partial<Record<CategoryType, readonly string[]>> = {
  united_nations: ["UN"],
  world_health_organization: ["WHO"],
  unesco: ["UNESCO"],
  aewa: ["AEWA"],
  cites: ["CITES"],
  convention_on_biological_diversity: ["CBD"],
  convention_on_migratory_species: ["CMS"],
  food_and_agriculture_organization: ["FAO", "فائو"],
  international_civil_aviation_organization: ["ICAO"],
  international_fund_for_agricultural_development: ["IFAD"],
  international_labour_organization: ["ILO"],
  international_maritime_organization: ["IMO"],
  international_organization_for_migration: ["IOM"],
  international_plant_protection_convention: ["IPPC"],
  international_telecommunication_union: ["ITU"],
  international_trade_centre: ["ITC"],
  office_for_the_coordination_of_humanitarian_affairs: ["OCHA"],
  office_of_the_high_commissioner_for_human_rights: ["OHCHR"],
  un_habitat: ["UN-Habitat", "Habitat"],
  un_ohrlls: ["UN-OHRLLS", "OHRLLS"],
  un_tourism: ["UN Tourism", "UNWTO"],
  un_water: ["UN-Water"],
  un_women: ["UN Women"],
  unaids: ["UNAIDS"],
  unicef: ["UNICEF", "یونیسف"],
  united_nations_alliance_of_civilizations: ["UNAOC"],
  united_nations_conference_on_trade_and_development: ["UNCTAD"],
  united_nations_convention_to_combat_desertification: ["UNCCD"],
  united_nations_development_programme: ["UNDP"],
  united_nations_environment_programme: ["UNEP"],
  united_nations_forum_on_forests: ["UNFF"],
  united_nations_high_commissioner_for_refugees: ["UNHCR"],
  united_nations_industrial_development_organization: ["UNIDO"],
  united_nations_office_for_disaster_risk_reduction: ["UNDRR"],
  united_nations_office_for_outer_space_affairs: ["UNOOSA"],
  united_nations_office_on_drugs_and_crime: ["UNODC"],
  united_nations_population_fund: ["UNFPA"],
  united_nations_volunteers: ["UNV"],
  universal_postal_union: ["UPU"],
  world_intellectual_property_organization: ["WIPO"],
  world_meteorological_organization: ["WMO"],
  world_trade_organization: ["WTO"],
};

type CategoryMessage = (
  inputs?: Record<string, never>,
  options?: { locale?: SearchLocale },
) => string;

const catalog = messages as unknown as Record<string, unknown>;

function categoryMessage(category: CategoryType): CategoryMessage | undefined {
  const message = catalog[`category_${category}`];
  return typeof message === "function" ? (message as CategoryMessage) : undefined;
}

export function hasCategoryLabel(category: CategoryType) {
  return !!categoryMessage(category);
}

export function isGeneralCategory(category: CategoryType) {
  return GENERAL_CATEGORY_KEYS.has(category);
}

export const generalCategories = CATEGORIES.filter(isGeneralCategory);
export const organizationCategories = CATEGORIES.filter((category) => !isGeneralCategory(category));

function fallbackLabel(category: CategoryType) {
  return category.replaceAll("_", " ");
}

export function categoryLabel(category: CategoryType, locale: SearchLocale) {
  return categoryMessage(category)?.({}, { locale }) ?? fallbackLabel(category);
}

const searchTerms = new Map<CategoryType, string[]>();

export function categorySearchTerms(category: CategoryType) {
  const cached = searchTerms.get(category);
  if (cached) return cached;
  const terms = new Set<string>();
  const values = [
    categoryLabel(category, "fa"),
    categoryLabel(category, "en"),
    fallbackLabel(category),
    ...(categoryAliases[category] ?? []),
  ];
  for (const value of values) {
    const normalized = normalizeSearchText(value);
    if (normalized) terms.add(normalized);
  }
  const result = [...terms];
  searchTerms.set(category, result);
  return result;
}

export function categoryMatchesQuery(category: CategoryType, query: string) {
  const compact = normalizeSearchText(query);
  if (!compact) return true;
  const terms = categorySearchTerms(category);
  if (terms.some((term) => term === compact || term.includes(compact))) return true;
  const tokens = tokenizeSearchQuery(query);
  return tokens.length > 1 && tokens.every((token) => terms.some((term) => term.includes(token)));
}
