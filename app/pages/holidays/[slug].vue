<script setup lang="ts">
definePageMeta({ key: (route) => route.path });
const route = useRoute();
const router = useRouter();
const { lang, fa, t, number } = useI18nState();
const slug = String(route.params.slug);
const articlePath = route.path;
lang.value = route.query.lang === "en" ? "en" : "fa";
const [persian, english] = await Promise.all([
  loadHolidayArticle(slug, "fa"),
  loadHolidayArticle(slug, "en"),
]);
if (!persian && !english)
  throw createError({ statusCode: 404, statusMessage: "Article not found" });

const page = computed(() => (fa.value ? persian : english));
const article = computed(() => page.value?.article);
const sourceHost = computed(
  () => article.value && new URL(article.value.source).hostname.replace(/^www\./, ""),
);
const unavailable = computed(() =>
  t("ترجمهٔ این مقاله هنوز منتشر نشده است.", "This article is not available in English yet."),
);
const title = computed(
  () => `${article.value?.title ?? unavailable.value} | ${t("دی‌پدیا", "Daypedia")}`,
);
const summary = computed(() => article.value?.summary ?? unavailable.value);

watch(
  () => route.query.lang,
  (value) => {
    if (router.currentRoute.value.path === articlePath) lang.value = value === "en" ? "en" : "fa";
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

useSeoMeta({
  title,
  description: summary,
  ogType: "article",
  ogTitle: () => article.value?.title ?? unavailable.value,
  ogDescription: summary,
  ogLocale: () => t("fa_IR", "en_US"),
});
</script>

<template>
  <div
    class="site-glow relative isolate min-h-dvh overflow-clip"
    :lang="lang"
    :dir="fa ? 'rtl' : 'ltr'"
  >
    <LayoutAppHeader @view="changeView" />
    <main class="mx-auto max-w-3xl px-5 pt-7 pb-16 sm:px-10 sm:pt-12">
      <NuxtLink to="/explorer" class="inline-flex items-center gap-2 text-mint hover:underline">
        <Icon :name="fa ? 'lucide:arrow-right' : 'lucide:arrow-left'" />{{
          t("بازگشت به کاوشگر", "Back to explorer")
        }}
      </NuxtLink>
      <article v-if="page && article" class="mt-10 sm:mt-16">
        <header class="mb-9 border-b border-line pb-8">
          <div class="flex items-center gap-2 text-sm text-soft">
            <Icon name="lucide:clock" />
            {{
              t(`${number(article.minutes)} دقیقه مطالعه`, `${number(article.minutes)} min read`)
            }}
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
          {{ t("منبع", "Source") }}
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
