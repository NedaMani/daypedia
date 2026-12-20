<script setup lang="ts">
const { t } = useI18nState();
</script>

<template>
  <footer class="border-t border-line text-soft">
    <div
      class="mx-auto flex w-[min(88%,1320px)] items-center justify-between gap-6 py-8 max-[1120px]:w-[92%] max-[800px]:w-[91%] max-[800px]:flex-col max-[800px]:text-center max-[800px]:text-sm"
    >
      <div>
        <p>
          {{
            t(
              "مناسبت‌های سازمان ملل تا دسامبر ۲۰۲۶ به‌روز شده‌اند.",
              "UN observances updated through December 2026.",
            )
          }}
        </p>
        <small dir="ltr" class="mt-[5px] inline-block font-latin text-xs">
          Earth textures by
          <a
            class="mt-[5px] inline-block font-latin text-xs"
            href="https://www.solarsystemscope.com/textures/"
            >Solar System Scope</a
          >
          ·
          <a
            class="mt-[5px] inline-block font-latin text-xs"
            href="https://creativecommons.org/licenses/by/4.0/"
            >CC BY 4.0</a
          >
        </small>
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
