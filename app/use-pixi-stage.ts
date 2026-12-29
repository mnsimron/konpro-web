import { useEffect, useRef, type RefObject } from "react";
import { Application } from "pixi.js";
import "pixi.js/app";
import "pixi.js/graphics";

// Imports PixiJS: use only from components that are loaded with `ssr: false`.

export type Point = { x: number; y: number };

export type StageInput = {
  /** Pointer position in canvas pixels, or null when there is none. */
  pointer: Point | null;
  /** Smoothed page scroll speed in pixels per second. */
  scrollVelocity: number;
};

export type StageController = {
  layout: (width: number, height: number) => void;
  update: (deltaSeconds: number, input: StageInput) => void;
  /** A click or tap inside the canvas area. */
  tap: (point: Point) => void;
};

type StageOptions<T extends StageController> = {
  setup: (app: Application, host: HTMLElement) => T;
  /** Drop the pointer when it leaves the canvas area instead of following it across the page. */
  pointerInsideOnly?: boolean;
  onReady: () => void;
  onFail: () => void;
};

const maxFps = 60;
const maxResolution = { narrow: 1.5, wide: 2 };
const narrowWidth = 1024;

async function startStage<T extends StageController>(
  host: HTMLElement,
  { setup, pointerInsideOnly = false, onFail }: StageOptions<T>,
  isCancelled: () => boolean,
) {
  const app = new Application();
  await app.init({
    preference: "webgl",
    width: Math.max(host.clientWidth, 1),
    height: Math.max(host.clientHeight, 1),
    backgroundAlpha: 0,
    antialias: true,
    autoDensity: true,
    resolution: Math.min(
      window.devicePixelRatio || 1,
      window.innerWidth < narrowWidth ? maxResolution.narrow : maxResolution.wide,
    ),
    autoStart: false,
    sharedTicker: false,
    // Skips the event and accessibility systems, which a decorative canvas does not need.
    skipExtensionImports: true,
  });

  const canvas = app.canvas;

  function destroyApp() {
    canvas.removeEventListener("webglcontextlost", onFail);
    app.destroy({ removeView: true }, { children: true });
  }

  if (isCancelled()) {
    destroyApp();
    return null;
  }

  const controller = setup(app, host);
  const input: StageInput = { pointer: null, scrollVelocity: 0 };
  let lastScrollY = window.scrollY;
  let isOnScreen = false;

  function toLocal(event: MouseEvent): { point: Point; isInside: boolean } {
    const bounds = host.getBoundingClientRect();
    const point = { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
    const isInside = point.x >= 0 && point.y >= 0 && point.x <= bounds.width && point.y <= bounds.height;
    return { point, isInside };
  }

  function tick() {
    const deltaSeconds = Math.min(app.ticker.deltaMS / 1000, 1 / 20);
    const scrollY = window.scrollY;
    const velocity = (scrollY - lastScrollY) / Math.max(deltaSeconds, 1 / 240);
    lastScrollY = scrollY;
    input.scrollVelocity += (velocity - input.scrollVelocity) * (1 - Math.exp(-deltaSeconds * 10));
    controller.update(deltaSeconds, input);
  }

  function syncPlayback() {
    if (isOnScreen && !document.hidden) {
      lastScrollY = window.scrollY;
      app.start();
    } else {
      app.stop();
    }
  }

  function handlePointerMove(event: PointerEvent) {
    if (!isOnScreen) return;
    const { point, isInside } = toLocal(event);
    input.pointer = pointerInsideOnly && !isInside ? null : point;
  }

  function handlePointerEnd(event: PointerEvent) {
    // A mouse keeps hovering after a click; a finger does not.
    if (event.pointerType !== "mouse") input.pointer = null;
  }

  function handlePointerLeave() {
    input.pointer = null;
  }

  // `click` rather than `pointerdown`, so that starting a scroll does not count as a tap.
  function handleClick(event: MouseEvent) {
    // Keyboard activation reports detail 0 and has no position.
    if (!isOnScreen || event.detail === 0) return;
    const { point, isInside } = toLocal(event);
    if (isInside) controller.tap(point);
  }

  const resizeObserver = new ResizeObserver(() => {
    if (host.clientWidth === 0 || host.clientHeight === 0) return;
    app.renderer.resize(host.clientWidth, host.clientHeight);
    controller.layout(host.clientWidth, host.clientHeight);
    controller.update(0, input);
    app.render();
  });
  // Nothing renders while the canvas is off-screen or the tab is hidden.
  const visibilityObserver = new IntersectionObserver((entries) => {
    isOnScreen = entries[entries.length - 1].isIntersecting;
    if (!isOnScreen) input.pointer = null;
    syncPlayback();
  });

  controller.layout(app.screen.width, app.screen.height);
  controller.update(0, input);
  app.render();
  app.ticker.maxFPS = maxFps;
  app.ticker.add(tick);
  host.appendChild(canvas);

  const passive = { passive: true };
  canvas.addEventListener("webglcontextlost", onFail);
  resizeObserver.observe(host);
  visibilityObserver.observe(host);
  document.addEventListener("visibilitychange", syncPlayback);
  document.documentElement.addEventListener("pointerleave", handlePointerLeave);
  window.addEventListener("pointermove", handlePointerMove, passive);
  window.addEventListener("pointerdown", handlePointerMove, passive);
  window.addEventListener("pointerup", handlePointerEnd, passive);
  window.addEventListener("pointercancel", handlePointerEnd, passive);
  window.addEventListener("click", handleClick, passive);

  function stop() {
    resizeObserver.disconnect();
    visibilityObserver.disconnect();
    document.removeEventListener("visibilitychange", syncPlayback);
    document.documentElement.removeEventListener("pointerleave", handlePointerLeave);
    window.removeEventListener("pointermove", handlePointerMove);
    window.removeEventListener("pointerdown", handlePointerMove);
    window.removeEventListener("pointerup", handlePointerEnd);
    window.removeEventListener("pointercancel", handlePointerEnd);
    window.removeEventListener("click", handleClick);
    destroyApp();
  }

  return { controller, stop };
}

/**
 * Runs a PixiJS scene inside `hostRef` and tears it down on unmount.
 * `setup`, `onReady` and `onFail` must be stable, because changing them restarts the scene.
 */
export function usePixiStage<T extends StageController>(
  hostRef: RefObject<HTMLElement | null>,
  { setup, pointerInsideOnly, onReady, onFail }: StageOptions<T>,
) {
  const controllerRef = useRef<T | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let cancelled = false;
    let stop: (() => void) | null = null;

    startStage(host, { setup, pointerInsideOnly, onReady, onFail }, () => cancelled).then(
      (stage) => {
        if (!stage) return;
        if (cancelled) {
          stage.stop();
          return;
        }
        stop = stage.stop;
        controllerRef.current = stage.controller;
        onReady();
      },
      () => {
        if (!cancelled) onFail();
      },
    );

    return () => {
      cancelled = true;
      controllerRef.current = null;
      stop?.();
    };
  }, [hostRef, setup, pointerInsideOnly, onReady, onFail]);

  return controllerRef;
}
