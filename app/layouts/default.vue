<script setup lang="ts">
const { fa, lang, t } = useI18nState();
const title = computed(() =>
  t("دی‌پدیا | سه تقویم، یک آسمان", "Daypedia | Three calendars, one sky"),
);
const description = computed(() =>
  t(
    "جست‌وجو در مناسبت‌ها و تعطیلات تقویم‌های شمسی، قمری و میلادی.",
    "Explore holidays and observances across the Solar Hijri, Lunar Hijri and Gregorian calendars.",
  ),
);
useHead({ htmlAttrs: { lang, dir: computed(() => (fa.value ? "rtl" : "ltr")) } });
useSeoMeta({
  title,
  description,
  ogTitle: title,
  ogDescription: description,
  ogType: "website",
  ogLocale: () => t("fa_IR", "en_US"),
});
</script>

<template>
  <div><slot /></div>
</template>
