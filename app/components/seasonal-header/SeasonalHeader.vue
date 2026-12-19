<script setup lang="ts">
import { SEASON_CONFIG } from './seasonalConfig.ts'

/**
 * Decorative seasonal Three.js scene, rendered as the BACKGROUND layer of
 * the navbar (`AppHeader`): it fills the navbar box behind the
 * logo/navigation foreground, confined to the navbar bar itself (top 64px)
 * even when the mobile menu expands below it. It owns no layout height of
 * its own, so page content is never pushed down by a separate banner.
 *
 * Scene lifecycle lives in `useSeasonalScene` (client-only, lazy client
 * chunk, no SSR/WebGL access, full disposal). If WebGL cannot start, the
 * gradient backdrop alone remains as a graceful fallback.
 *
 * Purely decorative and non-interactive: `aria-hidden`, `pointer-events-none`
 * on the whole layer. Nothing paints over the canvas except a subtle
 * localized lift in the lower band where the navbar text sits, so the
 * foliage stays clearly visible behind the navbar content.
 */
const mountRef = useTemplateRef<HTMLElement>('mount')
const { season } = useSeasonalScene(mountRef)

const backdropStyle = computed(() => ({
  background:
    season.value !== null
      ? SEASON_CONFIG[season.value].backdrop
      : 'linear-gradient(180deg, #eef2f7 0%, rgba(245,247,250,0) 100%)',
}))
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
