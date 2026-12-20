<script setup lang="ts">
import * as THREE from "three";
import { calendars } from "#shared/types/holiday";

const props = defineProps<{
  paused: boolean;
  reduced: boolean;
  target?: { x: number; y: number };
}>();
const emit = defineEmits<{ ready: []; lost: []; move: [x: number, y: number, zoom: number] }>();
const canvas = useTemplateRef("sky");
let dispose: (() => void) | undefined;
let draw: (() => void) | undefined;
watch(
  () => [props.paused, props.target, props.reduced],
  () => draw?.(),
);

onMounted(() => {
  const element = canvas.value!;
  const context = element.getContext("webgl2", { alpha: true, antialias: true });
  if (!context) return;
  const renderer = new THREE.WebGLRenderer({
    canvas: element,
    context,
    alpha: true,
    antialias: true,
  });
  const camera = new THREE.OrthographicCamera(-400, 400, 280, -280, 1, 2000);
  camera.position.z = 800;
  const scene = new THREE.Scene();
  const resources: { dispose: () => void }[] = [];
  function keep<T extends { dispose: () => void }>(item: T) {
    resources.push(item);
    return item;
  }

  for (const cal of calendars) {
    const { color, angles } = rings[cal];
    const point = (angle: number, scale = 1) => {
      const p = orbitPoint(cal, angle, scale);
      return new THREE.Vector3(p.x, -p.y, p.z);
    };
    const path = Array.from({ length: 480 }, (_, i) => point(i * 0.75));
    const material = keep(new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.85 }));
    scene.add(new THREE.LineLoop(keep(new THREE.BufferGeometry().setFromPoints(path)), material));
    // One draw call per calendar. OrbitScene overlays matching focus and touch targets.
    const satellites = keep(
      new THREE.InstancedMesh(
        keep(new THREE.SphereGeometry(1, 12, 8)),
        keep(new THREE.MeshBasicMaterial({ color })),
        angles.length,
      ),
    );
    angles.forEach((angle, i) => {
      const size = i % 3 === 0 ? 5.2 : 3;
      satellites.setMatrixAt(
        i,
        new THREE.Matrix4().makeScale(size, size, size).setPosition(point(angle)),
      );
    });
    scene.add(satellites);
    // Fine graduation marks, including a longer stroke for each month.
    const ticks: THREE.Vector3[] = [];
    for (let i = 0; i < 180; i++) {
      const size = i % 15 === 0 ? 0.054 : i % 5 === 0 ? 0.027 : 0.013;
      ticks.push(point(i * 2, 1.015), point(i * 2, 1.015 + size));
    }
    scene.add(
      new THREE.LineSegments(
        keep(new THREE.BufferGeometry().setFromPoints(ticks)),
        keep(new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.48 })),
      ),
    );
    const dust = Array.from({ length: 1650 }, () =>
      point(Math.random() * 360, 1 + (Math.random() - 0.5) ** 3 * 1.18),
    );
    scene.add(
      new THREE.Points(
        keep(new THREE.BufferGeometry().setFromPoints(dust)),
        keep(
          new THREE.PointsMaterial({
            size: 1.1,
            sizeAttenuation: false,
            transparent: true,
            opacity: 0.36,
            color,
          }),
        ),
      ),
    );
    const dots = path.filter((_, i) => !(i % 3)).map((v) => v.clone().multiplyScalar(0.94));
    scene.add(
      new THREE.Points(
        keep(new THREE.BufferGeometry().setFromPoints(dots)),
        keep(
          new THREE.PointsMaterial({
            size: 1.35,
            sizeAttenuation: false,
            transparent: true,
            opacity: 0.5,
            color,
          }),
        ),
      ),
    );
  }

  let ready = false;
  let visible = true;
  let disposed = false;
  let frame = 0;
  let previous = 0;
  let earth: THREE.Mesh;
  function requestDraw() {
    if (ready && visible && !frame && !disposed) frame = requestAnimationFrame(render);
  }
  function render(time: number) {
    frame = 0;
    if (!visible || !ready || disposed) return;
    const elapsed = Math.min(64, time - previous);
    const rotate = !props.paused && !props.target;
    if (rotate && elapsed < 32) return requestDraw();
    previous = time;
    if (rotate) earth.rotation.y += elapsed * 0.000022;
    const x = (props.target?.x ?? 0) * 0.07;
    const y = (props.target?.y ?? 0) * 0.07;
    const zoom = props.target ? 1.045 : 1;
    const factor = props.reduced ? 1 : 1 - Math.exp(-elapsed / 125);
    const moving =
      Math.abs(x - camera.position.x) +
        Math.abs(y + camera.position.y) +
        Math.abs(zoom - camera.zoom) >
      0.001;
    if (moving) {
      camera.position.x += (x - camera.position.x) * factor;
      camera.position.y += (-y - camera.position.y) * factor;
      camera.zoom += (zoom - camera.zoom) * factor;
      camera.updateProjectionMatrix();
      emit("move", camera.position.x, -camera.position.y, camera.zoom);
    }
    renderer.render(scene, camera);
    if (rotate || moving) requestDraw();
  }
  draw = requestDraw;
  const resize = new ResizeObserver(() => {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(element.clientWidth, element.clientHeight, false);
    requestDraw();
  });
  resize.observe(element);
  const intersection = new IntersectionObserver(([entry]) => {
    visible = !!entry?.isIntersecting;
    requestDraw();
  });
  intersection.observe(element);

  function lost() {
    ready = false;
    emit("lost");
    emit("move", 0, 0, 1);
  }
  function start() {
    if (!earth || disposed) return;
    ready = true;
    emit("move", camera.position.x, -camera.position.y, camera.zoom);
    emit("ready");
    requestDraw();
  }
  element.addEventListener("webglcontextlost", lost);
  element.addEventListener("webglcontextrestored", start);
  const loader = new THREE.TextureLoader();
  void Promise.all(
    ["/daymap.jpg", "/nightmap.jpg", "/clouds.webp"].map(
      (url) =>
        new Promise<THREE.Texture>((resolve, reject) => {
          keep(loader.load(url, resolve, undefined, reject));
        }),
    ),
  )
    .then(([dayMap, nightMap, clouds]) => {
      if (disposed) return;
      earth = new THREE.Mesh(
        keep(new THREE.SphereGeometry(123, 96, 64)),
        keep(
          new THREE.ShaderMaterial({
            vertexShader: earthVertex,
            fragmentShader: earthFragment,
            uniforms: {
              dayMap: { value: dayMap },
              nightMap: { value: nightMap },
              clouds: { value: clouds },
            },
          }),
        ),
      );
      earth.rotation.set(0.49, -2.52, -0.15);
      scene.add(earth);
      start();
    })
    .catch(lost);

  dispose = () => {
    disposed = true;
    cancelAnimationFrame(frame);
    resize.disconnect();
    intersection.disconnect();
    element.removeEventListener("webglcontextlost", lost);
    element.removeEventListener("webglcontextrestored", start);
    resources.forEach((item) => item.dispose());
    renderer.dispose();
    renderer.forceContextLoss();
  };
});
onBeforeUnmount(() => dispose?.());
</script>

<template>
  <canvas ref="sky" class="pointer-events-none absolute inset-0 size-full" aria-hidden="true" />
</template>
