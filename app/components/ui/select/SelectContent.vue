<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import {
  SelectContent,
  type SelectContentEmits,
  type SelectContentProps,
  SelectPortal,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectViewport,
  useForwardPropsEmits,
} from "reka-ui";
import { cn } from "@/lib/utils";

defineOptions({ inheritAttrs: false });

const props = withDefaults(
  defineProps<SelectContentProps & { class?: HTMLAttributes["class"] }>(),
  {
    position: "popper",
    sideOffset: 6,
  },
);
const emits = defineEmits<SelectContentEmits>();
const delegatedProps = computed(() => {
  const { class: _, ...delegated } = props;
  return delegated;
});
const forwarded = useForwardPropsEmits(delegatedProps, emits);
</script>

<template>
  <SelectPortal>
    <SelectContent
      v-bind="{ ...forwarded, ...$attrs }"
      :class="
        cn(
          'relative z-50 max-h-[min(320px,var(--reka-select-content-available-height))] min-w-[var(--reka-select-trigger-width)] overflow-hidden rounded-[13px] border border-line bg-surface-elevated text-[#ecf1f8] shadow-[0_18px_50px_#010613b3]',
          position === 'popper' && 'w-[var(--reka-select-trigger-width)]',
          props.class,
        )
      "
    >
      <SelectScrollUpButton class="flex items-center justify-center py-1 text-soft hover:text-ink">
        <Icon name="lucide:chevron-up" class="size-4" aria-hidden="true" />
      </SelectScrollUpButton>
      <SelectViewport class="p-1.5">
        <slot />
      </SelectViewport>
      <SelectScrollDownButton
        class="flex items-center justify-center py-1 text-soft hover:text-ink"
      >
        <Icon name="lucide:chevron-down" class="size-4" aria-hidden="true" />
      </SelectScrollDownButton>
    </SelectContent>
  </SelectPortal>
</template>
