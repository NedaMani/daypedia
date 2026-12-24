<script setup lang="ts">
import * as m from "#shared/paraglide/messages.js";
import { calendars, type Observance } from "#shared/types/holiday";
import { dateToHijri } from "#shared/utils/hijri";
const props = defineProps<{ event: Observance }>();
defineEmits<{ close: [] }>();
const { lang, other, dir, options } = useLocale();
const { calName, categoryName, format } = useHolidayFormat();
const dialog = useTemplateRef("dialog");
const dev = ref(false);
const status = ref("");
const json = computed(() => JSON.stringify(props.event.raw, null, 2));
const articlePath = computed(() => holidayArticlePath(props.event.raw.id, lang.value));
const estimated = computed(
  () => dateToHijri(props.event.date).estimated || dateToHijri(props.event.end).estimated,
);
async function copy() {
  try {
    await navigator.clipboard.writeText(json.value);
    status.value = "copied";
  } catch {
    status.value = "error";
  }
}
onMounted(() => dialog.value?.showModal());
onBeforeUnmount(() => dialog.value?.close());
</script>

<template>
  <dialog
    ref="dialog"
    aria-labelledby="event-title"
    class="m-auto max-h-[90dvh] w-[min(94%,520px)] rounded-[22px] border border-[#ffffff29] bg-dialog text-inherit shadow-[0_30px_90px_#03050ad9] backdrop:bg-[#02050ab3] backdrop:backdrop-blur-[7px] open:animate-dialog-open"
    :class="event.calendar"
    @close="$emit('close')"
    @click.self="dialog?.close()"
  >
    <UiScrollArea class="max-h-[90dvh]" :dir="dir">
      <div class="p-7 max-[750px]:p-5">
        <div class="flex items-center justify-between gap-[0.6rem]">
          <span class="flex min-w-0 flex-wrap items-center gap-[0.6rem] text-(--accent)"
            ><Icon :name="calendarIcons[event.calendar]" />{{
              event.raw.categories.map(categoryName).join(" / ")
            }}</span
          >
          <button
            class="flex min-h-9 w-9 items-center justify-center rounded-full border border-[#ffffff29] bg-[#111826bf] p-0 text-[13px] hover:-translate-y-0.5 hover:border-[#64e7d28c] hover:bg-[#182a35]"
            :aria-label="m.close({}, options)"
            @click="dialog?.close()"
          >
            <Icon name="lucide:x" />
          </button>
        </div>
        <h2
          id="event-title"
          class="mt-[18px] mb-1.5 flex items-start gap-[13px] text-2xl leading-snug font-[690] [&_.iconify]:mt-1 [&_.iconify]:shrink-0 [&_.iconify]:text-[1em] [&_.iconify]:text-mint"
        >
          <span class="min-w-0 break-words">{{ event.raw.title[lang] }}</span>
        </h2>
        <p
          class="self-start text-sm leading-[1.8] text-soft [text-align:match-parent]"
          :lang="other"
          dir="auto"
        >
          {{ event.raw.title[other] }}
        </p>
        <div
          class="mt-[13px] mb-5 flex gap-6 border-b border-line text-[#98a8c1] max-[750px]:gap-4"
        >
          <button
            class="flex items-center gap-[0.6rem] border-b-2 border-transparent py-3 text-[15px] aria-pressed:border-mint aria-pressed:text-mint max-[750px]:text-[13px]"
            :aria-pressed="!dev"
            @click="dev = false"
          >
            {{ m.overview({}, options) }}
          </button>
          <button
            class="flex items-center gap-[0.6rem] border-b-2 border-transparent py-3 text-[15px] aria-pressed:border-mint aria-pressed:text-mint max-[750px]:text-[13px]"
            :aria-pressed="dev"
            @click="dev = true"
          >
            <Icon name="lucide:code-xml" />{{ m.for_developers({}, options) }}
          </button>
        </div>
        <template v-if="!dev">
          <p v-if="event.description" class="leading-[1.8] text-[#bdc9db]">
            {{ event.description[lang] }}
          </p>
          <dl class="mt-4 mb-2.5">
            <div
              v-for="cal in calendars"
              :key="cal"
              class="flex items-center justify-between gap-3.5 border-b border-line py-4"
              :class="cal"
            >
              <dt
                class="flex items-center gap-[0.6rem] whitespace-nowrap max-[750px]:text-[13px] [&_.iconify]:text-(--accent)"
              >
                <Icon :name="calendarIcons[cal]" />{{ calName(cal) }}
              </dt>
              <dd class="text-end font-mono text-sm text-[#d3dded] max-[750px]:text-[13px]">
                {{ format(event.date, cal)
                }}<template v-if="event.date < event.end"> – {{ format(event.end, cal) }}</template>
              </dd>
            </div>
          </dl>
          <small v-if="estimated" class="text-soft">{{ m.lunar_estimate({}, options) }}</small>
          <NuxtLink
            v-if="articlePath"
            :to="articlePath"
            class="mt-5 flex min-h-12 w-fit items-center gap-3 rounded-xl border border-mint/40 bg-mint/10 px-5 font-semibold text-mint hover:bg-mint/20"
          >
            <Icon name="lucide:book-open" />
            {{ m.about_occasion({}, options) }}
          </NuxtLink>
        </template>
        <template v-else>
          <div class="mt-2.5 rounded-xl bg-snippet px-4 py-[13px] font-mono text-[13px]" dir="ltr">
            <div class="flex items-center justify-between gap-[0.6rem]">
              JSON
              <button class="flex items-center gap-[0.6rem] text-mint" @click="copy">
                <Icon :name="status === 'copied' ? 'lucide:check' : 'lucide:copy'" />
                {{ status === "copied" ? m.copied({}, options) : m.copy({}, options) }}
              </button>
            </div>
            <pre
              class="mt-2 max-h-[40dvh] overflow-auto font-mono text-[13px]/[1.6] break-words whitespace-pre-wrap text-[#c6d5e8]"
              >{{ json }}</pre>
          </div>
          <p v-if="status === 'error'" role="alert" class="leading-[1.8] text-[#bdc9db]">
            {{ m.copy_failed({}, options) }}
          </p>
        </template>
      </div>
    </UiScrollArea>
  </dialog>
</template>
