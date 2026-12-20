<script setup lang="ts">
const canvas = useTemplateRef("stars");
let observer: ResizeObserver | undefined;

function paint() {
  const el = canvas.value;
  const ctx = el?.getContext("2d");
  if (!el || !ctx) return;
  const w = el.clientWidth;
  const h = el.clientHeight;
  const ratio = Math.min(window.devicePixelRatio, 2);
  el.width = w * ratio;
  el.height = h * ratio;
  ctx.scale(ratio, ratio);
  let seed = 3421;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < (w * h) / 810; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const size = 0.3 + rand() ** 5 * 0.95;
    ctx.fillStyle = rand() > 0.9 ? "#f6c995" : "#cbe0ff";
    ctx.globalAlpha = rand() * 0.68 + 0.16;
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fill();
    if (size > 1.18) {
      ctx.globalAlpha = 0.28;
      ctx.fillRect(x - 4, y - 0.3, 8, 0.6);
      ctx.fillRect(x - 0.3, y - 4, 0.6, 8);
    }
  }
}

onMounted(() => {
  observer = new ResizeObserver(paint);
  observer.observe(canvas.value!);
});
onBeforeUnmount(() => observer?.disconnect());
</script>

<template>
  <canvas
    ref="stars"
    class="stars-mask pointer-events-none absolute inset-[0_0_auto] -z-10 h-[min(78vw,1060px)] w-full opacity-80 ltr:-scale-x-100 max-[800px]:h-[1100px]"
    aria-hidden="true"
  />
</template>
