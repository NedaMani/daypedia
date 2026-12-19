<script setup lang="ts">
useSeoMeta({
  title: 'دی‌پدیا | تقویم شمسی، ساعت زنده و تبدیل تاریخ',
  description:
    'تقویم شمسی امروز، ساعت زنده ایران، مناسبت‌های روزانه، اوقات شرعی و تبدیل تاریخ شمسی، میلادی و قمری در دی‌پدیا.',
  ogTitle: 'دی‌پدیا | تقویم و ساعت ایران',
  ogDescription: 'تقویم شمسی امروز، ساعت زنده، مناسبت‌ها و تبدیل تاریخ در دی‌پدیا.',
  ogType: 'website',
  ogLocale: 'fa_IR',
})
</script>

<template>
  <div id="top" class="flex min-h-screen flex-col">
    <a
      href="#main"
      class="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-navy focus:px-4 focus:py-2 focus:text-white"
    >
      پرش به محتوای اصلی
    </a>
    <LayoutAppHeader />
    <main id="main" class="mx-auto w-full max-w-7xl flex-1 px-4 sm:px-6">
      <slot />
    </main>
    <LayoutAppFooter />
  </div>
</template>
