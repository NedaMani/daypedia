import type { Ref } from 'vue'

/**
 * A reactive "now" that ticks every second on the client only.
 *
 * Starts as `null` (SSR-safe: server and first client render agree, so there
 * is no hydration mismatch) and is filled in `onMounted`.
 */
export function useNow(intervalMs = 1000): Ref<Date | null> {
  const now = ref<Date | null>(null)
  let timer: ReturnType<typeof setInterval> | undefined = undefined

  onMounted(() => {
    now.value = new Date()
    timer = setInterval(() => {
      now.value = new Date()
    }, intervalMs)
  })

  onBeforeUnmount(() => {
    if (timer) clearInterval(timer)
  })

  return now
}
