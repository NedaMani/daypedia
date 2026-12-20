<script setup lang="ts">
const { today, events, selected, surprise } = useHolidays()
const router = useRouter()

function changeView(explorerMode: boolean): void {
  if (!explorerMode) void router.push('/')
}
</script>

<template>
  <div class="site exploring">
    <LayoutAppHeader :explorer="true" @view="changeView" />
    <main class="wrap">
      <HolidayExplorer
        :events="events"
        :today="today"
        active
        @surprise="surprise"
        @select="selected = $event"
      />
    </main>
    <LayoutAppFooter />
    <HolidayDrawer v-if="selected" :event="selected" @close="selected = undefined" />
  </div>
</template>
