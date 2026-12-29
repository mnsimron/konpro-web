"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { heroPills } from "./pills-layout";
import StaticPills from "./static-pills";
import { useCanvasGate } from "./use-canvas-gate";

// PixiJS is large and browser-only, so it stays out of the prerender and the initial bundle.
const PillsCanvas = dynamic(() => import("./pills-canvas"), { ssr: false });

/** Decorative hero background: prerendered CSS pills that the canvas replaces when it can. */
export default function PillsBackground() {
  const [isIdle, setIsIdle] = useState(false);
  const { showCanvas, canvasReady, onReady, onFail } = useCanvasGate(isIdle);

  useEffect(() => {
    // Safari has no requestIdleCallback.
    if (!("requestIdleCallback" in window)) {
      const timer = setTimeout(() => setIsIdle(true), 300);
      return () => clearTimeout(timer);
    }

    const handle = window.requestIdleCallback(() => setIsIdle(true), { timeout: 2000 });
    return () => window.cancelIdleCallback(handle);
  }, []);

  return (
    <>
      <div className={canvasReady ? "invisible" : undefined}>
        <StaticPills layout={heroPills} />
      </div>
      {showCanvas && <PillsCanvas layout={heroPills} onReady={onReady} onFail={onFail} />}
    </>
  );
}
