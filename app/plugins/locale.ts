import {
  baseLocale,
  cookieMaxAge,
  cookieName,
  isLocale,
  type Locale,
} from "#shared/paraglide/runtime.js";

export default defineNuxtPlugin(() => {
  const lang = useCookie<Locale>(cookieName, {
    default: () => baseLocale,
    decode: (value) => (isLocale(value) ? value : baseLocale),
    maxAge: cookieMaxAge,
    sameSite: "lax",
  });
  return { provide: { lang } };
});
