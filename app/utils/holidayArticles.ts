import type { Component } from "vue";
import type { readArticle } from "../../build/holidayMdx";

type Article = ReturnType<typeof readArticle> & { minutes: number };
type ArticleEntry = Pick<Article, "id" | "lang">;
type Lang = ArticleEntry["lang"];

const index = import.meta.glob<ArticleEntry>("../../content/holidays/{fa,en}/*.mdx", {
  query: "?indexOnly",
  import: "default",
  eager: true,
});
const pages = import.meta.glob<{ default: Component; article: Article }>(
  "../../content/holidays/{fa,en}/*.mdx",
);

export function createHolidayArticleIndex(entries: Record<string, ArticleEntry>) {
  const files = new Map<string, string>();
  const langsById = new Map<string, Set<Lang>>();
  for (const [file, { id, lang }] of Object.entries(entries)) {
    const key = `${lang}/${id}`;
    if (files.has(key)) throw new Error(`Conflicting holiday article ID in ${file}`);
    files.set(key, file);
    let langs = langsById.get(id);
    if (!langs) {
      langs = new Set();
      langsById.set(id, langs);
    }
    langs.add(lang);
  }

  function articleFile(id: string, lang: Lang) {
    return files.get(`${lang}/${id}`);
  }

  function articleLangs(id: string): Lang[] {
    const langs = langsById.get(id);
    return langs ? [...langs].sort() : [];
  }

  function holidayArticlePath(id: string, lang: Lang) {
    if (articleFile(id, lang)) return `/${id}${lang === "en" ? "?lang=en" : ""}`;
  }

  return { articleFile, articleLangs, articleIds: [...langsById.keys()], holidayArticlePath };
}

const registry = createHolidayArticleIndex(index);
export const holidayArticlePath = registry.holidayArticlePath;
export const holidayArticleIds = registry.articleIds;
export const holidayArticleLangs = registry.articleLangs;

export function loadHolidayArticle(id: string, lang: Lang) {
  const file = registry.articleFile(id, lang);
  if (file) return pages[file]?.();
}
