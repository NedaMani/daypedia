<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { ScrollAreaScrollbar, ScrollAreaThumb, type ScrollAreaScrollbarProps } from "reka-ui";
import { cn } from "@/lib/utils";

const props = defineProps<ScrollAreaScrollbarProps & { class?: HTMLAttributes["class"] }>();
</script>

<template>
  <ScrollAreaScrollbar
    v-bind="props"
    :class="
      cn(
        'flex touch-none p-px transition-colors select-none',
        props.orientation === 'vertical' && 'h-full w-2.5 border-s border-s-transparent',
        props.orientation === 'horizontal' && 'h-2.5 flex-col border-t border-t-transparent',
        props.class,
      )
    "
  >
    <ScrollAreaThumb class="relative flex-1 rounded-full bg-white/20" />
  </ScrollAreaScrollbar>
</template>
