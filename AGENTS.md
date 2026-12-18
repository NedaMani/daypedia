# AGENTS.md — Daypedia

## سیاست سراسری

همه ایجنت‌های این ماشین تابع [USER_RESPECT_AUTHORITY_POLICY](../../.config/ai-agents/USER_RESPECT_AUTHORITY_POLICY.md) هستند؛ کاربر بالاترین مرجع تصمیم‌گیری پروژه است.

## پشته فناوری

- Nuxt 4 + Vue 3 (Composition API، `<script setup lang="ts">`) + TypeScript strict
- Tailwind CSS 4 (پلاگین Vite، پیکربندی CSS-first در `app/assets/css/main.css`)
- آیکون‌ها: `@nuxt/icon` با مجموعه محلی Lucide
- تاریخ: `jalaali-js` برای تبدیل شمسی/میلادی، `Intl.DateTimeFormat` برای قالب‌بندی و تقویم قمری (ام‌القری)
- مدیر بسته: **pnpm** (اسکریپت‌های build فقط برای `esbuild` در `pnpm-workspace.yaml` مجاز شده‌اند)

## قوانین پروژه

- رابط کاملاً فارسی و RTL (`lang="fa" dir="rtl"` در `nuxt.config.ts`).
- منطق خالص تاریخ در `shared/utils/` و تایپ‌ها در `shared/types/`؛ این لایه‌ها نباید به Vue/Nuxt وابسته شوند.
- کامپوننت‌ها کوچک و متمرکز (`app/components/{ui,layout,clock,calendar,occasions,prayer-times,converter}`)؛ منطق واکنشی در composableها.
- هرگز تاریخ یا زمان را hardcode نکنید. زمان حال از `useNow` می‌آید و در سرور `null` است تا hydration mismatch رخ ندهد.
- داده ساختگی را هرگز به‌جای داده واقعی جا نزنید: مناسبت‌ها «داده نمونه» هستند و اوقات شرعی تا زمان اتصال به سرویس موقعیت، `--:--` نمایش داده می‌شود.
- بدون نیاز واقعی Pinia یا state سراسری اضافه نکنید.

## بررسی قبل از commit

```bash
pnpm lint && pnpm typecheck && pnpm test && pnpm build
```

## عنوان‌ها و نام کامپوننت‌ها

Nuxt نام کامپوننت را از مسیر می‌سازد و بخش تکراری را حذف می‌کند؛ برای مثال `components/prayer-times/PrayerTimes.vue` با نام `<PrayerTimes />` شناخته می‌شود، نه `PrayerTimesPrayerTimes`. نام‌های واقعی در `.nuxt/components.d.ts` قابل بررسی‌اند.
