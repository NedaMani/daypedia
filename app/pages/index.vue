<script setup lang="ts">
const { fa, t } = useI18nState()
const { today, events, selected, surprise } = useHolidays()
const explorer = ref(false)

function changeView(value: boolean) {
  explorer.value = value
  window.scrollTo({ top: 0 })
}
</script>

<template>
  <div class="site" :class="{ exploring: explorer }">
    <StarField />
    <LayoutAppHeader :explorer="explorer" @view="changeView" />
    <main class="wrap">
      <Transition name="sky">
        <section v-if="!explorer" class="hero">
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
              <button class="btn primary" @click="changeView(true)">
                {{ t('کاوش مناسبت‌ها', 'Explore days') }}
                <Icon :name="fa ? 'lucide:arrow-left' : 'lucide:arrow-right'" />
              </button>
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
      </Transition>
      <DaySpotlight :today="today" :events="events" @select="selected = $event" />
      <HolidayExplorer :events="events" :today="today" :active="explorer" @surprise="surprise" @select="selected = $event" />
    </main>
    <LayoutAppFooter />
    <HolidayDrawer v-if="selected" :event="selected" @close="selected = undefined" />
  </div>
</template>
