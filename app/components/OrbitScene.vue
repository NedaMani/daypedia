<script setup lang="ts">
import { calendars, type Observance, type Calendar } from '#shared/types/holiday'

const props = defineProps<{ events: Observance[] }>()
defineEmits<{ select: [event: Observance] }>()
const { t, lang, other, calName, sourceName, format } = useI18nState()
const paused = ref(false)
const loaded = ref(false)
const reduced = ref(false)
let motion: MediaQueryList
function updateMotion() { reduced.value = motion.matches }
onMounted(() => {
  motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  updateMotion()
  motion.addEventListener('change', updateMotion)
})
const labels = computed(() => ({
  jalali: t('نوروز', 'Nowruz'),
  hijri: t('عید فطر', 'Eid al-Fitr'),
  gregorian: t('روز جهانی اقیانوس‌ها', 'World Oceans Day'),
}))

const nodes = computed(() => calendars.flatMap((cal) => {
  const ring = rings[cal]
  const list = props.events.filter(event => event.calendar === cal)
  const featured = list.find(e => e.raw.id === ring.feature)
  const others = list.filter(e => e !== featured)
  return ring.angles.flatMap((angle, i) => {
    const event = i === 0 && featured ? featured : others[Math.floor(i * others.length / ring.angles.length)]
    return event ? [{ ...orbitPoint(cal, angle), event, cal, feature: i === 0 && !!featured, large: i % 3 === 0 }] : []
  })
}))
type NodePoint = typeof nodes.value[number]
const active = shallowRef<NodePoint>()
const layer = useTemplateRef('layer')
let timer: ReturnType<typeof setTimeout>
function focus(point?: NodePoint) {
  clearTimeout(timer)
  active.value = point
}
function hide() {
  clearTimeout(timer)
  timer = setTimeout(() => focus(), 320)
}
function feature(cal: Calendar) {
  focus(nodes.value.find(n => n.cal === cal))
}
function moveLayer(x: number, y: number, zoom: number) {
  if (layer.value) layer.value.style.transform = 'translate(' + (-x * zoom / 8) + '%, ' + (-y * zoom / 5.6) + '%) scale(' + zoom + ')'
}
onBeforeUnmount(() => {
  motion?.removeEventListener('change', updateMotion)
  clearTimeout(timer)
})
</script>

<template>
  <div class="observatory" @keydown.esc="focus()" @pointerleave="hide">
    <div class="stage" dir="ltr" @click.self="focus()">
      <img v-if="!loaded" class="still" src="/orbit.webp" alt="">
      <LazyObservatoryCanvas
        :target="active" :paused="paused || reduced" :reduced="reduced"
        @ready="loaded = true" @lost="loaded = false" @move="moveLayer"
      />
      <div ref="layer" class="layer">
        <button
          v-for="node in nodes" :key="node.event.raw.id" class="node"
          :class="[node.cal, { featured: node.feature, major: node.large, chosen: active === node }]"
          :aria-label="node.event.raw.title[lang]"
          :style="{ left: (50 + node.x / 8) + '%', top: (50 + node.y / 5.6) + '%' }"
          @pointerenter="focus(node)" @pointerleave="hide" @focus="focus(node)" @blur="hide"
          @click="focus(node); $emit('select', node.event)"
        >
          <i />
          <span v-if="node.feature" class="tag" :dir="t('rtl', 'ltr')">{{ labels[node.cal] }}</span>
        </button>
      </div>
      <Transition name="fade">
        <div
          v-if="active" class="preview" :dir="t('rtl', 'ltr')" :class="[active.cal, { west: active.x > 0 }]"
          @pointerenter="focus(active)" @pointerleave="hide"
        >
          <div class="section-head">
            <small class="agency">{{ active.event.sources.map(sourceName).join(' / ') }}</small>
            <button :aria-label="t('بستن', 'Close')" @click="focus()"><Icon name="lucide:x" /></button>
          </div>
          <button @click="$emit('select', active.event)">
            <strong>{{ active.event.raw.title[lang] }}</strong>
            <span dir="auto" :lang="other">{{ active.event.raw.title[other] }}</span>
            <time v-for="cal in calendars" :key="cal" :class="cal">
              <Icon :name="calendarIcons[cal]" />{{ format(active.event.date, cal) }}
            </time>
          </button>
        </div>
      </Transition>
    </div>
    <div class="legend">
      <button v-for="cal in calendars" :key="cal" :class="cal" @click="feature(cal)">
        <Icon :name="calendarIcons[cal]" />{{ calName(cal) }}
      </button>
      <button v-if="loaded && !reduced" class="round" :aria-label="paused ? t('ادامه چرخش', 'Resume rotation') : t('توقف چرخش', 'Pause rotation')" @click="paused = !paused">
        <Icon :name="paused ? 'lucide:play' : 'lucide:pause'" />
      </button>
    </div>
  </div>
</template>
