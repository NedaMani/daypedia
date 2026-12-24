<script setup lang="ts">
import { locales } from "#shared/paraglide/runtime.js";
import * as m from "#shared/paraglide/messages.js";
withDefaults(defineProps<{ explorer?: boolean }>(), { explorer: undefined });
defineEmits<{ view: [explorer: boolean] }>();
const { lang, options } = useLocale();
const languages = [...locales].reverse();
</script>

<template>
  <header class="border-b border-[#ffffff13] bg-[#070a12b5]">
    <div
      class="mx-auto grid h-[84px] w-[min(88%,1320px)] grid-cols-[1fr_auto_1fr] items-center max-[1120px]:w-[92%] max-[940px]:h-[74px] max-[800px]:h-auto max-[800px]:w-[91%] max-[800px]:grid-cols-2 max-[800px]:gap-3.5 max-[800px]:py-[15px]"
    >
      <button
        class="flex items-center gap-[9px] justify-self-start font-latin text-[26px] leading-none font-[690] tracking-[-1.1px] max-[800px]:gap-1.5 max-[800px]:text-[22px]"
        :aria-label="m.brand({}, options)"
        @click="$emit('view', false)"
      >
        <img
          src="/mark.svg"
          alt=""
          width="42"
          height="42"
          class="drop-shadow-[0_0_12px_#38eacf33] max-[800px]:w-[35px]"
        />
        Daypedia
      </button>
      <nav
        class="flex gap-[3px] rounded-[30px] border border-line bg-[#0e1420ab] p-1 text-[#abb6ca] max-[800px]:col-span-2 max-[800px]:row-start-2 max-[800px]:justify-self-center max-[800px]:p-[3px]"
        :aria-label="m.calendar_view({}, options)"
      >
        <button
          class="flex items-center justify-center gap-[0.6rem] rounded-[30px] px-[23px] py-[9px] text-[15px] font-[540] aria-pressed:bg-[#163333] aria-pressed:text-mint aria-pressed:shadow-[inset_0_0_0_1px_#56e9cb36] lang-en:text-sm max-[940px]:px-3.5 max-[940px]:py-2 max-[800px]:px-[21px] max-[800px]:py-[7px] max-[800px]:text-sm max-[380px]:px-3.5"
          :aria-pressed="explorer === false"
          @click="$emit('view', false)"
        >
          <Icon name="lucide:orbit" />{{ m.observatory({}, options) }}
        </button>
        <button
          class="flex items-center justify-center gap-[0.6rem] rounded-[30px] px-[23px] py-[9px] text-[15px] font-[540] aria-pressed:bg-[#163333] aria-pressed:text-mint aria-pressed:shadow-[inset_0_0_0_1px_#56e9cb36] lang-en:text-sm max-[940px]:px-3.5 max-[940px]:py-2 max-[800px]:px-[21px] max-[800px]:py-[7px] max-[800px]:text-sm max-[380px]:px-3.5"
          :aria-pressed="explorer"
          @click="$emit('view', true)"
        >
          <Icon name="lucide:layout-grid" />{{ m.explorer({}, options) }}
        </button>
      </nav>
      <div class="flex items-center gap-5 justify-self-end max-[800px]:gap-3">
        <a
          class="flex items-center gap-[0.6rem] border-e border-line pe-5 text-lg max-[800px]:pe-3"
          :href="repository"
          target="_blank"
          rel="noopener"
          aria-label="GitHub"
          title="GitHub"
        >
          <Icon name="lucide:github" />
        </a>
        <div
          class="flex gap-[3px] rounded-xl border border-line bg-[#0e1420ab] p-[3px] text-[#abb6ca]"
          dir="ltr"
          role="group"
          :aria-label="m.language({}, options)"
        >
          <button
            v-for="l in languages"
            :key="l"
            class="flex h-[30px] w-[38px] items-center justify-center rounded-[9px] text-sm font-semibold aria-pressed:bg-[#253044] aria-pressed:text-white lang-en:text-xs max-[800px]:h-[26px] max-[800px]:w-8"
            :aria-pressed="lang === l"
            :lang="l"
            @click="lang = l"
          >
            {{ m.language_short({}, { locale: l }) }}
          </button>
        </div>
      </div>
    </div>
  </header>
</template>
