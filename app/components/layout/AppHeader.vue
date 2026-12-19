<script setup lang="ts">
defineProps<{ explorer: boolean }>()
defineEmits<{ view: [explorer: boolean] }>()
const { t, lang } = useI18nState()
</script>

<template>
  <header>
    <div class="wrap topbar">
      <button class="brand" aria-label="Daypedia" @click="$emit('view', false)">
        <img src="/mark.svg" alt="" width="42" height="42">
        Daypedia
      </button>
      <nav class="modes" :aria-label="t('نمای تقویم', 'Calendar view')">
        <button :aria-pressed="!explorer" @click="$emit('view', false)">
          <Icon name="lucide:orbit" />{{ t('رصدخانه', 'Observatory') }}
        </button>
        <button :aria-pressed="explorer" @click="$emit('view', true)">
          <Icon name="lucide:layout-grid" />{{ t('کاوشگر', 'Explorer') }}
        </button>
      </nav>
      <div class="utilities">
        <a :href="repository" target="_blank" rel="noopener" aria-label="GitHub" title="GitHub">
          <Icon name="lucide:github" />
        </a>
        <div class="languages" dir="ltr">
          <button v-for="l in (['en', 'fa'] as const)" :key="l" :aria-pressed="lang === l" :lang="l" @click="lang = l">
            {{ l === 'fa' ? 'فا' : 'EN' }}
          </button>
        </div>
      </div>
    </div>
  </header>
</template>
