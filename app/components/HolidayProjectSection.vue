<script setup lang="ts">
import * as m from "#shared/paraglide/messages.js";
import { calendars } from "#shared/types/holiday";
import { repository } from "~/utils/holidaySources";

const INSTALL_CMD = "npm install persian-holidays";

const { options } = useLocale();
const { calName } = useHolidayFormat();

const copied = ref(false);
let copyTimer: ReturnType<typeof setTimeout> | undefined;

const pillars = computed(() => [
  {
    icon: "lucide:layers",
    title: m.project_pillar_coverage_title({}, options.value),
    body: m.project_pillar_coverage_body({}, options.value),
  },
  {
    icon: "lucide:languages",
    title: m.project_pillar_bilingual_title({}, options.value),
    body: m.project_pillar_bilingual_body({}, options.value),
  },
  {
    icon: "lucide:puzzle",
    title: m.project_pillar_modular_title({}, options.value),
    body: m.project_pillar_modular_body({}, options.value),
  },
]);

const ticks = Array.from({ length: 24 }, (_, i) => {
  const angle = (i * 15 * Math.PI) / 180;
  const cardinal = i % 6 === 0;
  const month = !cardinal && i % 2 === 0;
  const r1 = cardinal ? 155 : month ? 160 : 164;
  const r2 = 169;
  return {
    x1: +(180 + Math.cos(angle) * r1).toFixed(2),
    y1: +(180 + Math.sin(angle) * r1).toFixed(2),
    x2: +(180 + Math.cos(angle) * r2).toFixed(2),
    y2: +(180 + Math.sin(angle) * r2).toFixed(2),
    opacity: cardinal ? 0.28 : month ? 0.14 : 0.07,
  };
});

async function copyInstall() {
  try {
    await navigator.clipboard.writeText(INSTALL_CMD);
    copied.value = true;
    clearTimeout(copyTimer);
    copyTimer = setTimeout(() => {
      copied.value = false;
    }, 1800);
  } catch {
    copied.value = false;
  }
}

onBeforeUnmount(() => clearTimeout(copyTimer));
</script>

