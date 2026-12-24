<script setup lang="ts">
import * as m from "#shared/paraglide/messages.js";
import { calendars, type Observance, type Calendar } from "#shared/types/holiday";

const props = defineProps<{ events: Observance[] }>();
defineEmits<{ select: [event: Observance] }>();
const { lang, other, dir, options } = useLocale();
const { calName, categoryName, format } = useHolidayFormat();
const paused = ref(false);
const loaded = ref(false);
const reduced = ref(false);
let motion: MediaQueryList;
function updateMotion() {
  reduced.value = motion.matches;
}
onMounted(() => {
  motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  updateMotion();
  motion.addEventListener("change", updateMotion);
});
const eventsByCalendar = computed(() =>
  calendars.map((cal) => ({
    cal,
    list: props.events.filter((event) => event.calendar === cal),
  })),
);
const featuredIds = new Map(
  eventsByCalendar.value.map(({ cal, list }) => [cal, pickOrbitFeature(cal, list)]),
);

const nodes = computed(() =>
  eventsByCalendar.value.flatMap(({ cal, list }) => {
    if (!list.length) return [];
    const ring = rings[cal];
    const featured = list.find((e) => e.raw.id === featuredIds.get(cal)) ?? list[0]!;
    const others = list.filter((e) => e !== featured);
    const angles = ring.angles.slice(0, list.length);
    return angles.map((angle, i) => {
      const event = i === 0 ? featured : others[Math.floor((i * others.length) / angles.length)]!;
      return {
        ...orbitPoint(cal, angle),
        event,
        cal,
        feature: i === 0,
        large: i % 3 === 0,
      };
    });
  }),
);
type NodePoint = (typeof nodes.value)[number];
const active = shallowRef<NodePoint>();
const layer = useTemplateRef("layer");
let timer: ReturnType<typeof setTimeout>;
function focus(point?: NodePoint) {
  clearTimeout(timer);
  active.value = point;
}
function hide() {
  clearTimeout(timer);
  timer = setTimeout(() => focus(), 320);
}
function feature(cal: Calendar) {
  focus(nodes.value.find((n) => n.cal === cal));
}
function moveLayer(x: number, y: number, zoom: number) {
  if (layer.value)
    layer.value.style.transform =
      "translate(" + (-x * zoom) / 8 + "%, " + (-y * zoom) / 5.6 + "%) scale(" + zoom + ")";
}
onBeforeUnmount(() => {
  motion?.removeEventListener("change", updateMotion);
  clearTimeout(timer);
});
</script>

