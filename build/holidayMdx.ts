import { compile, createProcessor } from "@mdx-js/mdx";
import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { VFile } from "vfile";
import { matter } from "vfile-matter";

export interface HolidayArticleSitemapEntry {
  id: string;
  langs: Lang[];
}

export function listHolidayArticles(
  rootDir = resolve("content/holidays"),
): HolidayArticleSitemapEntry[] {
  const byId = new Map<string, Set<Lang>>();
  for (const lang of ["fa", "en"] as const) {
    const dir = join(rootDir, lang);
    let files: string[];
    try {
      files = readdirSync(dir);
    } catch {
      continue;
    }
    for (const name of files) {
      if (!name.endsWith(".mdx")) continue;
      const path = join(dir, name);
      const file = new VFile({ path, value: readFileSync(path, "utf8") });
      const meta = readArticle(file);
      let langs = byId.get(meta.id);
      if (!langs) {
        langs = new Set();
        byId.set(meta.id, langs);
      }
      langs.add(meta.lang);
    }
  }
  return [...byId.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([id, langs]) => ({ id, langs: [...langs].sort() }));
}

export function readArticle(file: VFile) {
  matter(file, { strip: true });
  const data = file.data.matter as Record<string, unknown>;
  function field(key: string) {
    const value = data[key];
    if (typeof value !== "string" || !value.trim()) throw new Error(`${file.path}: missing ${key}`);
    return value.trim();
  }
  const id = field("id");
  const source = field("source");
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) throw new Error(`${file.path}: invalid event id`);
  if (!URL.canParse(source) || !["https:", "http:"].includes(new URL(source).protocol))
    throw new Error(`${file.path}: expected HTTP(S) source URL`);
  const lang = file.dirname?.split(/[\\/]/).at(-1);
  if (lang !== "fa" && lang !== "en")
    throw new Error(`${file.path}: place the article in the fa or en folder`);
  return {
    id,
    title: field("title"),
    summary: field("summary"),
    source,
    lang: lang as Lang,
  };
}

type Lang = "fa" | "en";
type MarkdownNode = {
  type: string;
  value?: string;
  name?: string | null;
  children?: MarkdownNode[];
};

function visibleText(node: MarkdownNode): string {
  if (
    node.type === "code" ||
    node.name === "pre" ||
    node.name === "script" ||
    node.name === "style"
  )
    return "";
  if (node.type === "text" || node.type === "inlineCode") return node.value ?? "";
  const text = node.children?.map(visibleText).join("") ?? "";
  return ["paragraph", "heading", "listItem", "mdxJsxFlowElement", "break"].includes(node.type)
    ? ` ${text} `
    : text;
}

export function readingTime(file: VFile, lang: Lang) {
  const tree = createProcessor({ format: "mdx" }).parse(file);
  const text = visibleText(tree);
  const words = [...new Intl.Segmenter(lang, { granularity: "word" }).segment(text)].filter(
    (segment) => segment.isWordLike,
  ).length;
  return Math.max(1, Math.ceil(words / (lang === "fa" ? 200 : 225)));
}

export const holidayMdx = {
  name: "daypedia:holiday-mdx",
  enforce: "pre" as const,
  async transform(code: string, id: string) {
    const [path, query] = id.split("?");
    if (!path?.endsWith(".mdx")) return;
    const file = new VFile({ path, value: code });
    const meta = readArticle(file);
    // Only the ID and language need to travel with the explorer.
    if (new URLSearchParams(query).has("indexOnly"))
      return {
        code: `export default ${JSON.stringify({ id: meta.id, lang: meta.lang })}`,
        map: null,
      };
    const minutes = readingTime(file, meta.lang);
    const body = await compile(file, { jsxImportSource: "vue", format: "mdx" });
    return {
      code: `${body}\nexport const article = ${JSON.stringify({ ...meta, minutes })}`,
      map: null,
    };
  },
};