<template>
  <section
    aria-labelledby="holiday-project"
    class="relative mb-10 overflow-clip rounded-[24px] border border-line bg-[linear-gradient(155deg,#0f1727d4,#0a101ee6)] p-6 sm:mb-14 sm:p-9 lg:p-12"
  >
    <!-- Product hero -->
    <div class="grid items-center gap-10 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12">
      <!-- Cohesive content area -->
      <div class="min-w-0">
        <h2
          id="holiday-project"
          class="flex items-center gap-3.5 text-[clamp(30px,3.2vw,44px)] leading-[1.1] font-bold tracking-[-0.03em] text-ink"
        >
          <span
            class="grid size-11 shrink-0 place-items-center rounded-2xl border border-mint/25 bg-mint/10 text-mint sm:size-12"
            aria-hidden="true"
          >
            <Icon name="lucide:package" class="size-5 sm:size-6" />
          </span>
          <bdi lang="en" class="font-latin break-words">persian-holidays</bdi>
        </h2>

        <ul class="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] font-medium">
          <li
            v-for="calendar in calendars"
            :key="calendar"
            :class="calendar"
            class="flex items-center gap-2 text-soft"
          >
            <span
              class="size-2 rounded-full bg-(--accent) shadow-[0_0_10px_var(--accent)]"
              aria-hidden="true"
            />
            <span>{{ calName(calendar) }}</span>
          </li>
        </ul>

        <p
          class="mt-6 max-w-[54ch] text-justify text-[15px] leading-8 text-[#d6dfee] sm:text-base sm:leading-8"
        >
          {{ m.project_intro({}, options) }}
        </p>

        <!-- Actions & install grouped tightly together -->
        <div class="mt-7 flex w-full max-w-[440px] flex-col gap-3">
          <div class="grid grid-cols-2 gap-3">
            <a
              :href="repository"
              class="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-mint px-3 text-[13px] font-bold whitespace-nowrap text-[#041d1b] hover:-translate-y-0.5 hover:bg-[#83f8de] hover:text-[#041d1b] sm:gap-2.5 sm:px-5 sm:text-sm"
              target="_blank"
              rel="noopener"
            >
              <Icon name="lucide:github" class="size-4 shrink-0" aria-hidden="true" />
              {{ m.project_github({}, options) }}
            </a>
            <a
              href="https://www.npmjs.com/package/persian-holidays"
              class="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-line bg-surface/90 px-3 text-[13px] font-semibold whitespace-nowrap text-ink hover:-translate-y-0.5 hover:border-mint/45 sm:gap-2.5 sm:px-5 sm:text-sm"
              target="_blank"
              rel="noopener"
            >
              <Icon name="lucide:box" class="size-4 shrink-0" aria-hidden="true" />
              {{ m.project_npm({}, options) }}
            </a>
          </div>

          <div
            dir="ltr"
            class="flex items-center justify-between gap-3 rounded-xl border border-line bg-snippet/90 py-2.5 ps-4 pe-2.5 font-mono text-xs sm:text-[13px]"
          >
            <code class="min-w-0 truncate text-[#d6dfee]">
              <span class="me-2 text-soft select-none" aria-hidden="true">$</span
              ><span class="text-mint">npm</span> install persian-holidays
            </code>
            <button
              type="button"
              class="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2 py-1 font-sans text-xs font-medium text-soft hover:bg-white/5 hover:text-mint sm:px-2.5"
              :aria-label="copied ? m.copied({}, options) : m.copy({}, options)"
              @click="copyInstall"
            >
              <Icon
                :name="copied ? 'lucide:check' : 'lucide:copy'"
                class="size-3.5"
                :class="copied ? 'text-mint' : ''"
                aria-hidden="true"
              />
              <span class="hidden sm:inline">{{
                copied ? m.copied({}, options) : m.copy({}, options)
              }}</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Subtle astronomical illustration: three calendars sharing one moment -->
      <div
        dir="ltr"
        aria-hidden="true"
        class="calendar-dial relative mx-auto aspect-square w-full max-w-[280px] sm:max-w-[320px] lg:max-w-[360px]"
      >
        <div class="dial-glow absolute inset-[8%] rounded-full" />
        <svg viewBox="0 0 360 360" fill="none" class="relative size-full">
          <defs>
            <!-- Smooth fading arc gradients replacing expensive feGaussianBlur filters -->
            <linearGradient
              id="ph-trail-gregorian"
              gradientUnits="userSpaceOnUse"
              x1="286"
              y1="100"
              x2="314"
              y2="180"
            >
              <stop offset="0%" stop-color="var(--color-gregorian)" stop-opacity="0" />
              <stop offset="100%" stop-color="var(--color-gregorian)" stop-opacity="0.85" />
            </linearGradient>
            <linearGradient
              id="ph-trail-jalali"
              gradientUnits="userSpaceOnUse"
              x1="252"
              y1="112"
              x2="280"
              y2="180"
            >
              <stop offset="0%" stop-color="var(--color-jalali)" stop-opacity="0" />
              <stop offset="100%" stop-color="var(--color-jalali)" stop-opacity="0.85" />
            </linearGradient>
            <linearGradient
              id="ph-trail-hijri"
              gradientUnits="userSpaceOnUse"
              x1="229"
              y1="224"
              x2="246"
              y2="180"
            >
              <stop offset="0%" stop-color="var(--color-hijri)" stop-opacity="0" />
              <stop offset="100%" stop-color="var(--color-hijri)" stop-opacity="0.85" />
            </linearGradient>

            <radialGradient id="ph-core-halo" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="var(--color-ink)" stop-opacity="0.2" />
              <stop offset="100%" stop-color="var(--color-ink)" stop-opacity="0" />
            </radialGradient>
            <radialGradient id="ph-glow-gregorian" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="var(--color-gregorian)" stop-opacity="0.45" />
              <stop offset="100%" stop-color="var(--color-gregorian)" stop-opacity="0" />
            </radialGradient>
            <radialGradient id="ph-glow-jalali" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="var(--color-jalali)" stop-opacity="0.45" />
              <stop offset="100%" stop-color="var(--color-jalali)" stop-opacity="0" />
            </radialGradient>
            <radialGradient id="ph-glow-hijri" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="var(--color-hijri)" stop-opacity="0.42" />
              <stop offset="100%" stop-color="var(--color-hijri)" stop-opacity="0" />
            </radialGradient>
          </defs>

          <!-- Outer horological bezel & calibrated season/month ticks -->
          <circle
            cx="180"
            cy="180"
            r="169"
            stroke="var(--color-ink)"
            stroke-opacity="0.065"
            stroke-width="1"
          />
          <g>
            <line
              v-for="(tick, idx) in ticks"
              :key="idx"
              :x1="tick.x1"
              :y1="tick.y1"
              :x2="tick.x2"
              :y2="tick.y2"
              stroke="var(--color-ink)"
              :stroke-opacity="tick.opacity"
              stroke-width="1"
              stroke-linecap="round"
            />
          </g>

          <!-- Delicate radial axes -->
          <g
            stroke="var(--color-ink)"
            stroke-opacity="0.05"
            stroke-width="1"
            stroke-dasharray="2 5"
          >
            <line x1="180" y1="28" x2="180" y2="332" />
            <line x1="28" y1="180" x2="332" y2="180" />
          </g>

          <!-- Subtle armillary meridian guides behind the rings -->
          <g stroke="var(--color-ink)" stroke-opacity="0.045" stroke-width="1">
            <ellipse cx="180" cy="180" rx="134" ry="48" transform="rotate(-28 180 180)" />
            <ellipse cx="180" cy="180" rx="100" ry="38" transform="rotate(32 180 180)" />
          </g>

          <!-- Gregorian ring (outer, teal, clockwise, balanced initial phase) -->
          <g transform="rotate(18 180 180)">
            <circle
              cx="180"
              cy="180"
              r="134"
              stroke="var(--color-gregorian)"
              stroke-opacity="0.22"
              stroke-width="1"
            />
            <g class="orbit-spin orbit-gregorian">
              <g transform="rotate(-90 180 180)">
                <circle
                  cx="180"
                  cy="180"
                  r="134"
                  stroke="url(#ph-trail-gregorian)"
                  stroke-width="1.6"
                  stroke-dasharray="84 758"
                  stroke-dashoffset="84"
                  stroke-linecap="round"
                />
              </g>
              <circle cx="180" cy="46" r="14" fill="url(#ph-glow-gregorian)" />
              <circle
                cx="180"
                cy="46"
                r="9.5"
                stroke="var(--color-gregorian)"
                stroke-opacity="0.34"
                stroke-width="1"
              />
              <circle cx="180" cy="46" r="4.5" fill="var(--color-gregorian)" />
            </g>
          </g>

          <!-- Solar Hijri / Jalali ring (middle, amber, clockwise, asymmetric phase) -->
          <g transform="rotate(36 180 180)">
            <circle
              cx="180"
              cy="180"
              r="100"
              stroke="var(--color-jalali)"
              stroke-opacity="0.24"
              stroke-width="1"
            />
            <g class="orbit-spin orbit-jalali">
              <circle
                cx="180"
                cy="180"
                r="100"
                stroke="url(#ph-trail-jalali)"
                stroke-width="1.6"
                stroke-dasharray="68 560"
                stroke-dashoffset="68"
                stroke-linecap="round"
              />
              <circle cx="280" cy="180" r="13.5" fill="url(#ph-glow-jalali)" />
              <circle
                cx="280"
                cy="180"
                r="9.5"
                stroke="var(--color-jalali)"
                stroke-opacity="0.34"
                stroke-width="1"
              />
              <circle cx="280" cy="180" r="4.5" fill="var(--color-jalali)" />
            </g>
          </g>

          <!-- Lunar Hijri ring (inner, cool blue, faster counter-orbit with crescent marker) -->
          <g transform="rotate(52 180 180)">
            <circle
              cx="180"
              cy="180"
              r="66"
              stroke="var(--color-hijri)"
              stroke-opacity="0.25"
              stroke-width="1"
              stroke-dasharray="3 4"
            />
            <g class="orbit-spin orbit-hijri">
              <g transform="rotate(90 180 180)">
                <circle
                  cx="180"
                  cy="180"
                  r="66"
                  stroke="url(#ph-trail-hijri)"
                  stroke-width="1.6"
                  stroke-dasharray="48 367"
                  stroke-linecap="round"
                />
              </g>
              <circle cx="180" cy="246" r="12.5" fill="url(#ph-glow-hijri)" />
              <circle
                cx="180"
                cy="246"
                r="9"
                stroke="var(--color-hijri)"
                stroke-opacity="0.28"
                stroke-width="1"
              />
              <g transform="translate(180 246) rotate(12)">
                <path
                  d="M2.1-5.1a5.3 5.3 0 1 0 3.4 9.3A4.3 4.3 0 0 1 2.1-5.1Z"
                  fill="var(--color-hijri)"
                />
              </g>
            </g>
          </g>

          <!-- Shared convergence core: one moment across three calendars -->
          <g>
            <circle cx="180" cy="180" r="30" fill="url(#ph-core-halo)" />
            <circle
              cx="180"
              cy="180"
              r="24"
              stroke="var(--color-ink)"
              stroke-opacity="0.1"
              stroke-width="1"
            />
            <circle
              cx="180"
              cy="180"
              r="14"
              fill="#0d1526"
              stroke="var(--color-ink)"
              stroke-opacity="0.24"
              stroke-width="1"
            />
            <path
              class="core-pulse"
              d="M180 171 L182.1 177.9 L189 180 L182.1 182.1 L180 189 L177.9 182.1 L171 180 L177.9 177.9 Z"
              fill="var(--color-ink)"
            />
          </g>
        </svg>
      </div>
    </div>

    <!-- Core pillars -->
    <div
      class="mt-10 grid gap-7 border-t border-line pt-8 md:grid-cols-3 md:gap-9 lg:mt-12 lg:pt-9"
    >
      <div v-for="pillar in pillars" :key="pillar.title" class="min-w-0">
        <h3 class="flex items-center gap-2.5 text-[15px] font-semibold text-ink">
          <Icon :name="pillar.icon" class="size-[18px] text-mint" aria-hidden="true" />
          {{ pillar.title }}
        </h3>
        <p class="mt-2.5 text-justify text-sm leading-7 text-soft">
          {{ pillar.body }}
        </p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.dial-glow {
  background: radial-gradient(
    circle at 50% 50%,
    rgba(70, 235, 200, 0.11) 0%,
    rgba(163, 205, 255, 0.06) 36%,
    rgba(255, 190, 102, 0.045) 58%,
    transparent 74%
  );
  opacity: 0.72;
  transition: opacity 0.45s ease;
}

.calendar-dial:hover .dial-glow {
  opacity: 1;
}

.orbit-spin {
  transform-origin: 50% 50%;
  transform-box: view-box;
  will-change: transform;
}

.orbit-gregorian {
  animation: dial-rotate 64s linear infinite;
}

.orbit-jalali {
  animation: dial-rotate 48s linear infinite;
}

.orbit-hijri {
  animation: dial-rotate-reverse 34s linear infinite;
}

.core-pulse {
  transform-origin: 50% 50%;
  transform-box: view-box;
  animation: core-breathe 5.5s ease-in-out infinite;
}

@keyframes dial-rotate {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

@keyframes dial-rotate-reverse {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(-360deg);
  }
}

@keyframes core-breathe {
  0%,
  100% {
    opacity: 0.72;
    transform: scale(0.9);
  }
  50% {
    opacity: 1;
    transform: scale(1.06);
  }
}

@media (prefers-reduced-motion: reduce) {
  .dial-glow {
    transition: none;
  }

  .orbit-gregorian,
  .orbit-jalali,
  .orbit-hijri,
  .core-pulse {
    animation: none;
  }
}
</style>
