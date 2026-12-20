<script setup lang="ts">
const { fa, t } = useI18nState()
const { today, events, selected, surprise, loading, error, reload } = useHolidays()
const explorer = ref(false)

function changeView(value: boolean) {
  explorer.value = value
  window.scrollTo({ top: 0 })
}
</script>

<template>
  <div class="site-glow relative isolate overflow-clip">
    <StarField />
    <LayoutAppHeader :explorer="explorer" @view="changeView" />
    <main class="mx-auto w-[min(88%,1320px)] max-[1120px]:w-[92%] max-[800px]:w-[91%]">
      <Transition name="sky">
        <section
          v-if="!explorer"
          class="relative grid min-h-[555px] grid-cols-[40%_60%] items-center pt-3 pb-7 max-[1120px]:min-h-[510px] max-[940px]:min-h-[450px] max-[940px]:grid-cols-[42%_58%] max-[800px]:flex max-[800px]:min-h-0 max-[800px]:flex-col max-[800px]:pt-0 max-[800px]:pb-8"
        >
          <div class="relative z-[1] pt-[34px] pb-[46px] max-[800px]:pt-9 max-[800px]:pb-1.5 max-[800px]:text-center">
            <div
              class="mb-5 flex items-center gap-[0.6rem] text-base font-[540] text-mint after:h-px after:w-[54px] after:bg-[linear-gradient(90deg,transparent,#56ecd291)] after:content-[''] lang-en:text-xs lang-en:font-[620] lang-en:uppercase lang-en:tracking-[0.16em] lang-en:after:-scale-x-100 max-[800px]:mb-3 max-[800px]:justify-center max-[800px]:text-sm max-[800px]:after:hidden"
            >
              <Icon name="lucide:sparkles" />
              {{ t('اطلس مناسبت‌های جهان', 'Atlas of observances') }}
            </div>
            <h1
              class="text-[clamp(68px,6.7vw,105px)] leading-[1.22] font-[850] tracking-[-0.025em] lang-en:whitespace-nowrap lang-en:text-[min(4.28vw,65px)] lang-en:leading-[1.12] lang-en:font-[690] lang-en:tracking-[-0.055em] max-[940px]:text-[58px] max-[800px]:text-[clamp(40px,9.6vw,64px)] max-[380px]:text-[10vw] lang-en:max-[800px]:text-[clamp(38px,10.6vw,56px)] lang-en:max-[380px]:text-[10.6vw]"
            >
              {{ t('سه تقویم،', 'Three calendars.') }}
              <br class="max-[800px]:hidden lang-en:max-[800px]:inline">
              <span
                class="bg-[linear-gradient(105deg,#72dfef,#47e5bf_52%,#adffe7)] bg-clip-text pe-[0.06em] text-mint [-webkit-text-fill-color:transparent] max-[800px]:ms-[0.13em]"
              >{{ t('یک آسمان', 'One sky.') }}</span>
            </h1>
            <p
              class="mt-[18px] mb-[30px] max-w-[22em] text-[clamp(17px,1.38vw,21px)] leading-[1.95] text-[#b1bed2] lang-en:max-w-[23em] lang-en:text-[clamp(16px,1.3vw,20px)] lang-en:leading-[1.7] max-[940px]:mt-4 max-[940px]:mb-6 max-[940px]:text-base max-[800px]:mx-auto max-[800px]:mt-3.5 max-[800px]:mb-[22px] max-[800px]:max-w-[28em] max-[800px]:leading-[1.8] max-[380px]:text-[15px] lang-en:max-[800px]:max-w-[28em]"
            >
              {{ t('مناسبت‌ها و تعطیلات تقویم‌های شمسی، قمری و میلادی را در یک آسمان تعاملی کشف کنید.', 'Discover holidays and observances across the Solar Hijri, Lunar Hijri and Gregorian calendars.') }}
            </p>
            <div class="flex gap-3.5 max-[1120px]:gap-2.5 max-[800px]:justify-center">
              <button
                class="flex min-h-[52px] items-center justify-center gap-3 rounded-[14px] border border-transparent bg-mint px-[23px] font-[740] text-[#041d1b] shadow-[0_6px_32px_#30eabe1c] hover:-translate-y-0.5 hover:bg-[#83f8de] hover:text-[#06121a] hover:shadow-[0_8px_36px_#40ebcb3d] lang-en:text-sm max-[1120px]:gap-2 max-[1120px]:px-4 max-[940px]:min-h-[46px] max-[940px]:rounded-xl max-[940px]:px-3 max-[940px]:text-sm max-[380px]:px-[9px] max-[380px]:text-[13px] lang-en:max-[940px]:text-[13px]"
                @click="changeView(true)"
              >
                {{ t('کاوش مناسبت‌ها', 'Explore days') }}
                <Icon :name="fa ? 'lucide:arrow-left' : 'lucide:arrow-right'" />
              </button>
              <button
                class="flex min-h-[52px] items-center justify-center gap-3 rounded-[14px] border border-[#ffffff29] bg-[#111826bf] px-[23px] font-[560] hover:-translate-y-0.5 hover:border-[#64e7d28c] hover:bg-[#182a35] lang-en:text-sm max-[1120px]:gap-2 max-[1120px]:px-4 max-[940px]:min-h-[46px] max-[940px]:rounded-xl max-[940px]:px-3 max-[940px]:text-sm max-[380px]:px-[9px] max-[380px]:text-[13px] lang-en:max-[940px]:text-[13px]"
                :disabled="!events.length"
                @click="surprise"
              >
                <Icon name="lucide:shuffle" />
                {{ t('غافلگیرم کن', 'Surprise me') }}
              </button>
            </div>
          </div>
          <ClientOnly>
            <OrbitScene v-if="events.length" :events="events" @select="selected = $event" />
            <template #fallback>
              <div class="relative -ms-[3%] w-[108%] max-[800px]:-mx-[4%] max-[800px]:mt-2 max-[800px]:w-[min(108%,620px)] max-[800px]:shrink-0 max-[800px]:self-center" />
            </template>
          </ClientOnly>
        </section>
      </Transition>
      <DaySpotlight
        :class="{ 'mt-10': explorer }"
        :today="today"
        :events="events"
        :loading="loading"
        :error="error"
        @select="selected = $event"
      />
      <HolidayExplorer
        :events="events"
        :today="today"
        :active="explorer"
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
