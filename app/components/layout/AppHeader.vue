<script setup lang="ts">
const menuOpen = ref(false)

const links = [
  { label: 'تقویم', href: '#calendar' },
  { label: 'مناسبت‌ها', href: '#occasions' },
  { label: 'اوقات شرعی', href: '#prayer-times' },
  { label: 'تبدیل تاریخ', href: '#converter' },
]

function closeMenu() {
  menuOpen.value = false
}
</script>

<template>
  <header class="sticky top-0 z-50 isolate border-b border-border">
    <!-- Seasonal Three.js background layer (behind all navbar content). -->
    <SeasonalHeader class="z-0" />
    <div
      class="relative z-10 mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 [text-shadow:0_1px_2px_rgb(255_255_255/0.9),0_0_6px_rgb(255_255_255/0.7)] sm:px-6"
    >
      <!-- Brand -->
      <a href="#top" class="flex items-center gap-2.5" aria-label="دی‌پدیا — بازگشت به بالای صفحه">
        <span
          class="grid size-10 place-items-center rounded-xl bg-navy text-white shadow-card"
          aria-hidden="true"
        >
          <Icon name="lucide:calendar-days" class="size-5" />
        </span>
        <span class="leading-tight">
          <span class="block text-lg font-extrabold text-navy">دی‌پدیا</span>
          <span class="block text-[11px] text-muted-foreground">تقویم و ساعت ایران</span>
        </span>
      </a>

      <!-- Desktop nav -->
      <nav class="hidden items-center gap-1 md:flex" aria-label="ناوبری اصلی">
        <a
          v-for="link in links"
          :key="link.href"
          :href="link.href"
          class="rounded-lg px-3 py-2 text-sm font-medium text-ink transition-colors hover:bg-teal-soft hover:text-navy"
        >
          {{ link.label }}
        </a>
        <a
          href="#top"
          class="ms-2 inline-flex items-center gap-1.5 rounded-lg bg-teal px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-dark"
        >
          <Icon name="lucide:locate-fixed" class="size-4" aria-hidden="true" />
          امروز
        </a>
      </nav>

      <!-- Mobile toggle -->
      <button
        type="button"
        class="grid size-11 place-items-center rounded-lg text-navy transition-colors hover:bg-teal-soft md:hidden"
        :aria-expanded="menuOpen"
        aria-controls="mobile-nav"
        :aria-label="menuOpen ? 'بستن منو' : 'باز کردن منو'"
        @click="menuOpen = !menuOpen"
      >
        <Icon v-if="menuOpen" name="lucide:x" class="size-6" aria-hidden="true" />
        <Icon v-else name="lucide:menu" class="size-6" aria-hidden="true" />
      </button>
    </div>

    <!-- Mobile nav -->
    <nav
      v-if="menuOpen"
      id="mobile-nav"
      class="relative z-10 border-t border-border px-4 py-3 [text-shadow:0_1px_2px_rgb(255_255_255/0.9),0_0_6px_rgb(255_255_255/0.7)] md:hidden"
      aria-label="ناوبری موبایل"
    >
      <a
        v-for="link in links"
        :key="link.href"
        :href="link.href"
        class="block rounded-lg px-3 py-3 text-base font-medium text-ink transition-colors hover:bg-teal-soft"
        @click="closeMenu"
      >
        {{ link.label }}
      </a>
      <a
        href="#top"
        class="mt-2 flex items-center justify-center gap-2 rounded-lg bg-teal px-4 py-3 text-base font-semibold text-white"
        @click="closeMenu"
      >
        <Icon name="lucide:locate-fixed" class="size-4" aria-hidden="true" />
        امروز
      </a>
    </nav>
  </header>
</template>
