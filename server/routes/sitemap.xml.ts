interface SitemapArticle {
  id: string;
  langs: string[];
}

function escapeXml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function urlEntry(loc: string, alternates?: { hreflang: string; href: string }[]) {
  const links = alternates
    ?.map(
      ({ hreflang, href }) =>
        `    <xhtml:link rel="alternate" hreflang="${escapeXml(hreflang)}" href="${escapeXml(href)}" />`,
    )
    .join("\n");
  return links
    ? `  <url>\n    <loc>${escapeXml(loc)}</loc>\n${links}\n  </url>`
    : `  <url>\n    <loc>${escapeXml(loc)}</loc>\n  </url>`;
}

export default defineEventHandler((event) => {
  const config = useRuntimeConfig(event);
  const siteUrl = config.public.siteUrl.replace(/\/+$/, "");
  const articles = (config.holidayArticles ?? []) as SitemapArticle[];

  const entries: string[] = [urlEntry(`${siteUrl}/`), urlEntry(`${siteUrl}/explorer`)];

  for (const article of articles) {
    const hasFa = article.langs.includes("fa");
    const hasEn = article.langs.includes("en");
    const alternates: { hreflang: string; href: string }[] = [];
    if (hasFa) alternates.push({ hreflang: "fa", href: `${siteUrl}/${article.id}` });
    if (hasEn) alternates.push({ hreflang: "en", href: `${siteUrl}/${article.id}?lang=en` });
    const defaultHref = hasFa
      ? `${siteUrl}/${article.id}`
      : hasEn
        ? `${siteUrl}/${article.id}?lang=en`
        : undefined;
    if (defaultHref) alternates.push({ hreflang: "x-default", href: defaultHref });

    if (hasFa) entries.push(urlEntry(`${siteUrl}/${article.id}`, alternates));
    if (hasEn) entries.push(urlEntry(`${siteUrl}/${article.id}?lang=en`, alternates));
  }

  setHeader(event, "content-type", "application/xml; charset=utf-8");
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...entries,
    "</urlset>",
  ].join("\n");
});
