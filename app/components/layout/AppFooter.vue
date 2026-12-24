<script setup lang="ts">
import * as m from "#shared/paraglide/messages.js";
const { options } = useLocale();
</script>

<template>
  <footer class="border-t border-line text-soft">
    <div
      class="mx-auto flex w-[min(88%,1320px)] items-center justify-between gap-6 py-8 max-[1120px]:w-[92%] max-[800px]:w-[91%] max-[800px]:flex-col max-[800px]:text-center max-[800px]:text-sm"
    >
      <div>
        <p class="text-[15px] text-[#d3dae7]">
          {{ m.footer_tagline({}, options) }}
        </p>
      </div>
      <div
        dir="ltr"
        class="flex items-center justify-between gap-6 font-mono text-sm text-[#d3dae7]"
      >
        <a class="flex items-center gap-[0.6rem]" :href="repository" target="_blank" rel="noopener"
          ><Icon name="lucide:github" /> persian-holidays</a
        >
        <a
          class="flex items-center gap-[0.6rem]"
          :href="repository + '/tree/main/data'"
          target="_blank"
          rel="noopener"
          ><Icon name="lucide:folder" /> /data</a
        >
      </div>
    </div>
  </footer>
</template>
