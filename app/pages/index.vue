<script setup lang="ts">
const { fa, t } = useI18nState()
const { today, events, selected, surprise } = useHolidays()

function changeView(explorerMode: boolean) {
  if (explorerMode) void navigateTo('/explorer')
}
</script>

<template>
  <div class="site">
    <StarField />
    <LayoutAppHeader :explorer="false" @view="changeView" />
    <main class="wrap">
        <section class="hero">
          <div class="intro">
            <div class="kicker">
              <Icon name="lucide:sparkles" />
              {{ t('اطلس مناسبت‌های جهان', 'Atlas of observances') }}
            </div>
            <h1>
              {{ t('سه تقویم،', 'Three calendars.') }}
              <br><span>{{ t('یک آسمان', 'One sky.') }}</span>
            </h1>
            <p>{{ t('مناسبت‌ها و تعطیلات تقویم‌های شمسی، قمری و میلادی را در یک آسمان تعاملی کشف کنید.', 'Discover holidays and observances across the Solar Hijri, Lunar Hijri and Gregorian calendars.') }}</p>
            <div class="actions">
              <NuxtLink class="btn primary" to="/explorer">
                {{ t('کاوش مناسبت‌ها', 'Explore days') }}
                <Icon :name="fa ? 'lucide:arrow-left' : 'lucide:arrow-right'" />
              </NuxtLink>
              <button class="btn" :disabled="!events.length" @click="surprise">
                <Icon name="lucide:shuffle" />
                {{ t('غافلگیرم کن', 'Surprise me') }}
              </button>
            </div>
          </div>
          <ClientOnly>
            <OrbitScene v-if="events.length" :events="events" @select="selected = $event" />
            <template #fallback><div class="observatory" /></template>
          </ClientOnly>
        </section>
      <DaySpotlight :today="today" :events="events" @select="selected = $event" />
    </main>
    <LayoutAppFooter />
    <HolidayDrawer v-if="selected" :event="selected" @close="selected = undefined" />
  </div>
</template>
