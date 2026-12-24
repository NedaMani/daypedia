<script setup lang="ts">
import * as m from "#shared/paraglide/messages.js";
const { dir, lang, options } = useLocale();
const title = computed(() => m.site_title({}, options.value));
const description = computed(() => m.site_description({}, options.value));
useHead({ htmlAttrs: { lang, dir } });
useSeoMeta({
  title,
  description,
  ogTitle: title,
  ogDescription: description,
  ogType: "website",
  ogLocale: () => m.og_locale({}, options.value),
});
</script>

<template>
  <div><slot /></div>
</template>
