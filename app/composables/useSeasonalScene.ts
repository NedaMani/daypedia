import type { Ref } from 'vue'
import type { SeasonalSceneHandle } from '../components/seasonal-header/seasonalScene.ts'

/**
 * Shared lifecycle for the seasonal Three.js scene: lazy client-only init,
 * resize/visibility observers, reduced-motion handling, season crossfades
 * and full disposal. Used by the navbar background (`SeasonalHeader`) and
 * the seasonal clock card (`LiveClock`) so both stay in sync via `useSeason`.
 *
 * The (lazy) Three.js chunk is imported inside `onMounted`, so SSR never
 * touches `window`/`document`/WebGL and server/first-client markup agree —
 * no hydration mismatch. If WebGL cannot start, `webglFailed` is set and the
 * host element simply keeps its CSS backdrop.
 */
export function useSeasonalScene(
  mountRef: Ref<HTMLElement | null>,
  options: { scaleFactor?: number } = {},
): {
  season: ReturnType<typeof useSeason>['season']
  webglFailed: Ref<boolean>
} {
  const { season } = useSeason()

  const scene = shallowRef<SeasonalSceneHandle | null>(null)
  const webglFailed = shallowRef(false)

  let resizeObserver: ResizeObserver | undefined = undefined
  let intersectionObserver: IntersectionObserver | undefined = undefined
  let mediaQuery: MediaQueryList | undefined = undefined
  let disposed = false
  let pendingSeason: ReturnType<typeof useSeason>['season']['value'] = null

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
    const { createSeasonalScene: create } =
      await import('../components/seasonal-header/seasonalScene.ts')
    if (disposed) return
    const handle = create(mount, {
      reducedMotion: prefersReducedMotion(),
      scaleFactor: options.scaleFactor,
    })
    if (!handle) {
      webglFailed.value = true
      return
    }
    scene.value = handle
    applyResize()
    if (pendingSeason ?? season.value) {
      handle.setSeason((pendingSeason ?? season.value) as NonNullable<typeof pendingSeason>)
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

  // Season changes (including the automatic Jalali month rollover from
  // useNow, and the dev-only ?season= preview) crossfade inside the scene.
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

  return { season, webglFailed }
}
