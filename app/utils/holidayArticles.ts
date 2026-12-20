import type { Component } from "vue";
import type { readArticle } from "../../build/holidayMdx";

type Article = ReturnType<typeof readArticle> & { minutes: number };
type ArticleEntry = Pick<Article, "id" | "slug" | "lang">;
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
  const slugs = new Map<string, string>();
  const ids = new Map<string, string>();
  const files = new Map<string, string>();
  for (const [file, { id, slug, lang }] of Object.entries(entries)) {
    const key = `${lang}/${slug}`;
    if (
      files.has(key) ||
      (slugs.has(id) && slugs.get(id) !== slug) ||
      (ids.has(slug) && ids.get(slug) !== id)
    )
      throw new Error(`Conflicting holiday article ID or slug in ${file}`);
    slugs.set(id, slug);
    ids.set(slug, id);
    files.set(key, file);
  }

  function articleFile(slug: string, lang: Lang) {
    return files.get(`${lang}/${slug}`);
  }

  function holidayArticlePath(id: string, lang: Lang) {
    const slug = slugs.get(id);
    if (slug && articleFile(slug, lang))
      return `/holidays/${slug}${lang === "en" ? "?lang=en" : ""}`;
  }
  return { articleFile, holidayArticlePath };
}

const registry = createHolidayArticleIndex(index);
export const holidayArticlePath = registry.holidayArticlePath;

export function loadHolidayArticle(slug: string, lang: Lang) {
  const file = registry.articleFile(slug, lang);
  if (file) return pages[file]?.();
}
