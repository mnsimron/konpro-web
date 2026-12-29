"use client";

import type { MouseEvent, ReactNode } from "react";
import { prefersReducedMotion, smoothScrollTo } from "./smooth-scroll";

type SmoothScrollLinkProps = {
  href: `#${string}`;
  className: string;
  children: ReactNode;
  duration?: number;
  onNavigate?: () => void;
};

export default function SmoothScrollLink({
  href,
  className,
  children,
  duration = 1400,
  onNavigate,
}: SmoothScrollLinkProps) {
  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    const target = href === "#" ? document.documentElement : document.getElementById(href.slice(1));
    if (!target) return;

    onNavigate?.();
    // Let the browser jump straight to the section.
    if (prefersReducedMotion()) return;

    event.preventDefault();
    window.history.pushState(null, "", href);
    smoothScrollTo(target, duration);
  }

  return (
    <a href={href} className={className} onClick={handleClick}>
      {children}
    </a>
  );
}