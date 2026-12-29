"use client";

import { useEffect, useRef } from "react";
import { Application, Container, FillGradient, Graphics, isWebGLSupported } from "pixi.js";
import "pixi.js/app";
import "pixi.js/graphics";
import {
  pillColors,
  pillOpacity,
  wideLayoutMinWidth,
  type Pill,
  type PillLayout,
} from "./pills-layout";

type PillsCanvasProps = {
  layout: PillLayout;
  onReady: () => void;
  onFail: () => void;
};

type Point = { x: number; y: number };

type PillSprite = {
  pill: Pill;
  view: Container;
  highlight: Graphics;
  phase: number;
  /** Current offset caused by the pointer, eased towards its target. */
  push: Point;
};

const maxFps = 60;
const floatDistance = 6;
const parallaxDistance = 10;
const repelRadius = 170;
const repelDistance = 22;

// One gradient per color, shared by every mount. PixiJS keeps references to them internally,
// so destroying them on unmount triggers warnings; their GPU copies go away with the renderer.
const gradients = new Map<Pill["color"], FillGradient>();

function getGradient(color: Pill["color"]) {
  let gradient = gradients.get(color);
  if (!gradient) {
    const { light, base, shade } = pillColors[color];
    gradient = new FillGradient({
      type: "linear",
      start: { x: 0, y: 0 },
      end: { x: 0, y: 1 },
      textureSpace: "local",
      colorStops: [
        { offset: 0, color: light },
        { offset: 0.45, color: base },
        { offset: 1, color: shade },
      ],
    });
    gradients.set(color, gradient);
  }
  return gradient;
}

function createSprite(pill: Pill, index: number): PillSprite {
  const { length, thickness } = pill;
  const view = new Container();

  const body = new Graphics()
    .roundRect(-length / 2, -thickness / 2, length, thickness, thickness / 2)
    .fill(getGradient(pill.color))
    .stroke({ width: 2, color: 0x000000, alignment: 1 });
  const highlight = new Graphics()
    .roundRect(-length * 0.34, -thickness * 0.34, length * 0.68, thickness * 0.16, thickness * 0.08)
    .fill({ color: 0xffffff, alpha: 0.8 });

  view.addChild(body, highlight);
  view.alpha = pillOpacity(pill.depth);

  return { pill, view, highlight, phase: index * 1.7, push: { x: 0, y: 0 } };
}

