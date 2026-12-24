import { getTextDirection } from "#shared/paraglide/runtime.js";

export function useLocale() {
  const lang = useNuxtApp().$lang;
  const dir = computed(() => getTextDirection(lang.value));
  const fa = computed(() => lang.value === "fa");
  const other = computed(() => (fa.value ? "en" : "fa"));
  // Pass the request's locale explicitly so SSR and reactive client renders use the same messages.
  const options = computed(() => ({ locale: lang.value }));
  return { lang, dir, fa, other, options };
}
