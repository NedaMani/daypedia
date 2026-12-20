<script setup lang="ts">
import { calendars, type Observance } from "#shared/types/holiday";
import { dateToHijri } from "#shared/utils/hijri";
const props = defineProps<{ event: Observance }>();
defineEmits<{ close: [] }>();
const { lang, other, t, calName, sourceName, format } = useI18nState();
const dialog = useTemplateRef("dialog");
const dev = ref(false);
const status = ref("");
const snippets = computed(() => [
  { label: "YAML", text: props.event.yaml },
  { label: "JSON", text: JSON.stringify(props.event.raw, null, 2) },
  { label: "GitHub", text: repository },
]);
const articlePath = computed(() => holidayArticlePath(props.event.raw.id, lang.value));
const estimated = computed(
  () => dateToHijri(props.event.date).estimated || dateToHijri(props.event.end).estimated,
);
async function copy(label: string, value: string) {
  try {
    await navigator.clipboard.writeText(value);
    status.value = label;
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
    <div class="p-7 max-[750px]:p-5">
      <div class="flex items-center justify-between gap-[0.6rem]">
        <span class="flex items-center gap-[0.6rem] text-(--accent)"
          ><Icon :name="calendarIcons[event.calendar]" />{{
            event.sources.map(sourceName).join(" / ")
          }}</span
        >
        <button
          class="flex min-h-9 w-9 items-center justify-center rounded-full border border-[#ffffff29] bg-[#111826bf] p-0 text-[13px] hover:-translate-y-0.5 hover:border-[#64e7d28c] hover:bg-[#182a35]"
          :aria-label="t('بستن', 'Close')"
          @click="dialog?.close()"
        >
          <Icon name="lucide:x" />
        </button>
      </div>
      <h2
        id="event-title"
        class="mt-[18px] mb-1.5 flex items-center gap-[13px] text-2xl font-[690] [&_.iconify]:text-[1em] [&_.iconify]:text-mint"
      >
        {{ event.raw.title[lang] }}
      </h2>
      <p
        class="self-start text-sm leading-[1.8] text-soft [text-align:match-parent]"
        :lang="other"
        dir="auto"
      >
        {{ event.raw.title[other] }}
      </p>
      <div class="mt-[13px] mb-5 flex gap-6 border-b border-line text-[#98a8c1] max-[750px]:gap-4">
        <button
          class="flex items-center gap-[0.6rem] border-b-2 border-transparent py-3 text-[15px] aria-pressed:border-mint aria-pressed:text-mint max-[750px]:text-[13px]"
          :aria-pressed="!dev"
          @click="dev = false"
        >
          {{ t("نمای کلی", "Overview") }}
        </button>
        <button
          class="flex items-center gap-[0.6rem] border-b-2 border-transparent py-3 text-[15px] aria-pressed:border-mint aria-pressed:text-mint max-[750px]:text-[13px]"
          :aria-pressed="dev"
          @click="dev = true"
        >
          <Icon name="lucide:code-xml" />{{ t("برای توسعه‌دهندگان", "For developers") }}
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
        <small v-if="estimated" class="text-soft">{{
          t(
            "تاریخ قمری با علامت ≈ تخمینی است و ممکن است با رؤیت هلال در ایران تغییر کند.",
            "Lunar dates marked ≈ are estimates pending moon sighting in Iran.",
          )
        }}</small>
        <NuxtLink
          v-if="articlePath"
          :to="articlePath"
          class="mt-5 flex min-h-12 w-fit items-center gap-3 rounded-xl border border-mint/40 bg-mint/10 px-5 font-semibold text-mint hover:bg-mint/20"
        >
          <Icon name="lucide:book-open" />
          {{ t("درباره‌ی مناسبت", "About this occasion") }}
        </NuxtLink>
        <a
          class="mt-[22px] flex min-h-[52px] w-fit items-center justify-center gap-3 rounded-[14px] border border-[#ffffff29] bg-[#111826bf] px-[23px] font-[560] hover:-translate-y-0.5 hover:border-[#64e7d28c] hover:bg-[#182a35] lang-en:text-sm max-[940px]:min-h-[46px] max-[940px]:rounded-xl max-[940px]:px-3 max-[940px]:text-sm"
          :href="event.url"
          target="_blank"
          rel="noopener"
        >
          {{
            event.sources.includes("cultural")
              ? t("منبع داده", "View data source")
              : t("منبع رسمی", "Official source")
          }}
          <Icon name="lucide:external-link" />
        </a>
      </template>
      <template v-else>
        <div
          v-for="item in snippets"
          :key="item.label"
          class="mt-2.5 rounded-xl bg-snippet px-4 py-[13px] font-mono text-[13px]"
          dir="ltr"
        >
          <div class="flex items-center justify-between gap-[0.6rem]">
            {{ item.label }}
            <button
              class="flex items-center gap-[0.6rem] text-mint"
              @click="copy(item.label, item.text)"
            >
              <Icon :name="status === item.label ? 'lucide:check' : 'lucide:copy'" />
              {{ status === item.label ? t("کپی شد", "Copied") : t("کپی", "Copy") }}
            </button>
          </div>
          <pre
            class="mt-2 max-h-[175px] overflow-auto font-mono text-[13px]/[1.6] break-words whitespace-pre-wrap text-[#c6d5e8]"
            >{{ item.text }}</pre>
        </div>
        <p v-if="status === 'error'" role="alert" class="leading-[1.8] text-[#bdc9db]">
          {{
            t(
              "کپی خودکار ممکن نیست. متن را انتخاب کنید.",
              "Clipboard unavailable. Select the text to copy it manually.",
            )
          }}
        </p>
      </template>
    </div>
  </dialog>
</template>