/** Starts the scene and returns its cleanup function. */
async function startScene(
  host: HTMLDivElement,
  layout: PillLayout,
  isCancelled: () => boolean,
  onContextLost: () => void,
) {
  if (!isWebGLSupported()) throw new Error("WebGL is not available");

  const app = new Application();
  await app.init({
    preference: "webgl",
    width: Math.max(host.clientWidth, 1),
    height: Math.max(host.clientHeight, 1),
    backgroundAlpha: 0,
    antialias: true,
    autoDensity: true,
    resolution: Math.min(window.devicePixelRatio || 1, host.clientWidth < wideLayoutMinWidth ? 1.5 : 2),
    autoStart: false,
    sharedTicker: false,
    // Skips the event and accessibility systems, which a decorative canvas does not need.
    skipExtensionImports: true,
  });

  const canvas = app.canvas;

  function destroyApp() {
    canvas.removeEventListener("webglcontextlost", onContextLost);
    app.destroy({ removeView: true }, { children: true });
  }

  if (isCancelled()) {
    destroyApp();
    return () => {};
  }

  canvas.addEventListener("webglcontextlost", onContextLost);
  app.ticker.maxFPS = maxFps;

  let sprites: PillSprite[] = [];
  let activePills: Pill[] | null = null;
  let pointer: Point | null = null;
  let elapsed = 0;
  let isOnScreen = true;

  function buildSprites() {
    const pills = app.screen.width < wideLayoutMinWidth ? layout.compact : layout.wide;
    if (pills === activePills) return;

    activePills = pills;
    app.stage.removeChildren().forEach((child) => child.destroy({ children: true }));
    sprites = pills
      .map(createSprite)
      .sort((a, b) => a.pill.depth - b.pill.depth);
    if (sprites.length > 0) app.stage.addChild(...sprites.map(({ view }) => view));
  }

  function update(deltaMs: number) {
    const { width, height } = app.screen;
    const easing = 1 - Math.exp(-deltaMs / 180);
    elapsed += deltaMs / 1000;

    for (const { pill, view, highlight, phase, push } of sprites) {
      const homeX = (pill.x / 100) * width;
      const homeY = (pill.y / 100) * height;
      const target: Point = { x: 0, y: 0 };

      if (pointer) {
        // Closer layers shift more, which reads as depth.
        target.x = (0.5 - pointer.x / width) * parallaxDistance * pill.depth;
        target.y = (0.5 - pointer.y / height) * parallaxDistance * pill.depth;

        const dx = homeX - pointer.x;
        const dy = homeY - pointer.y;
        const distance = Math.hypot(dx, dy) || 1;
        if (distance < repelRadius) {
          const strength = (1 - distance / repelRadius) * repelDistance * (0.4 + pill.depth * 0.6);
          target.x += (dx / distance) * strength;
          target.y += (dy / distance) * strength;
        }
      }

      push.x += (target.x - push.x) * easing;
      push.y += (target.y - push.y) * easing;

      // The float starts at zero so the first frame lines up with the CSS pills.
      const sway = Math.sin(elapsed * 0.7 + phase) - Math.sin(phase);
      const float = (0.4 + pill.depth * 0.6) * floatDistance;
      const tilt = push.x / repelDistance;

      view.position.set(homeX + push.x + sway * float * 0.4, homeY + push.y + sway * float);
      view.rotation = (pill.angle * Math.PI) / 180 + sway * 0.03 + tilt * 0.12;
      view.scale.set(1 - Math.abs(tilt) * 0.05, 1 + (push.y / repelDistance) * 0.05);
      highlight.position.set(-tilt * pill.length * 0.05, (push.y / repelDistance) * pill.thickness * 0.08);
    }
  }

  function syncPlayback() {
    if (isOnScreen && !document.hidden) app.start();
    else app.stop();
  }

  function handlePointerMove(event: PointerEvent) {
    if (!isOnScreen) return;
    const bounds = host.getBoundingClientRect();
    pointer = { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
  }

  function handlePointerEnd(event: PointerEvent) {
    // A mouse keeps hovering after a click; a finger does not.
    if (event.pointerType !== "mouse") pointer = null;
  }

  function handlePointerLeave() {
    pointer = null;
  }

  const resizeObserver = new ResizeObserver(() => {
    if (host.clientWidth === 0 || host.clientHeight === 0) return;
    app.renderer.resize(host.clientWidth, host.clientHeight);
    buildSprites();
    update(0);
    app.render();
  });
  const visibilityObserver = new IntersectionObserver(([entry]) => {
    isOnScreen = entry.isIntersecting;
    syncPlayback();
  });

  buildSprites();
  update(0);
  app.render();
  app.ticker.add((ticker) => update(ticker.deltaMS));
  host.appendChild(canvas);

  resizeObserver.observe(host);
  visibilityObserver.observe(host);
  document.addEventListener("visibilitychange", syncPlayback);
  document.documentElement.addEventListener("pointerleave", handlePointerLeave);
  window.addEventListener("pointermove", handlePointerMove, { passive: true });
  window.addEventListener("pointerdown", handlePointerMove, { passive: true });
  window.addEventListener("pointerup", handlePointerEnd, { passive: true });
  window.addEventListener("pointercancel", handlePointerEnd, { passive: true });

  return () => {
    resizeObserver.disconnect();
    visibilityObserver.disconnect();
    document.removeEventListener("visibilitychange", syncPlayback);
    document.documentElement.removeEventListener("pointerleave", handlePointerLeave);
    window.removeEventListener("pointermove", handlePointerMove);
    window.removeEventListener("pointerdown", handlePointerMove);
    window.removeEventListener("pointerup", handlePointerEnd);
    window.removeEventListener("pointercancel", handlePointerEnd);
    destroyApp();
  };
}

export default function PillsCanvas({ layout, onReady, onFail }: PillsCanvasProps) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let cancelled = false;
    let stopScene: (() => void) | null = null;

    startScene(host, layout, () => cancelled, onFail).then(
      (stop) => {
        if (cancelled) {
          stop();
          return;
        }
        stopScene = stop;
        onReady();
      },
      () => {
        if (!cancelled) onFail();
      },
    );

    return () => {
      cancelled = true;
      stopScene?.();
    };
  }, [layout, onReady, onFail]);

  return (
    <div
      ref={hostRef}
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      aria-hidden="true"
    />
  );
}
