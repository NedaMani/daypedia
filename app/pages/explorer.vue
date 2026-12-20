<script setup lang="ts">
const { today, events, selected, surprise, loading, error, reload } = useHolidays();
const router = useRouter();

function changeView(explorerMode: boolean): void {
  if (!explorerMode) void router.push("/");
}
</script>

<template>
  <div class="site-glow relative isolate overflow-clip exploring">
    <StarField />
    <LayoutAppHeader :explorer="true" @view="changeView" />
    <main class="mx-auto w-[min(88%,1320px)] max-[1120px]:w-[92%] max-[800px]:w-[91%]">
      <HolidayExplorer
        :events="events"
        :today="today"
        active
        :loading="loading"
        :error="error"
        @surprise="surprise"
        @retry="reload"
        @select="selected = $event"
      />
    </main>
    <LayoutAppFooter />
    <HolidayDrawer v-if="selected" :event="selected" @close="selected = undefined" />
  </div>
</template>
