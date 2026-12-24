<script setup lang="ts">
import { ConfigProvider } from "reka-ui";

const { dir } = useLocale();
</script>

<template>
  <ConfigProvider :dir="dir" :scroll-body="false">
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </ConfigProvider>
  <UiSiteCursor />
</template>
