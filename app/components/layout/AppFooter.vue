<script setup lang="ts">
const year = new Date().getFullYear()
</script>

<template>
  <footer class="mt-12 border-t border-border bg-navy text-white">
    <div class="mx-auto grid w-full max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-3">
      <div>
        <p class="flex items-center gap-2.5">
          <span class="grid size-9 place-items-center rounded-lg bg-white/10" aria-hidden="true">
            <Icon name="lucide:calendar-days" class="size-5" />
          </span>
          <span class="text-lg font-extrabold">دی‌پدیا</span>
        </p>
        <p class="mt-3 max-w-xs text-sm leading-7 text-white/70">
          مرجع سبک و سریع تقویم شمسی، ساعت رسمی ایران، مناسبت‌های روزانه و تبدیل تاریخ.
        </p>
      </div>

      <nav aria-label="پیوندهای پایین صفحه">
        <h3 class="text-sm font-bold text-white/90">دسترسی سریع</h3>
        <ul class="mt-3 space-y-2 text-sm">
          <li>
            <a class="text-white/70 transition-colors hover:text-white" href="#calendar"
              >تقویم ماه جاری</a
            >
          </li>
          <li>
            <a class="text-white/70 transition-colors hover:text-white" href="#occasions"
              >مناسبت‌های امروز</a
            >
          </li>
          <li>
            <a class="text-white/70 transition-colors hover:text-white" href="#prayer-times"
              >اوقات شرعی</a
            >
          </li>
          <li>
            <a class="text-white/70 transition-colors hover:text-white" href="#converter"
              >تبدیل تاریخ</a
            >
          </li>
        </ul>
      </nav>

      <div>
        <h3 class="text-sm font-bold text-white/90">درباره داده‌ها</h3>
        <p class="mt-3 text-sm leading-7 text-white/70">
          تبدیل تاریخ‌ها بر اساس تقویم جلالی و استانداردهای بین‌المللی انجام می‌شود. بخش‌هایی که هنوز به
          داده واقعی متصل نیستند، به‌روشنی مشخص شده‌اند.
        </p>
      </div>
    </div>

    <div class="border-t border-white/10">
      <p class="mx-auto w-full max-w-7xl px-4 py-4 text-center text-xs text-white/60 sm:px-6">
        © <span class="tnum">{{ year.toLocaleString('fa-IR') }}</span> دی‌پدیا — همه حقوق محفوظ است.
      </p>
    </div>
  </footer>
</template>
