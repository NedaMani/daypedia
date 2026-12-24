<script setup lang="ts">
import * as m from "#shared/paraglide/messages.js";
import { isLocale } from "#shared/paraglide/runtime.js";

definePageMeta({ key: (route) => route.path });
const route = useRoute();
const router = useRouter();
const config = useRuntimeConfig();
const { lang, fa, options } = useLocale();
const { number } = useHolidayFormat();

const id = String(route.params.id);
const articlePath = route.path;
if (isLocale(route.query.lang)) lang.value = route.query.lang;

const [persian, english] = await Promise.all([
  loadHolidayArticle(id, "fa"),
  loadHolidayArticle(id, "en"),
]);
if (!persian && !english)
  throw createError({ statusCode: 404, message: m.article_not_found({}, options.value) });

const siteUrl = computed(() => config.public.siteUrl.replace(/\/+$/, ""));
const page = computed(() => (fa.value ? persian : english));
const article = computed(() => page.value?.article);
const sourceHost = computed(
  () => article.value && new URL(article.value.source).hostname.replace(/^www\./, ""),
);
const unavailable = computed(() => m.article_unavailable({}, options.value));
const title = computed(() =>
  m.article_title({ title: article.value?.title ?? unavailable.value }, options.value),
);
const summary = computed(() => article.value?.summary ?? unavailable.value);

const canonicalUrl = computed(() => {
  const path = holidayArticlePath(id, lang.value) ?? articlePath;
  return `${siteUrl.value}${path}`;
});
const alternateLinks = computed(() => {
  const links: (
    | { rel: "canonical"; href: string }
    | { rel: "alternate"; hreflang: string; href: string }
  )[] = [{ rel: "canonical", href: canonicalUrl.value }];
  const faPath = holidayArticlePath(id, "fa");
  const enPath = holidayArticlePath(id, "en");
  if (faPath) links.push({ rel: "alternate", hreflang: "fa", href: `${siteUrl.value}${faPath}` });
  if (enPath) links.push({ rel: "alternate", hreflang: "en", href: `${siteUrl.value}${enPath}` });
  const defaultPath = faPath ?? enPath;
  if (defaultPath)
    links.push({ rel: "alternate", hreflang: "x-default", href: `${siteUrl.value}${defaultPath}` });
  return links;
});

watch(
  () => route.query.lang,
  (value) => {
    if (router.currentRoute.value.path === articlePath) lang.value = isLocale(value) ? value : "fa";
  },
);
watch(lang, (value) => {
  const queryLang = value === "en" ? "en" : undefined;
  if (router.currentRoute.value.path === articlePath && route.query.lang !== queryLang)
    void router.replace({ query: { ...route.query, lang: queryLang } });
});

function changeView(explorer: boolean) {
  void navigateTo(explorer ? "/explorer" : "/");
}

useHead({ link: alternateLinks });
useSeoMeta({
  title,
  description: summary,
  ogType: "article",
  ogUrl: canonicalUrl,
  ogTitle: () => article.value?.title ?? unavailable.value,
  ogDescription: summary,
  ogLocale: () => m.og_locale({}, options.value),
  ogLocaleAlternate: () => (fa.value ? ["en_US"] : ["fa_IR"]),
});
</script>

<template>
  <div class="site-glow relative isolate min-h-dvh overflow-clip">
    <LayoutAppHeader @view="changeView" />
    <main class="mx-auto max-w-3xl px-5 pt-7 pb-16 sm:px-10 sm:pt-12">
      <NuxtLink to="/explorer" class="inline-flex items-center gap-2 text-mint hover:underline">
        <Icon :name="fa ? 'lucide:arrow-right' : 'lucide:arrow-left'" />{{
          m.back_to_explorer({}, options)
        }}
      </NuxtLink>
      <article v-if="page && article" class="mt-10 sm:mt-16">
        <header class="mb-9 border-b border-line pb-8">
          <div class="flex items-center gap-2 text-sm text-soft">
            <Icon name="lucide:clock" />
            {{ m.reading_time({ minutes: number(article.minutes) }, options) }}
          </div>
          <h1 class="my-5 text-3xl leading-snug font-extrabold sm:text-5xl">{{ article.title }}</h1>
          <p class="text-lg leading-9 text-hijri">{{ article.summary }}</p>
        </header>
        <div
          class="space-y-5 text-lg leading-9 wrap-anywhere text-[#d3dded] [&_a]:text-mint [&_a]:underline [&_blockquote]:border-s-2 [&_blockquote]:border-mint [&_blockquote]:ps-5 [&_h2]:mt-9 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-ink [&_h3]:text-xl [&_h3]:font-bold [&_ol]:list-decimal [&_ol]:ps-6 [&_pre]:overflow-auto [&_ul]:list-disc [&_ul]:ps-6"
        >
          <component :is="page.default" :key="lang" />
        </div>
        <footer class="mt-10 flex items-center gap-3 border-t border-line pt-6 text-soft">
          {{ m.source({}, options) }}
          <a
            :href="article.source"
            class="inline-flex items-center gap-2 text-mint hover:underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            <bdi>{{ sourceHost }}</bdi><Icon name="lucide:external-link" />
          </a>
        </footer>
      </article>
      <p v-else class="mt-10 text-lg text-soft">{{ unavailable }}</p>
    </main>
  </div>
</template>
