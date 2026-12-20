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

داده‌های `jalali.json`، `hijri.json` و `gregorian.json` به‌صورت مستقیم از نسخهٔ `2.1.0` مخزن [persian-holidays](https://github.com/karfekr/persian-holidays/releases/tag/2.1.0) از طریق jsDelivr دریافت و در حافظه و `localStorage` ذخیره (cache) می‌شوند. نشانی پایه در `HOLIDAYS_BASE_URL` داخل [app/utils/holidayData.ts](app/utils/holidayData.ts) متمرکز شده است و با متغیر محیطی `NUXT_PUBLIC_HOLIDAYS_BASE_URL` نیز قابل تغییر است. مجوز داده‌ها در [app/data/LICENSE](app/data/LICENSE) نگهداری می‌شود.

برای ارتقای نسخه، برچسب `@2.1.0` را در `HOLIDAYS_BASE_URL` به‌روزرسانی کنید و سپس پیوندها و برچسب‌های تکمیلی سازمان‌ها را در `app/utils/holidaySources.ts` و شناسه‌های سه مناسبت شاخص را در `app/utils/orbits.ts` بررسی کنید.

زمان کاربر از `useNow` می‌آید. `shared/utils/occurrences.ts` برای هر مناسبت، دورهٔ جاری یا نزدیک‌ترین تاریخ آینده را بر اساس زمان محلی محاسبه می‌کند. در حالت همهٔ تقویم‌ها، فیلتر ماه در رابط فارسی شمسی و در رابط انگلیسی میلادی است. انتخاب یک تقویم، ماه‌ها را به همان تقویم تغییر می‌دهد.

تبدیل تاریخ قمری برای نمایش، جست‌وجو و فیلتر ماه در `shared/utils/hijri.ts` با `iran-estehlal` انجام می‌شود. برای ماه‌های خارج از داده‌های ایران، طول ماه از تقویم ام‌القری در `@internationalized/date` گرفته می‌شود و تاریخ تخمینی با علامت ≈ نمایش داده می‌شود. برای دریافت داده‌های تازهٔ استهلال، نسخهٔ بسته را به‌روز کنید.

## دارایی‌های بصری

نقشه‌های روز و شب زمین و ابرها از [Solar System Scope](https://www.solarsystemscope.com/textures/) با مجوز [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) هستند. نقشهٔ ابرها کوچک و به WebP تبدیل شده است. تصویر `public/orbit.webp` خروجی صحنه با رنگ‌پردازی سایه‌زن و مدارهاست و هنگام بارگذاری یا نبود WebGL نمایش داده می‌شود. دو تصویر منظره برای کارت‌های امروز و فردا با هوش مصنوعی تولید شده‌اند.
