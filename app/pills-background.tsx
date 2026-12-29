"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { heroPills } from "./pills-layout";
import StaticPills from "./static-pills";

// PixiJS is large and browser-only, so it stays out of the prerender and the initial bundle.
const PillsCanvas = dynamic(() => import("./pills-canvas"), { ssr: false });

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

function subscribeToReducedMotion(onChange: () => void) {
  const query = window.matchMedia(reducedMotionQuery);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/**
 * Decorative hero background. The CSS pills are prerendered and stay in place when
 * motion is reduced, WebGL is missing or PixiJS fails; otherwise the canvas replaces them.
 */
export default function PillsBackground() {
  const reducedMotion = useSyncExternalStore(
    subscribeToReducedMotion,
    () => window.matchMedia(reducedMotionQuery).matches,
    () => true,
  );
  const [isIdle, setIsIdle] = useState(false);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");

  const handleReady = useCallback(() => setStatus("ready"), []);
  const handleFail = useCallback(() => setStatus("failed"), []);

  useEffect(() => {
    // Safari has no requestIdleCallback.
    if (!("requestIdleCallback" in window)) {
      const timer = setTimeout(() => setIsIdle(true), 300);
      return () => clearTimeout(timer);
    }

    const handle = window.requestIdleCallback(() => setIsIdle(true), { timeout: 2000 });
    return () => window.cancelIdleCallback(handle);
  }, []);

  const showCanvas = isIdle && !reducedMotion && status !== "failed";
  const canvasReady = showCanvas && status === "ready";

  return (
    <>
      <div className={canvasReady ? "invisible" : undefined}>
        <StaticPills layout={heroPills} />
      </div>
      {showCanvas && <PillsCanvas layout={heroPills} onReady={handleReady} onFail={handleFail} />}
    </>
  );
}
