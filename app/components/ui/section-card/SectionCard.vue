<script setup lang="ts">
import { cn } from '@/lib/utils'

const props = withDefaults(
  defineProps<{
    title: string
    subtitle?: string
    /** When set, the heading links to this in-page anchor target. */
    anchorId?: string
    class?: string
  }>(),
  { subtitle: undefined, anchorId: undefined, class: undefined },
)
</script>

<template>
  <section
    :id="anchorId"
    :class="cn('rounded-card border border-border bg-surface p-5 shadow-card sm:p-6', props.class)"
    :aria-label="title"
  >
    <header class="mb-5 flex items-start justify-between gap-3">
      <div class="min-w-0">
        <h2 class="text-lg font-bold text-navy">
          {{ title }}
        </h2>
        <p v-if="subtitle" class="mt-0.5 text-sm text-muted-foreground">
          {{ subtitle }}
        </p>
      </div>
      <slot name="action" />
    </header>
    <slot />
  </section>
</template>