<template>
  <div
    class="relative -ms-[3%] w-[108%] max-[800px]:-mx-[4%] max-[800px]:mt-2 max-[800px]:w-[min(108%,620px)] max-[800px]:shrink-0 max-[800px]:self-center"
    @keydown.esc="focus()"
    @pointerleave="hide"
  >
    <div
      class="stage-glow relative aspect-[10/7] w-full [container-type:inline-size]"
      dir="ltr"
      @click.self="focus()"
    >
      <img
        v-if="!loaded"
        class="pointer-events-none absolute inset-0 size-full"
        src="/orbit.webp"
        alt=""
      />
      <LazyObservatoryCanvas
        :target="active"
        :paused="paused || reduced"
        :reduced="reduced"
        @ready="loaded = true"
        @lost="loaded = false"
        @move="moveLayer"
      />
      <div ref="layer" class="pointer-events-none absolute inset-0 z-[1] size-full">
        <button
          v-for="node in nodes"
          :key="node.event.raw.id"
          class="orbit-node pointer-events-auto absolute flex aspect-square w-[clamp(22px,4.6cqw,40px)] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-(--accent) hover:z-[5] hover:text-(--accent)"
          :class="[
            node.cal,
            { featured: node.feature, major: node.large, 'chosen z-[5]': active === node },
          ]"
          :aria-label="node.event.raw.title[lang]"
          :style="{ left: 50 + node.x / 8 + '%', top: 50 + node.y / 5.6 + '%' }"
          @pointerenter="focus(node)"
          @pointerleave="hide"
          @focus="focus(node)"
          @blur="hide"
          @click="
            focus(node);
            $emit('select', node.event);
          "
        >
          <i />
          <span
            v-if="node.feature"
            class="orbit-tag absolute w-max rounded-[10px] bg-[#0c1525ed] px-[13px] py-[5px] text-[clamp(12px,1.9cqw,16px)] font-medium text-[#eff5ff] max-[1030px]:px-2 max-[1030px]:py-1 max-[500px]:rounded-[7px] max-[500px]:px-[7px] max-[500px]:py-[3px] max-[500px]:text-[10px]"
            :dir="dir"
          >
            <span class="line-clamp-2 wrap-anywhere">{{ node.event.raw.title[lang] }}</span>
          </span>
        </button>
      </div>
      <Transition name="fade">
        <div
          v-if="active"
          class="absolute top-1/2 z-[4] w-[min(280px,75%)] -translate-y-1/2 rounded-[18px] border border-[#ffffff36] bg-[#0e1728e8] px-5 py-[17px] shadow-[0_18px_50px_#01061388] backdrop-blur-[20px]"
          :dir="dir"
          :class="[active.cal, active.x > 0 ? 'left-[4%] right-auto' : 'right-[4%]']"
          @pointerenter="focus(active)"
          @pointerleave="hide"
        >
          <div class="flex items-center justify-between gap-[0.6rem]">
            <small class="flex min-w-0 flex-wrap items-center gap-[0.6rem] text-(--accent)">{{
              active.event.raw.categories.map(categoryName).join(" / ")
            }}</small>
            <button
              class="flex items-center gap-[0.6rem]"
              :aria-label="m.close({}, options)"
              @click="focus()"
            >
              <Icon name="lucide:x" />
            </button>
          </div>
          <button class="grid w-full gap-[5px] text-start" @click="$emit('select', active.event)">
            <strong class="mt-1.5">{{ active.event.raw.title[lang] }}</strong>
            <span
              class="mb-2 self-start text-sm text-soft [text-align:match-parent]"
              dir="auto"
              :lang="other"
              >{{ active.event.raw.title[other] }}</span
            >
            <time
              v-for="cal in calendars"
              :key="cal"
              class="flex items-center gap-[0.6rem] text-[13px] [&_.iconify]:text-(--accent)"
              :class="cal"
            >
              <Icon :name="calendarIcons[cal]" />{{ format(active.event.date, cal) }}
            </time>
          </button>
        </div>
      </Transition>
    </div>
    <div
      class="relative -mt-[30px] flex items-center justify-center gap-[clamp(20px,2.4vw,40px)] text-[15px] text-[#c6d0e0] max-[1030px]:-mt-[10px] max-[1030px]:gap-4 max-[1030px]:text-[13px] max-[800px]:mt-1.5 max-[500px]:gap-[13px] max-[500px]:text-xs lang-en:max-[500px]:gap-[9px] lang-en:max-[500px]:text-[11px] max-[365px]:gap-[7px] max-[365px]:text-[10px] lang-en:max-[365px]:gap-[7px] lang-en:max-[365px]:text-[10px]"
    >
      <button
        v-for="cal in calendars"
        :key="cal"
        class="flex items-center gap-[9px] py-1.5 hover:text-(--accent) max-[1030px]:gap-[5px] [&_.iconify]:text-[20px] [&_.iconify]:text-(--accent) max-[500px]:[&_.iconify]:text-base"
        :class="cal"
        @click="feature(cal)"
      >
        <Icon :name="calendarIcons[cal]" />{{ calName(cal) }}
      </button>
      <button
        v-if="loaded && !reduced"
        class="flex min-h-[31px] w-[31px] items-center justify-center rounded-full border border-[#ffffff29] bg-[#0e1621a3] p-0 text-[#a4b4c9] hover:-translate-y-0.5 hover:border-[#64e7d28c] hover:bg-[#182a35] max-[500px]:min-h-[26px] max-[500px]:w-[26px] [&_.iconify]:text-sm [&_.iconify]:text-current"
        :aria-label="paused ? m.resume_rotation({}, options) : m.pause_rotation({}, options)"
        @click="paused = !paused"
      >
        <Icon :name="paused ? 'lucide:play' : 'lucide:pause'" />
      </button>
    </div>
  </div>
</template>
