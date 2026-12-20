<script setup lang="ts">
import type { Observance } from "#shared/types/holiday";

// Props/emits kept for the existing index.vue wiring; the section now
// intentionally renders only the «فقط مناسبت امروز» text.
defineProps<{
  today: Date | null;
  events: Observance[];
  loading?: boolean;
  error?: Error | null;
}>();
defineEmits<{ select: [event: Observance] }>();
const { t } = useI18nState();
</script>

<template>
  <section class="today-occasion" :aria-label="t('فقط مناسبت امروز', 'Today’s occasion')">
    <p class="today-occasion-label">
      {{ t("فقط مناسبت امروز", "Today’s occasion") }}
    </p>
  </section>
</template>

<style scoped>
.today-occasion {
  margin-top: 22px;
}

.today-occasion-label {
  font-size: 16px;
  line-height: 1.8;
  font-weight: 700;
  color: var(--mint);
}
</style>
