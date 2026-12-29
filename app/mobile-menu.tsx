"use client";

import { useEffect, useRef, useState } from "react";
import { LuArrowUpRight, LuMenu, LuX } from "react-icons/lu";
import SmoothScrollLink from "./smooth-scroll-link";

const links = [
  { href: "#work", label: "Karya" },
  { href: "#services", label: "Layanan" },
  { href: "#studio", label: "Studio" },
  { href: "#contact", label: "Kontak" },
] as const;

/** Navigation below the `md` breakpoint. Must sit inside the fixed header. */
export default function MobileMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const desktop = window.matchMedia("(min-width: 48rem)");

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setIsOpen(false);
      buttonRef.current?.focus();
    }

    function handlePointerDown(event: PointerEvent) {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) setIsOpen(false);
    }

    function handleFocusIn(event: FocusEvent) {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) setIsOpen(false);
    }

    function handleBreakpoint() {
      setIsOpen(false);
    }

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("focusin", handleFocusIn);
    desktop.addEventListener("change", handleBreakpoint);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("focusin", handleFocusIn);
      desktop.removeEventListener("change", handleBreakpoint);
    };
  }, [isOpen]);

  function handleNavigate() {
    // The clicked link is about to disappear, so keep focus on the visible toggle.
    buttonRef.current?.focus({ preventScroll: true });
    setIsOpen(false);
  }

  return (
    <div ref={rootRef} className="md:hidden">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={isOpen}
        aria-controls="menu-seluler"
        aria-label={isOpen ? "Tutup menu" : "Buka menu"}
        className="flex h-11 w-11 cursor-pointer items-center justify-center border-2 border-black bg-white transition active:translate-x-0.5 active:translate-y-0.5 aria-expanded:bg-black aria-expanded:text-white"
        onClick={() => setIsOpen((open) => !open)}
      >
        {isOpen ? <LuX className="h-5 w-5" aria-hidden="true" /> : <LuMenu className="h-5 w-5" aria-hidden="true" />}
      </button>
      <nav
        id="menu-seluler"
        aria-label="Navigasi seluler"
        className={`absolute inset-x-0 top-full border-y-2 border-black bg-white transition-[opacity,translate,visibility] duration-200 ${
          isOpen ? "visible translate-y-0 opacity-100" : "invisible -translate-y-3 opacity-0"
        }`}
      >
        <ul>
          {links.map(({ href, label }) => (
            <li key={href} className="border-b-2 border-black last:border-b-0">
              <SmoothScrollLink
                href={href}
                className="flex min-h-16 items-center justify-between px-5 text-2xl font-black transition-colors hover:bg-[#f2f2ef] active:bg-black active:text-white sm:px-8"
                duration={700}
                onNavigate={handleNavigate}
              >
                {label} <LuArrowUpRight className="h-5 w-5" aria-hidden="true" />
              </SmoothScrollLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
