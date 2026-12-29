import { useCallback, useState, useSyncExternalStore } from "react";
import { prefersReducedMotion } from "./smooth-scroll";

let webGLSupport: boolean | null = null;

/** Checked without PixiJS, so browsers without WebGL never download it. */
function supportsWebGL() {
  if (webGLSupport === null) {
    try {
      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
      webGLSupport = gl !== null;
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
    } catch {
      webGLSupport = false;
    }
  }
  return webGLSupport;
}

function subscribeToReducedMotion(onChange: () => void) {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/**
 * Decides whether a decorative canvas may replace its static fallback. The fallback stays
 * when motion is reduced, WebGL is missing or lost, or PixiJS fails to start.
 */
export function useCanvasGate(isWanted: boolean) {
  const reducedMotion = useSyncExternalStore(subscribeToReducedMotion, prefersReducedMotion, () => true);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");

  const onReady = useCallback(() => setStatus("ready"), []);
  const onFail = useCallback(() => setStatus("failed"), []);

  const showCanvas = isWanted && !reducedMotion && status !== "failed" && supportsWebGL();

  return { showCanvas, canvasReady: showCanvas && status === "ready", onReady, onFail };
}
