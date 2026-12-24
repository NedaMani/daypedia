// Permanent 301 redirects from legacy slug URLs (/holidays/<slug>) to event-ID URLs (/<id>).
const LEGACY_SLUGS: Record<string, string> = {
  nowruz: "jalali-01-01-3imwl2",
};

export default defineEventHandler((event) => {
  const slug = getRouterParam(event, "slug")?.toLowerCase();
  const id = slug ? LEGACY_SLUGS[slug] : undefined;
  if (!id) {
    throw createError({ statusCode: 404, statusMessage: "Article not found" });
  }
  const url = getRequestURL(event);
  return sendRedirect(event, `/${id}${url.search}`, 301);
});
