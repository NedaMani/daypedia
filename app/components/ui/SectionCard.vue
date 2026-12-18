<script setup lang="ts">
withDefaults(
  defineProps<{
    title: string
    subtitle?: string
    /** When set, the heading links to this in-page anchor target. */
    anchorId?: string
  }>(),
  { subtitle: undefined, anchorId: undefined },
)
</script>

<template>
  <section
    :id="anchorId"
    class="rounded-card border border-border bg-surface p-5 shadow-card sm:p-6"
    :aria-label="title"
  >
    <header class="mb-5 flex items-start justify-between gap-3">
      <div class="min-w-0">
        <h2 class="text-lg font-bold text-navy">
          {{ title }}
        </h2>
        <p v-if="subtitle" class="mt-0.5 text-sm text-muted">
          {{ subtitle }}
        </p>
      </div>
      <slot name="action" />
    </header>
    <slot />
  </section>
</template>
