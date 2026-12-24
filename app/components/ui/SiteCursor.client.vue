<script setup lang="ts">
const MEDIA_QUERY =
  "(hover: hover) and (pointer: fine) and (not (any-pointer: coarse)) and (prefers-reduced-motion: no-preference) and (forced-colors: none)";

const POINTER_SELECTOR = [
  "a[href], button, summary, select, label[for]",
  'input[type="button"], input[type="submit"], input[type="reset"]',
  'input[type="checkbox"], input[type="radio"]',
  '[role="button"], [role="link"], [role="tab"], [role="menuitem"]',
  '[role="option"], [role="switch"], [role="checkbox"], [role="radio"]',
  '[data-cursor="pointer"], .cursor-pointer',
].join(",");

type CursorMode = "default" | "pointer";

const cursor = useTemplateRef("cursor");
const dot = useTemplateRef("dot");
const ring = useTemplateRef("ring");
const router = useRouter();

function modeFor(target: Element): CursorMode {
  if (target.closest(':disabled, [aria-disabled="true"]')) return "default";
  for (let element: Element | null = target; element; element = element.parentElement) {
    const inlineCursor =
      element instanceof HTMLElement || element instanceof SVGElement ? element.style.cursor : "";
    if (inlineCursor === "pointer") return "pointer";
    if (element.matches(POINTER_SELECTOR)) return "pointer";
  }
  return "default";
}

function attachCursor(overlay: HTMLElement, point: HTMLElement, trail: HTMLElement) {
  const root = document.documentElement;
  const media = matchMedia(MEDIA_QUERY);
  const listeners = new AbortController();
  const options = { signal: listeners.signal, passive: true, capture: true };

  let frame = 0;
  let refreshFrame = 0;
  let lastTime = 0;
  let x = 0;
  let y = 0;
  let trailX = 0;
  let trailY = 0;
  let inViewport = false;
  let pointerType = "mouse";
  let currentMode: CursorMode | "" = "";

  function canUseCustomCursor() {
    return media.matches && pointerType === "mouse";
  }

  function syncRootState() {
    if (canUseCustomCursor()) {
      if (root.dataset.siteCursor !== "active") root.dataset.siteCursor = "active";
    } else if (root.dataset.siteCursor !== undefined) {
      delete root.dataset.siteCursor;
    }
  }

  function draw(time: number) {
    frame = 0;
    const elapsed = lastTime ? Math.min(64, Math.max(0, time - lastTime)) : 1000 / 60;
    lastTime = time;
    const follow = 1 - Math.exp(-elapsed / 84);
    trailX += (x - trailX) * follow;
    trailY += (y - trailY) * follow;
    if (Math.hypot(x - trailX, y - trailY) < 0.25) {
      trailX = x;
      trailY = y;
      lastTime = 0;
    } else {
      frame = requestAnimationFrame(draw);
    }
    trail.style.translate = `${trailX}px ${trailY}px`;
  }

  function hideOverlay() {
    cancelAnimationFrame(frame);
    frame = 0;
    lastTime = 0;
    overlay.classList.remove("pressed");
    if (overlay.matches(":popover-open")) overlay.hidePopover();
  }

  function leaveViewport() {
    inViewport = false;
    currentMode = "";
    cancelAnimationFrame(refreshFrame);
    refreshFrame = 0;
    hideOverlay();
    syncRootState();
  }

  function applyTarget(element: Element) {
    if (!canUseCustomCursor() || !inViewport) {
      hideOverlay();
      syncRootState();
      return;
    }
    // Embedded browsing contexts own their own cursor rendering and input events.
    if (element instanceof HTMLIFrameElement) {
      hideOverlay();
      return;
    }
    syncRootState();
    const mode = modeFor(element);
    if (mode !== currentMode) {
      currentMode = mode;
      overlay.dataset.mode = mode;
    }
    point.style.translate = `${x}px ${y}px`;
    if (!overlay.matches(":popover-open")) {
      trailX = x;
      trailY = y;
      trail.style.translate = point.style.translate;
      overlay.showPopover();
    }
    if (!frame) {
      lastTime = 0;
      frame = requestAnimationFrame(draw);
    }
  }

  function refreshAtPoint() {
    refreshFrame = 0;
    if (!canUseCustomCursor() || !inViewport) return;
    const hit = document.elementFromPoint(x, y);
    if (hit) applyTarget(hit);
    else hideOverlay();
  }

  function scheduleRefresh() {
    if (!inViewport || refreshFrame || !canUseCustomCursor()) return;
    refreshFrame = requestAnimationFrame(refreshAtPoint);
  }

  function move(event: PointerEvent) {
    pointerType = event.pointerType;
    if (!canUseCustomCursor()) {
      leaveViewport();
      return;
    }
    inViewport = true;
    x = event.clientX;
    y = event.clientY;
    if (event.target instanceof Element) applyTarget(event.target);
    else scheduleRefresh();
  }

  function press(event: PointerEvent) {
    pointerType = event.pointerType;
    if (!canUseCustomCursor()) {
      leaveViewport();
      return;
    }
    if (event.button !== 0) return;
    inViewport = true;
    x = event.clientX;
    y = event.clientY;
    if (event.target instanceof Element) applyTarget(event.target);
    overlay.classList.add("pressed");
  }

  function release() {
    overlay.classList.remove("pressed");
    if (inViewport) scheduleRefresh();
  }

  // Keep the cursor above newly opened top-layer elements (<dialog> / popover), even with a stationary mouse.
  function onToggle(event: Event) {
    if (!inViewport || !canUseCustomCursor()) return;
    const target = event.target;
    if (target === overlay || !(target instanceof HTMLElement)) return;
    if (!(target instanceof HTMLDialogElement) && !target.hasAttribute("popover")) return;
    if (target.matches(":modal, :popover-open") && overlay.matches(":popover-open"))
      overlay.hidePopover();
    const hit = document.elementFromPoint(x, y);
    if (hit) applyTarget(hit);
    else hideOverlay();
  }

  function onWindowBlur(event: FocusEvent) {
    // Only hide when the browser window itself loses focus, never on element-to-element focus moves.
    if (event.target === window) leaveViewport();
  }

  function onVisibilityChange() {
    if (document.hidden) leaveViewport();
  }

  function onMediaChange() {
    if (!media.matches) leaveViewport();
    else syncRootState();
  }

  const stateChanges = new MutationObserver(() => {
    if (inViewport) scheduleRefresh();
  });
  stateChanges.observe(root, {
    subtree: true,
    attributes: true,
    attributeFilter: ["disabled", "aria-disabled"],
  });

  const stopAfterRoute = router.afterEach(() => {
    if (!inViewport) return;
    void nextTick(scheduleRefresh);
  });

  document.addEventListener("pointermove", move, options);
  document.addEventListener("pointerover", move, options);
  document.addEventListener("pointerdown", press, options);
  document.addEventListener("pointerup", release, options);
  document.addEventListener("pointercancel", leaveViewport, options);
  root.addEventListener("pointerleave", leaveViewport, { signal: listeners.signal, passive: true });
  document.addEventListener("toggle", onToggle, options);
  document.addEventListener("scroll", scheduleRefresh, options);
  document.addEventListener("visibilitychange", onVisibilityChange, options);
  window.addEventListener("blur", onWindowBlur, { signal: listeners.signal, passive: true });
  media.addEventListener("change", onMediaChange, options);

  syncRootState();

  return () => {
    listeners.abort();
    stateChanges.disconnect();
    stopAfterRoute();
    cancelAnimationFrame(refreshFrame);
    hideOverlay();
    if (root.dataset.siteCursor !== undefined) delete root.dataset.siteCursor;
  };
}

