<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import {
  SelectItem,
  SelectItemIndicator,
  type SelectItemProps,
  SelectItemText,
  useForwardProps,
} from "reka-ui";
import { cn } from "@/lib/utils";

const props = defineProps<SelectItemProps & { class?: HTMLAttributes["class"] }>();
const delegatedProps = computed(() => {
  const { class: _, ...delegated } = props;
  return delegated;
});
const forwardedProps = useForwardProps(delegatedProps);
</script>

<template>
  <SelectItem
    v-bind="forwardedProps"
    :class="
      cn(
        'relative flex w-full items-center justify-between gap-2 rounded-lg py-2 ps-3 pe-8 text-start text-sm text-[#d3dded] outline-none select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[highlighted]:bg-mint/12 data-[highlighted]:text-mint data-[state=checked]:font-medium data-[state=checked]:text-mint',
        props.class,
      )
    "
  >
    <SelectItemText>
      <slot />
    </SelectItemText>
    <span class="absolute end-2.5 flex size-4 items-center justify-center text-mint">
      <SelectItemIndicator>
        <Icon name="lucide:check" class="size-4" aria-hidden="true" />
      </SelectItemIndicator>
    </span>
  </SelectItem>
</template>
