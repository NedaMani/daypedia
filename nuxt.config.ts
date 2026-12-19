import tailwindcss from '@tailwindcss/vite'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2026-12-18',
  devtools: { enabled: false },
  modules: ['@nuxt/icon', 'shadcn-nuxt'],
  css: ['~/assets/css/main.css'],

  shadcn: {
    prefix: '',
    componentDir: '@/components/ui',
  },

  vite: {
    plugins: [tailwindcss()],
  },

  icon: {
    serverBundle: 'local',
    clientBundle: {
      scan: true,
    },
  },

  app: {
    head: {
      htmlAttrs: {
        lang: 'fa',
        dir: 'rtl',
      },
      title: 'Daypedia | تقویم و ساعت ایران',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        {
          name: 'description',
          content: 'تقویم شمسی، ساعت زنده ایران، مناسبت‌های روزانه و اوقات شرعی در Daypedia.',
        },
        { name: 'theme-color', content: '#172554' },
        { property: 'og:title', content: 'Daypedia | تقویم و ساعت ایران' },
        {
          property: 'og:description',
          content: 'تقویم شمسی امروز، ساعت زنده ایران، مناسبت‌ها و اوقات شرعی.',
        },
        { property: 'og:type', content: 'website' },
        { property: 'og:locale', content: 'fa_IR' },
      ],
    },
  },

  typescript: {
    strict: true,
  },
})
