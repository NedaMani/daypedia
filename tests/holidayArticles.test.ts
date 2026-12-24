import { describe, expect, it } from "vitest";
import { createSSRApp } from "vue";
import { renderToString } from "vue/server-renderer";
import { VFile } from "vfile";
import {
  createHolidayArticleIndex,
  holidayArticleIds,
  holidayArticleLangs,
  holidayArticlePath,
  loadHolidayArticle,
} from "../app/utils/holidayArticles";
import { holidayMdx, readArticle, readingTime } from "../build/holidayMdx";

describe("holiday articles", () => {
  it.each(["fa", "en"] as const)("resolves and renders Nowruz by event ID in %s", async (lang) => {
    expect(holidayArticlePath("jalali-01-01-3imwl2", lang)).toBe(
      lang === "fa" ? "/jalali-01-01-3imwl2" : "/jalali-01-01-3imwl2?lang=en",
    );
    const page = await loadHolidayArticle("jalali-01-01-3imwl2", lang);
    expect(page?.article).toMatchObject({ id: "jalali-01-01-3imwl2", lang, minutes: 1 });
    expect(page?.article).not.toHaveProperty("slug");
    expect(page?.article.source).toMatch(/^https:\/\//);
    expect(page?.article).not.toHaveProperty("date");
    const html = await renderToString(createSSRApp(page!.default));
    expect(html).toContain(lang === "fa" ? "<h2>عیددیدنی</h2>" : "<h2>New Year visits</h2>");
    expect(html).not.toContain("slug:");
  });

  it("exposes event IDs and available languages for metadata and sitemaps", () => {
    expect(holidayArticleIds).toContain("jalali-01-01-3imwl2");
    expect(holidayArticleLangs("jalali-01-01-3imwl2")).toEqual(["en", "fa"]);
  });

  it("has no link or article for unmapped IDs or legacy slugs", () => {
    expect(holidayArticlePath("unmapped-id", "fa")).toBeUndefined();
    expect(holidayArticlePath("nowruz", "fa")).toBeUndefined();
    expect(loadHolidayArticle("nowruz", "fa")).toBeUndefined();
    expect(loadHolidayArticle("missing-article", "en")).toBeUndefined();
  });

  it("does not substitute an article in another language", () => {
    const registry = createHolidayArticleIndex({
      "fa/yalda.mdx": { id: "jalali-09-30-1i92kfe", lang: "fa" },
      "en/eid.mdx": { id: "hijri-10-01-hum8ft", lang: "en" },
    });
    expect(registry.holidayArticlePath("jalali-09-30-1i92kfe", "fa")).toBe("/jalali-09-30-1i92kfe");
    expect(registry.holidayArticlePath("jalali-09-30-1i92kfe", "en")).toBeUndefined();
    expect(registry.articleFile("jalali-09-30-1i92kfe", "en")).toBeUndefined();
    expect(registry.holidayArticlePath("hijri-10-01-hum8ft", "fa")).toBeUndefined();
    expect(registry.holidayArticlePath("hijri-10-01-hum8ft", "en")).toBe(
      "/hijri-10-01-hum8ft?lang=en",
    );
  });

  it("throws on duplicate article IDs within the same language", () => {
    expect(() =>
      createHolidayArticleIndex({
        "fa/a.mdx": { id: "jalali-01-01-3imwl2", lang: "fa" },
        "fa/b.mdx": { id: "jalali-01-01-3imwl2", lang: "fa" },
      }),
    ).toThrow(/Conflicting holiday article ID/);
  });

  it.each([
    ["fa", "می‌خوانیم", 200],
    ["en", "reading", 225],
  ] as const)("counts visible %s words and rounds up", (lang, word, rate) => {
    const text = Array(rate - 2)
      .fill(word)
      .join(" ");
    const code = Array(rate).fill(word).join(" ");
    const body = `## ${word}\n\n[${word}](https://example.com/hidden-url) ${text}\n\n~~~text\n${code}\n~~~\n`;
    expect(readingTime(new VFile(body), lang)).toBe(1);
    expect(readingTime(new VFile(body + `\n**${word}**`), lang)).toBe(2);
    expect(readingTime(new VFile(""), lang)).toBe(1);
  });

  it("ignores legacy slug and date frontmatter fields and validates ID format", async () => {
    const content =
      "---\nid: jalali-01-01-test\nslug: legacy-slug\ntitle: Test\nsummary: Summary\nsource: https://example.com\ndate: ignored-date\n---\n\nHello";
    const path = "content/holidays/en/test.mdx";
    const file = new VFile({ path, value: content });
    const meta = readArticle(file);
    expect(meta).not.toHaveProperty("date");
    expect(meta).not.toHaveProperty("slug");
    expect(String(file)).toBe("\nHello");
    const compiled = await holidayMdx.transform(content, path);
    expect(compiled?.code).not.toContain("ignored-date");
    expect(compiled?.code).not.toContain("legacy-slug");
    expect(compiled?.code).not.toContain('"date"');
    expect(compiled?.code).not.toContain('"slug"');
    expect(compiled?.code).toContain('"minutes":1');

    const bad =
      "---\nid: Invalid ID!\ntitle: Bad\nsummary: Summary\nsource: https://example.com\n---\n\nHello";
    expect(() => readArticle(new VFile({ path, value: bad }))).toThrow(/invalid event id/);
  });
});
