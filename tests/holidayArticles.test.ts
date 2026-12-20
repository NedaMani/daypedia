import { describe, expect, it } from "vitest";
import { createSSRApp } from "vue";
import { renderToString } from "vue/server-renderer";
import { VFile } from "vfile";
import {
  createHolidayArticleIndex,
  holidayArticlePath,
  loadHolidayArticle,
} from "../app/utils/holidayArticles";
import { holidayMdx, readArticle, readingTime } from "../build/holidayMdx";

describe("holiday articles", () => {
  it.each(["fa", "en"] as const)("resolves and renders Nowruz in %s", async (lang) => {
    expect(holidayArticlePath("jalali-01-01-3imwl2", lang)).toBe(
      lang === "fa" ? "/holidays/nowruz" : "/holidays/nowruz?lang=en",
    );
    const page = await loadHolidayArticle("nowruz", lang);
    expect(page?.article).toMatchObject({ id: "jalali-01-01-3imwl2", lang, minutes: 1 });
    expect(page?.article.source).toMatch(/^https:\/\//);
    expect(page?.article).not.toHaveProperty("date");
    const html = await renderToString(createSSRApp(page!.default));
    expect(html).toContain(lang === "fa" ? "<h2>عیددیدنی</h2>" : "<h2>New Year visits</h2>");
    expect(html).not.toContain("slug:");
  });

  it("has no link or article for unmapped IDs and slugs", () => {
    expect(holidayArticlePath("unmapped-id", "fa")).toBeUndefined();
    expect(loadHolidayArticle("missing-article", "en")).toBeUndefined();
  });

  it("does not substitute an article in another language", () => {
    const registry = createHolidayArticleIndex({
      "fa/yalda.mdx": { id: "yalda-id", slug: "yalda", lang: "fa" },
      "en/eid.mdx": { id: "eid-id", slug: "eid", lang: "en" },
    });
    expect(registry.holidayArticlePath("yalda-id", "fa")).toBe("/holidays/yalda");
    expect(registry.holidayArticlePath("yalda-id", "en")).toBeUndefined();
    expect(registry.articleFile("yalda", "en")).toBeUndefined();
    expect(registry.holidayArticlePath("eid-id", "fa")).toBeUndefined();
    expect(registry.holidayArticlePath("eid-id", "en")).toBe("/holidays/eid?lang=en");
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

  it("ignores legacy publication dates even if invalid", async () => {
    const content =
      "---\nid: test\nslug: test\ntitle: Test\nsummary: Summary\nsource: https://example.com\ndate: ignored-date\n---\n\nHello";
    const path = "content/holidays/en/test.mdx";
    const file = new VFile({ path, value: content });
    expect(readArticle(file)).not.toHaveProperty("date");
    expect(String(file)).toBe("\nHello");
    const compiled = await holidayMdx.transform(content, path);
    expect(compiled?.code).not.toContain("ignored-date");
    expect(compiled?.code).not.toContain('"date"');
    expect(compiled?.code).toContain('"minutes":1');
  });
});
