import tailwindcss from "@tailwindcss/vite";
import { holidayMdx } from "./build/holidayMdx";
import { HOLIDAYS_BASE_URL } from "./app/utils/holidayData";

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: "2026-12-18",
  devtools: { enabled: false },
  modules: ["@nuxt/icon"],
  css: ["~/assets/css/main.css"],

  runtimeConfig: {
    public: {
      holidaysBaseUrl: HOLIDAYS_BASE_URL,
    },
  },

  vite: {
    plugins: [holidayMdx, tailwindcss()],
  },

  icon: {
    serverBundle: "local",
    clientBundle: {
      scan: true,
    },
  },

  app: {
    head: {
      htmlAttrs: {
        lang: "fa",
        dir: "rtl",
      },
      link: [{ rel: "icon", href: "/mark.svg" }],
      meta: [
        { charset: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        { name: "theme-color", content: "#070A12" },
      ],
    },
  },

  typescript: { strict: true },
});
