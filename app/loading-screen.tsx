"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { prefersReducedMotion } from "./smooth-scroll";

// Top mouth of the chimney in konpro-loading-animated.svg (viewBox 400x320): the
// path spans x 86-156 at y 30 with a 9.5 stroke. Update these if the art changes.
const chimney = { left: `${(121 / 400) * 100}%`, top: `${((30 - 9.5 / 2) / 320) * 100}%` };

// Milliseconds.
const puffInterval = 130;
const paceDuration = 1300;
const maxDuration = 2200;
const holdDuration = 180;
const fadeDuration = 280;
const reducedDuration = 300;
// Without motion the readout changes less often, and the screen leaves sooner.
const reducedInterval = 150;
const reducedHold = 60;

/** Figures shown while the page is not ready yet stop here. */
const waitingCap = 92;

/**
 * Full-screen intro. It is in the server HTML above the page, which stays rendered
 * underneath. `.loading-screen` in globals.css removes it if JavaScript never runs.
 */
export default function LoadingScreen() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [puffs, setPuffs] = useState<{ percent: number; sway: 1 | -1 }[]>([]);
  const [phase, setPhase] = useState<"loading" | "leaving" | "done">("loading");

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reduced = prefersReducedMotion();
    const page = document.documentElement;
    const startTime = performance.now();
    const timers: number[] = [];
    let value = 0;
    let frame = 0;
    let lastPuffTime = 0;
    let sway: 1 | -1 = -1;
    let isLoaded = document.readyState === "complete";
    let areFontsReady = !document.fonts;

    const handleLoad = () => {
      isLoaded = true;
    };
    window.addEventListener("load", handleLoad);
    document.fonts?.ready.then(() => {
      areFontsReady = true;
    });

    function finish() {
      timers.push(
        window.setTimeout(() => {
          delete page.dataset.loading;
          setPhase("leaving");
          timers.push(window.setTimeout(() => setPhase("done"), reduced ? 0 : fadeDuration));
        }, reduced ? reducedHold : holdDuration),
      );
    }

    // The next puff waits until the previous one is on screen and has risen for a
    // while. Timing from a clock lets them pile up when the main thread is busy.
    function hasCleared() {
      if (value === 0) return true;
      const last = root?.querySelector(".loading-puff:last-of-type");
      if (last?.textContent !== `${value}%`) return false;
      const animation = last.getAnimations()[0];
      if (animation) return Number(animation.currentTime) >= puffInterval;
      return performance.now() - lastPuffTime >= reducedInterval;
    }

    function tick() {
      if (!hasCleared()) {
        frame = requestAnimationFrame(tick);
        return;
      }
      const elapsed = performance.now() - startTime;
      const isReady = isLoaded && areFontsReady;
      const isOverdue = elapsed >= (reduced ? reducedDuration : maxDuration);
      const pace = Math.min(elapsed / (reduced ? reducedDuration : paceDuration), 1);
      // Ease out: quick at first, then settling.
      const paced = Math.round((1 - (1 - pace) ** 2) * 100);
      const reached = isOverdue ? 100 : Math.min(paced, isReady ? 100 : waitingCap);
      // Always starts at 1%, however late the first frame is.
      const next = value === 0 ? 1 : reached;
      if (next <= value) {
        frame = requestAnimationFrame(tick);
        return;
      }

      value = next;
      lastPuffTime = performance.now();
      sway = sway === 1 ? -1 : 1;
      const puff = { percent: next, sway };
      // Without motion there is a single readout that changes in place.
      setPuffs((current) => (reduced ? [puff] : [...current.slice(-5), puff]));
      if (next === 100) finish();
      else frame = requestAnimationFrame(tick);
    }

    // The CSS failsafe already uncovered the page because this code arrived very late.
    const isAlreadyHidden = getComputedStyle(root).visibility === "hidden";
    if (isAlreadyHidden) {
      timers.push(window.setTimeout(() => setPhase("done"), 0));
    } else {
      page.dataset.loading = "";
      frame = requestAnimationFrame(tick);
    }

    return () => {
      window.removeEventListener("load", handleLoad);
      cancelAnimationFrame(frame);
      timers.forEach((timer) => window.clearTimeout(timer));
      delete page.dataset.loading;
    };
  }, []);

  if (phase === "done") return null;

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className={`loading-screen fixed inset-0 z-50 flex items-center justify-center bg-white transition-opacity duration-[280ms] noscript:hidden ${
        phase === "leaving" ? "pointer-events-none opacity-0" : ""
      }`}
    >
      {/* Shifted down so that the house and its smoke sit centred together. */}
      <div className="loading-mark relative translate-y-4">
        <Image
          src="/konpro-loading-animated.svg"
          alt=""
          width={400}
          height={320}
          loading="eager"
          fetchPriority="high"
          className="h-auto w-full"
        />
        {puffs.map(({ percent, sway }) => (
          <span
            key={percent}
            className="loading-puff absolute font-mono font-bold leading-none tabular-nums text-black"
            style={{ ...chimney, "--sway-direction": sway } as CSSProperties}
          >
            {percent}%
          </span>
        ))}
      </div>
    </div>
  );
}
