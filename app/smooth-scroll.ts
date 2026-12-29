export function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Scrolls until `target` is `offset` pixels below the top of the viewport. Jumps when motion is reduced. */
export function smoothScrollTo(target: HTMLElement, duration: number, offset = 0) {
  const startY = window.scrollY;
  const targetY = target === document.documentElement ? 0 : startY + target.getBoundingClientRect().top - offset;

  if (prefersReducedMotion()) {
    window.scrollTo({ top: targetY, behavior: "instant" });
    return;
  }

  const distance = targetY - startY;
  const startTime = performance.now();

  function scrollFrame(now: number) {
    const progress = Math.min((now - startTime) / duration, 1);
    const easedProgress = 0.5 - Math.cos(Math.PI * progress) / 2;
    window.scrollTo({ top: startY + distance * easedProgress, behavior: "instant" });

    if (progress < 1) requestAnimationFrame(scrollFrame);
  }

  requestAnimationFrame(scrollFrame);
}

/** Moves the visitor, and keyboard or screen reader focus, to the need builder. */
export function scrollToNeedBuilder() {
  const section = document.getElementById("need-builder");
  if (!section) return;
  smoothScrollTo(section, 900);
  document.getElementById("need-builder-title")?.focus({ preventScroll: true });
}
