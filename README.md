# دی‌پدیا | Daypedia

رصدخانه و کاوشگر دوزبانهٔ [persian-holidays](https://github.com/karfekr/persian-holidays) با Nuxt 4، Vue 3 و Three.js.

## اجرای محلی

با Node.js 24 و pnpm 12 اجرا کنید.

```sh
pnpm install
pnpm dev
```

برای بررسی تغییرات از دستورهای زیر استفاده کنید.

```sh
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

## به‌روزرسانی داده‌ها

سه فایل JSON در `app/data` از نسخهٔ 1.8.2 برداشته شده‌اند. فایل‌های YAML این نسخه با [این نسخهٔ مخزن](https://github.com/karfekr/persian-holidays/tree/38d3e78c0a46fa2d30a50670f1f16ff1c8d1b94a/data) یکسان‌اند. مجوز داده‌ها در [app/data/LICENSE](app/data/LICENSE) است.

۱. در مخزن اصلی پس از نصب وابستگی‌ها، `node scripts/build-json.mjs` را اجرا کنید.
۲. فایل‌های `jalali.json`، `hijri.json` و `gregorian.json` را از `src/data` به `app/data` منتقل و جایگزین کنید.
۳. پیوندها و برچسب‌های تکمیلی سازمان‌ها را در `app/utils/holidaySources.ts` و شناسه‌های سه مناسبت شاخص را در `app/utils/orbits.ts` بررسی کنید. سپس آزمون‌ها و ساخت پروژه را اجرا کنید.

زمان کاربر از `useNow` می‌آید. `shared/utils/occurrences.ts` برای هر مناسبت، دورهٔ جاری یا نزدیک‌ترین تاریخ آینده را بر اساس زمان محلی و تقویم ام‌القری محاسبه می‌کند. در حالت همهٔ تقویم‌ها، فیلتر ماه در رابط فارسی شمسی و در رابط انگلیسی میلادی است. انتخاب یک تقویم، ماه‌ها را به همان تقویم تغییر می‌دهد.

## دارایی‌های بصری

نقشه‌های روز و شب زمین و ابرها از [Solar System Scope](https://www.solarsystemscope.com/textures/) با مجوز [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) هستند. نقشهٔ ابرها کوچک و به WebP تبدیل شده است. تصویر `public/orbit.webp` خروجی صحنه با رنگ‌پردازی سایه‌زن و مدارهاست و هنگام بارگذاری یا نبود WebGL نمایش داده می‌شود. دو تصویر منظره برای کارت‌های امروز و فردا با هوش مصنوعی تولید شده‌اند.
