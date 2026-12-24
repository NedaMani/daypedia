<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { SelectIcon, SelectTrigger, type SelectTriggerProps, useForwardProps } from "reka-ui";
import { cn } from "@/lib/utils";

const props = defineProps<SelectTriggerProps & { class?: HTMLAttributes["class"] }>();
const delegatedProps = computed(() => {
  const { class: _, ...delegated } = props;
  return delegated;
});
const forwardedProps = useForwardProps(delegatedProps);
</script>

<template>
  <SelectTrigger
    v-bind="forwardedProps"
    :class="
      cn(
        'flex h-[52px] w-full min-w-0 items-center justify-between gap-2 rounded-[13px] border border-line bg-surface px-3.5 text-start text-[15px] text-[#ecf1f8] transition-colors outline-none hover:border-mint/50 focus-visible:border-mint disabled:cursor-not-allowed disabled:opacity-50 data-[state=open]:border-mint max-[750px]:h-11 max-[750px]:px-2.5 max-[750px]:text-[13px] [&>span]:min-w-0 [&>span]:truncate',
        props.class,
      )
    "
  >
    <slot />
    <SelectIcon as-child>
      <Icon
        name="lucide:chevron-down"
        class="size-4 shrink-0 text-[#9cacc1] transition-transform duration-200 [[data-state=open]_&]:rotate-180"
        aria-hidden="true"
      />
    </SelectIcon>
  </SelectTrigger>
</template>
