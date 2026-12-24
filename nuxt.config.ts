import tailwindcss from "@tailwindcss/vite";
import { paraglideVitePlugin } from "@inlang/paraglide-js";
import { resolve } from "node:path";
import { holidayMdx, listHolidayArticles } from "./build/holidayMdx";
import { HOLIDAYS_BASE_URL } from "./app/utils/holidayData";

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: "2026-12-18",
  devtools: { enabled: false },
  modules: ["@nuxt/icon"],
  css: ["~/assets/css/main.css"],

  runtimeConfig: {
    holidayArticles: listHolidayArticles(),
    public: {
      siteUrl: "https://daypedia.ir",
      holidaysBaseUrl: HOLIDAYS_BASE_URL,
    },
  },

  vite: {
    plugins: [
      paraglideVitePlugin({ project: resolve("project.inlang") }),
      holidayMdx,
      tailwindcss(),
    ],
  },

  icon: {
    serverBundle: "local",
    clientBundle: {
      scan: true,
    },
  },

  app: {
    head: {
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
