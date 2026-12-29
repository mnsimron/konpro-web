"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { prefersReducedMotion } from "./smooth-scroll";

type RevealProps = {
  children: ReactNode;
  className?: string;
  /** Milliseconds. For staggering neighbours; keep it short. */
  delay?: number;
};

/**
 * One-time entrance when scrolled into view. The HTML is always visible: only this
 * effect hides a block, and only while it is still below the viewport.
 */
export default function Reveal({ children, className = "", delay = 0 }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element || prefersReducedMotion()) return;
    if (element.getBoundingClientRect().top < window.innerHeight) return;

    const show = () => element.removeAttribute("data-reveal");
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some(({ isIntersecting }) => isIntersecting)) return;
        show();
        observer.disconnect();
      },
      { rootMargin: "0px 0px -8% 0px" },
    );

    element.setAttribute("data-reveal", "pending");
    observer.observe(element);
    return () => {
      observer.disconnect();
      show();
    };
  }, []);

  return (
    <div ref={ref} className={`reveal ${className}`} style={delay ? { transitionDelay: `${delay}ms` } : undefined}>
      {children}
    </div>
  );
}
