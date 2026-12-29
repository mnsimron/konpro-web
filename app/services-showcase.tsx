"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { LuArrowDown, LuCheck } from "react-icons/lu";
import { toggleSelectedService, useSelectedServices } from "./need-store";
import ServiceStageFallback from "./service-stage-fallback";
import { services } from "./services";
import { smoothScrollTo } from "./smooth-scroll";
import { useCanvasGate } from "./use-canvas-gate";

// Loaded only when the section comes close, and never when the SVG fallback is enough.
const ServiceStageCanvas = dynamic(() => import("./service-stage-canvas"), { ssr: false });

const headerHeight = 80;

export default function ServicesShowcase() {
  const stageRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isNear, setIsNear] = useState(false);
  const { showCanvas, canvasReady, onReady, onFail } = useCanvasGate(isNear);
  const selectedTitles = useSelectedServices();

  const active = services[activeIndex];
  const isPlanned = selectedTitles.includes(active.title);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some(({ isIntersecting }) => isIntersecting)) return;
        setIsNear(true);
        observer.disconnect();
      },
      { rootMargin: "400px" },
    );
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  function handleServiceClick(index: number) {
    setActiveIndex(index);

    // On phones the stage sits above the cards and may have scrolled away.
    const stage = stageRef.current;
    if (!stage) return;
    const { top, height } = stage.getBoundingClientRect();
    if (top + height / 2 < headerHeight) smoothScrollTo(stage, 500, headerHeight + 16);
  }

  function handlePlanClick() {
    toggleSelectedService(active.title);
    if (isPlanned) return;

    const section = document.getElementById("need-builder");
    if (!section) return;
    smoothScrollTo(section, 900);
    // Keyboard and screen reader users continue from the builder, not from here.
    document.getElementById("need-builder-title")?.focus({ preventScroll: true });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:gap-8">
      <div className="flex flex-col border-2 border-black bg-white shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
        <div
          ref={stageRef}
          className="relative aspect-[4/3] overflow-hidden bg-[linear-gradient(#e4e4e7_1px,transparent_1px),linear-gradient(90deg,#e4e4e7_1px,transparent_1px)] bg-size-[24px_24px] lg:aspect-auto lg:min-h-96 lg:grow"
        >
          <div className={canvasReady ? "invisible" : undefined}>
            <ServiceStageFallback scene={active.scene} />
          </div>
          {showCanvas && <ServiceStageCanvas scene={active.scene} onReady={onReady} onFail={onFail} />}
        </div>
        <div className="flex flex-col gap-4 border-t-2 border-black p-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-black" aria-live="polite">
            <span className="mr-2 font-mono text-xs font-bold text-zinc-500">0{activeIndex + 1}</span>
            {active.title}
          </p>
          <button
            type="button"
            className="inline-flex min-h-12 shrink-0 cursor-pointer items-center justify-center gap-2 border-2 border-black bg-black px-4 py-2.5 text-sm font-bold text-white shadow-[4px_4px_0px_0px_rgba(0,0,0,0.25)] transition hover:-translate-y-1 hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,0.25)] active:translate-x-1 active:translate-y-1 active:shadow-none"
            onClick={handlePlanClick}
          >
            {isPlanned ? (
              <>
                <LuCheck className="h-4 w-4" aria-hidden="true" /> Hapus dari rencana kebutuhan
              </>
            ) : (
              <>
                Masukkan ke rencana kebutuhan <LuArrowDown className="h-4 w-4" aria-hidden="true" />
              </>
            )}
            <span className="sr-only">: {active.title}</span>
          </button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
        {services.map(({ title, description, icon: Icon }, index) => {
          const isActive = index === activeIndex;
          return (
            <article
              key={title}
              className={`group relative border-2 border-black p-5 transition duration-200 has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-black ${
                isActive
                  ? "translate-x-1 translate-y-1 bg-black text-white"
                  : "bg-white shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-1 hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] active:translate-x-1 active:translate-y-1 active:shadow-none"
              }`}
            >
              <div className="flex items-start gap-4">
                <Icon className="mt-0.5 h-6 w-6 shrink-0" aria-hidden="true" />
                <div className="grow">
                  <h3 className="text-xl font-black">
                    {/* The button covers the whole card. */}
                    <button
                      type="button"
                      aria-pressed={isActive}
                      className="cursor-pointer text-left outline-none after:absolute after:inset-0"
                      onClick={() => handleServiceClick(index)}
                      onFocus={() => setActiveIndex(index)}
                    >
                      {title}
                    </button>
                  </h3>
                  <p className={`mt-2 text-sm leading-6 ${isActive ? "text-zinc-300" : "text-zinc-600"}`}>{description}</p>
                </div>
                {selectedTitles.includes(title) ? (
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-current">
                    <LuCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="sr-only">Sudah ada di rencana</span>
                  </span>
                ) : (
                  <span className={`font-mono text-xs font-bold ${isActive ? "text-zinc-300" : "text-zinc-500"}`}>0{index + 1}</span>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
