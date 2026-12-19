<script setup lang="ts">
import { SEASON_CONFIG } from '~/components/seasonal-header/seasonalConfig.ts'
import { handAngles, type HandAngles } from '#shared/utils/analogClock'
import { tehranDateTime } from '#shared/utils/jalali'

/**
 * Analog clock face (like the reference): numerals, tick marks and hands
 * animated with a smooth `requestAnimationFrame` sweep driven by
 * `shared/utils/analogClock`. Seasonal: the outer ring and second hand use
 * the current season's accent color (via `useSeason`), the face stays clean
 * white so the hands remain readable on the navy clock card.
 *
 * Sizes use the existing Tailwind spacing scale; the font is inherited
 * (Estedad). Decorative duplicate of the digital time next to it, so it is
 * `aria-hidden`. The loop pauses off-screen / when the tab is hidden,
 * steps once per second under `prefers-reduced-motion`, and is fully
 * cleaned up on unmount. SSR renders the face with hands at 12:00:00 and
 * the client takes over after mount — no hydration mismatch.
 */
const { season } = useSeason()

const accent = computed(() => {
  const hex = season.value ? SEASON_CONFIG[season.value].canopyColors[0] : undefined
  return hex === undefined ? '#0f9d9a' : `#${hex.toString(16).padStart(6, '0')}`
})

const angles = shallowRef<HandAngles>({ hour: 0, minute: 0, second: 0 })

// Round to 2 decimals so server and client stringify identical values
// (raw floats differ in the last digits and cause hydration mismatches).
const round2 = (n: number): number => Math.round(n * 100) / 100

const numerals = Array.from({ length: 12 }, (_, i) => {
  const value = i + 1
  const rad = ((value * 30 - 90) * Math.PI) / 180
  return {
    value: String(value),
    x: round2(100 + 74 * Math.cos(rad)),
    y: round2(100 + 74 * Math.sin(rad)),
  }
})

const ticks = Array.from({ length: 60 }, (_, i) => {
  const major = i % 5 === 0
  const rad = ((i * 6 - 90) * Math.PI) / 180
  const inner = major ? 84 : 88
  return {
    major,
    x1: round2(100 + inner * Math.cos(rad)),
    y1: round2(100 + inner * Math.sin(rad)),
    x2: round2(100 + 93 * Math.cos(rad)),
    y2: round2(100 + 93 * Math.sin(rad)),
  }
})

let rafId = 0
let running = false
let inViewport = true
let observer: IntersectionObserver | undefined = undefined

function tick(): void {
  if (!running) return
  const instant = new Date()
  // Hands always show Iran time (Asia/Tehran), wherever the visitor is.
  const t = tehranDateTime(instant)
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const stepped = reduced
    ? new Date(t.year, t.month - 1, t.day, t.hour, t.minute, t.second)
    : new Date(t.year, t.month - 1, t.day, t.hour, t.minute, t.second, instant.getMilliseconds())
  angles.value = handAngles(stepped)
  rafId = requestAnimationFrame(tick)
}

function start(): void {
  if (running || !inViewport || document.hidden) return
  running = true
  rafId = requestAnimationFrame(tick)
}

function stop(): void {
  running = false
  cancelAnimationFrame(rafId)
}

function onVisibilityChange(): void {
  if (document.hidden) stop()
  else start()
}

const rootRef = useTemplateRef<HTMLElement>('root')

onMounted(() => {
  document.addEventListener('visibilitychange', onVisibilityChange)
  if (rootRef.value && 'IntersectionObserver' in window) {
    observer = new IntersectionObserver(
      (entries) => {
        inViewport = entries.some((entry) => entry.isIntersecting)
        if (inViewport) start()
        else stop()
      },
      { threshold: 0 },
    )
    observer.observe(rootRef.value)
  }
  start()
})

onBeforeUnmount(() => {
  stop()
  observer?.disconnect()
  document.removeEventListener('visibilitychange', onVisibilityChange)
})
</script>

<template>
  <div ref="root" class="size-44 sm:size-48" aria-hidden="true">
    <svg viewBox="0 0 200 200" class="size-full" role="img" aria-label="ساعت عقربه‌ای">
      <!-- Face -->
      <circle cx="100" cy="100" r="96" fill="#ffffff" fill-opacity="0.96" />
      <circle cx="100" cy="100" r="96" fill="none" stroke="#c2c2c2" stroke-width="5" />
      <circle cx="100" cy="100" r="90" fill="none" class="stroke-navy/10" stroke-width="1" />

      <!-- Minute/hour ticks -->
      <g>
        <line
          v-for="(tick, index) in ticks"
          :key="index"
          :x1="tick.x1"
          :y1="tick.y1"
          :x2="tick.x2"
          :y2="tick.y2"
          class="stroke-ink"
          :stroke-width="tick.major ? 2 : 0.75"
          :opacity="tick.major ? 0.85 : 0.35"
          stroke-linecap="round"
        />
      </g>

      <!-- Numerals -->
      <g class="fill-ink text-sm font-bold">
        <text
          v-for="numeral in numerals"
          :key="numeral.value"
          :x="numeral.x"
          :y="numeral.y"
          text-anchor="middle"
          dominant-baseline="central"
        >
          {{ numeral.value }}
        </text>
      </g>

      <!-- Hour hand -->
      <g :transform="`rotate(${angles.hour} 100 100)`">
        <rect x="97.5" y="52" width="5" height="52" rx="2.5" class="fill-navy" />
      </g>
      <!-- Minute hand -->
      <g :transform="`rotate(${angles.minute} 100 100)`">
        <rect x="98" y="32" width="4" height="72" rx="2" class="fill-navy" />
      </g>
      <!-- Second hand (seasonal accent, smooth sweep) -->
      <g :transform="`rotate(${angles.second} 100 100)`">
        <rect x="99" y="22" width="2" height="98" rx="1" :fill="accent" />
        <circle cx="100" cy="124" r="4" :fill="accent" />
      </g>
      <text
        x="100"
        y="126"
        text-anchor="middle"
        font-size="11"
        font-style="italic"
        style="font-family: cursive"
        class="fill-[#313131]"
        opacity="0.85"
      >
        Carpe Diem
      </text>
      <!-- Hub -->
      <circle cx="100" cy="100" r="5" class="fill-navy" />
      <circle cx="100" cy="100" r="2" :fill="accent" />
    </svg>
  </div>
</template>
