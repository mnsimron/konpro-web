"use client";

import { useEffect, useRef } from "react";

/** Thin reading progress bar under the header. Must sit inside the fixed header. */
export default function ScrollProgress() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frame = 0;

    function update() {
      frame = 0;
      const { scrollHeight, clientHeight } = document.documentElement;
      const distance = scrollHeight - clientHeight;
      const progress = distance > 0 ? Math.min(Math.max(window.scrollY / distance, 0), 1) : 0;
      if (ref.current) ref.current.style.transform = `scaleX(${progress})`;
    }

    function requestUpdate() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    requestUpdate();
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", requestUpdate);
      window.removeEventListener("resize", requestUpdate);
    };
  }, []);

  // 6px down: the header's 2px border plus the 4px bar.
  return (
    <div
      ref={ref}
      className="pointer-events-none absolute inset-x-0 -bottom-1.5 h-1 origin-left bg-black"
      style={{ transform: "scaleX(0)" }}
      aria-hidden="true"
    />
  );
}
