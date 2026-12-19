<script setup lang="ts">
import type { Season } from '#shared/utils/season'
import { SEASON_CONFIG } from './seasonalConfig.ts'
import type { SeasonalSceneHandle } from './seasonalScene.ts'

/**
 * Decorative seasonal Three.js scene, rendered as the BACKGROUND layer of
 * the navbar (`AppHeader`): it fills the navbar box (`absolute inset-0`)
 * behind the logo/navigation foreground, confined to the navbar bar
 * itself (top 64px) even when the mobile menu expands below it. It owns
 * no layout height of its own, so page content is never pushed down by a
 * separate banner.
 *
 * Client-only by construction: the (lazy) Three.js chunk is imported and the
 * renderer created inside `onMounted`, so SSR never touches `window`/`document`/
 * WebGL and server/first-client markup agree (gradient backdrop, no canvas on
 * the server) — no hydration mismatch. If WebGL cannot start, the gradient
 * backdrop alone remains as a graceful fallback.
 *
 * Purely decorative and non-interactive: `aria-hidden`, `pointer-events-none`
 * on the whole layer. Nothing paints over the canvas (no veil, no panel, no
 * blur), so the foliage stays clearly visible behind the navbar content.
 */
const { season } = useSeason()

const mountRef = useTemplateRef<HTMLElement>('mount')
const scene = shallowRef<SeasonalSceneHandle | null>(null)
const webglFailed = shallowRef(false)

let resizeObserver: ResizeObserver | undefined = undefined
let intersectionObserver: IntersectionObserver | undefined = undefined
let mediaQuery: MediaQueryList | undefined = undefined
let disposed = false
let pendingSeason: Season | null = null

const backdropStyle = computed(() => ({
  background:
    season.value !== null
      ? SEASON_CONFIG[season.value].backdrop
      : 'linear-gradient(180deg, #eef2f7 0%, rgba(245,247,250,0) 100%)',
}))

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function applyResize(): void {
  const mount = mountRef.value
  if (!mount || !scene.value) return
  const rect = mount.getBoundingClientRect()
  scene.value.resize(Math.round(rect.width), Math.round(rect.height))
}

async function initScene(): Promise<void> {
  const mount = mountRef.value
  if (!mount || scene.value || disposed) return
  // Dynamic import: Three.js loads as a separate client chunk after mount,
  // never blocking SSR or the first paint of the page itself.
  const { createSeasonalScene: create } = await import('./seasonalScene.ts')
  if (disposed) return
  const handle = create(mount, { reducedMotion: prefersReducedMotion() })
  if (!handle) {
    webglFailed.value = true
    return
  }
  scene.value = handle
  applyResize()
  if (pendingSeason ?? season.value) {
    handle.setSeason((pendingSeason ?? season.value) as Season)
  }
  // Re-create cleanly when the user's reduced-motion setting changes.
  mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  mediaQuery.addEventListener('change', onReducedMotionChange)

  resizeObserver = new ResizeObserver(() => applyResize())
  resizeObserver.observe(mount)

  intersectionObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) handle.setVisible(entry.isIntersecting)
    },
    { threshold: 0 },
  )
  intersectionObserver.observe(mount)
}

function onReducedMotionChange(): void {
  scene.value?.dispose()
  scene.value = null
  resizeObserver?.disconnect()
  intersectionObserver?.disconnect()
  void initScene()
}

onMounted(() => {
  void initScene()
})

// Season changes (including the automatic Jalali month rollover from useNow,
// and the dev-only ?season= preview) crossfade inside the scene.
watch(season, (value) => {
  if (!value) return
  pendingSeason = value
  scene.value?.setSeason(value)
})

onBeforeUnmount(() => {
  disposed = true
  resizeObserver?.disconnect()
  intersectionObserver?.disconnect()
  mediaQuery?.removeEventListener('change', onReducedMotionChange)
  scene.value?.dispose()
  scene.value = null
})
</script>

<template>
  <div
    class="pointer-events-none absolute inset-x-0 top-0 h-16 overflow-hidden"
    aria-hidden="true"
    :data-season="season ?? undefined"
  >
    <!-- Backdrop: SSR/fallback layer; the transparent WebGL canvas paints over it. -->
    <div class="absolute inset-0 transition-[background] duration-700" :style="backdropStyle" />
    <!-- Three.js mount point (client-only; stays empty on the server).
         No overlay/veil above the canvas: the seasonal scene must stay
         clearly visible behind the navbar content. Readability comes from
         the scene's own density control + a subtle text halo on the
         foreground (see AppHeader), never from a covering panel. -->
    <div ref="mount" class="absolute inset-0 [&>canvas]:size-full" />
    <!-- Subtle localized lift only in the lower band where the navbar text
         sits (0% at the top edge → 25% at the bottom). No blur, no panel:
         the foliage along the top stays fully visible and crisp. -->
    <div class="absolute inset-0 bg-gradient-to-b from-transparent via-surface/10 to-surface/25" />
  </div>
</template>
