<script setup lang="ts">
const { t } = useI18nState()
</script>

<template>
  <footer>
    <div class="wrap">
      <div>
        <p>{{ t('مناسبت‌های سازمان ملل تا دسامبر ۲۰۲۶ به‌روز شده‌اند.', 'UN observances updated through December 2026.') }}</p>
        <small dir="ltr">
          Earth textures by <a href="https://www.solarsystemscope.com/textures/">Solar System Scope</a>
          · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>
        </small>
      </div>
      <div dir="ltr" class="repo">
        <a :href="repository" target="_blank" rel="noopener"><Icon name="lucide:github" /> persian-holidays</a>
        <a :href="repository + '/tree/main/data'" target="_blank" rel="noopener"><Icon name="lucide:folder" /> /data</a>
      </div>
    </div>
  </footer>
</template>