watch(
  [cursor, dot, ring],
  ([overlay, point, trail], _, onCleanup) => {
    if (overlay?.showPopover && point && trail) onCleanup(attachCursor(overlay, point, trail));
  },
  { flush: "post" },
);
</script>

<template>
  <div ref="cursor" class="site-cursor" popover="manual" aria-hidden="true">
    <span ref="ring" class="ring" />
    <span ref="dot" class="dot" />
  </div>
</template>

<style>
@media (hover: hover) and (pointer: fine) and (not (any-pointer: coarse)) and (prefers-reduced-motion: no-preference) and (forced-colors: none) {
  html[data-site-cursor="active"],
  html[data-site-cursor="active"] *,
  html[data-site-cursor="active"] *::before,
  html[data-site-cursor="active"] *::after,
  html[data-site-cursor="active"] *::backdrop,
  html[data-site-cursor="active"] *::placeholder,
  html[data-site-cursor="active"] *::file-selector-button {
    cursor: none !important;
  }

  /* Keep WebKit/Chromium internal control buttons separate so unknown pseudo-elements don't invalidate the base rule in other engines. */
  html[data-site-cursor="active"] input::-webkit-search-cancel-button {
    cursor: none !important;
  }

  html[data-site-cursor="active"] input::-webkit-search-decoration {
    cursor: none !important;
  }

  html[data-site-cursor="active"] input::-webkit-inner-spin-button,
  html[data-site-cursor="active"] input::-webkit-outer-spin-button {
    cursor: none !important;
  }
}
</style>

<style scoped>
.site-cursor {
  position: fixed;
  inset: 0 auto auto 0;
  width: 0;
  height: 0;
  margin: 0;
  padding: 0;
  border: 0;
  overflow: visible;
  background: transparent;
  pointer-events: none;
  mix-blend-mode: difference;
}

.site-cursor::backdrop {
  display: none;
  pointer-events: none;
}

.dot,
.ring {
  position: absolute;
  top: 0;
  left: 0;
  border-radius: 50%;
  transform: translate(-50%, -50%);
  will-change: translate;
}

.dot {
  width: 4px;
  height: 4px;
  background: white;
  transition:
    opacity 200ms ease,
    scale 130ms ease-out;
}

.ring {
  width: 28px;
  height: 28px;
  border: 1px solid white;
  background-color: transparent;
  transition:
    width 350ms cubic-bezier(0.22, 1, 0.36, 1),
    height 350ms cubic-bezier(0.22, 1, 0.36, 1),
    background-color 350ms cubic-bezier(0.22, 1, 0.36, 1),
    scale 130ms ease-out;
}

[data-mode="pointer"] .ring {
  width: 42px;
  height: 42px;
  background-color: white;
}

[data-mode="pointer"] .dot {
  opacity: 0;
}

.pressed .ring {
  scale: 0.9;
}

.pressed .dot {
  scale: 1.25;
}
</style>
