"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

export type Project = {
  number: string;
  name: string;
  type: string;
  description: string;
  image: string;
  imageAlt: string;
  website: string;
};

type ProjectCarouselProps = {
  projects: Project[];
};

type DragState = {
  startX: number;
  scrollLeft: number;
  moved: boolean;
};

export default function ProjectCarousel({ projects }: ProjectCarouselProps) {
  const carouselRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<DragState | null>(null);
  const middleSetStartRef = useRef(0);
  const setStrideRef = useRef(0);
  const recenterTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const suppressClickRef = useRef(false);
  const [isDragging, setIsDragging] = useState(false);
  const [centeredCardKey, setCenteredCardKey] = useState<string | null>(null);

  const updateCenteredCard = useCallback((carousel: HTMLDivElement) => {
    const carouselCenter =
      carousel.getBoundingClientRect().left + carousel.clientLeft + carousel.clientWidth / 2;
    let closestCardKey: string | null = null;
    let closestDistance = Number.POSITIVE_INFINITY;

    for (const card of Array.from(carousel.children)) {
      if (!(card instanceof HTMLElement)) continue;

      const cardCenter = card.getBoundingClientRect().left + card.getBoundingClientRect().width / 2;
      const distance = Math.abs(carouselCenter - cardCenter);
      if (distance < closestDistance) {
        closestDistance = distance;
        closestCardKey = card.dataset.carouselKey ?? null;
      }
    }

    setCenteredCardKey(closestCardKey);
  }, []);

  useEffect(() => {
    const carousel = carouselRef.current;
    const middleSetStart = carousel?.querySelector<HTMLElement>('[data-carousel-set="1"]');
    const nextSetStart = carousel?.querySelector<HTMLElement>('[data-carousel-set="2"]');
    if (!carousel || !middleSetStart || !nextSetStart) return;

    middleSetStartRef.current =
      middleSetStart.getBoundingClientRect().left -
      carousel.getBoundingClientRect().left +
      carousel.scrollLeft;
    setStrideRef.current =
      nextSetStart.getBoundingClientRect().left - middleSetStart.getBoundingClientRect().left;

    carousel.scrollLeft =
      middleSetStartRef.current - (carousel.clientWidth - middleSetStart.offsetWidth) / 2;
    updateCenteredCard(carousel);

    return () => {
      if (recenterTimerRef.current) clearTimeout(recenterTimerRef.current);
    };
  }, [updateCenteredCard]);

  function handleMouseDown(event: React.MouseEvent<HTMLDivElement>) {
    if (event.button !== 0 || !carouselRef.current) return;

    suppressClickRef.current = false;
    dragRef.current = {
      startX: event.clientX,
      scrollLeft: carouselRef.current.scrollLeft,
      moved: false,
    };
    setIsDragging(true);
  }

  function handleMouseMove(event: React.MouseEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag || !carouselRef.current) return;

    const distance = event.clientX - drag.startX;
    if (Math.abs(distance) > 5) drag.moved = true;
    if (drag.moved) {
      event.preventDefault();
      carouselRef.current.scrollLeft = drag.scrollLeft - distance;
    }
  }

  function handleMouseUp() {
    if (dragRef.current?.moved) suppressClickRef.current = true;
    dragRef.current = null;
    setIsDragging(false);
  }

  function handleClickCapture(event: React.MouseEvent<HTMLDivElement>) {
    if (!suppressClickRef.current) return;

    event.preventDefault();
    event.stopPropagation();
    suppressClickRef.current = false;
  }

  function recenterCarousel() {
    const carousel = carouselRef.current;
    const stride = setStrideRef.current;
    if (!carousel || !stride) return;

    const viewportCenter = carousel.scrollLeft + carousel.clientWidth / 2;
    if (viewportCenter < middleSetStartRef.current) {
      carousel.scrollLeft += stride;
      if (dragRef.current) dragRef.current.scrollLeft += stride;
    } else if (viewportCenter >= middleSetStartRef.current + stride) {
      carousel.scrollLeft -= stride;
      if (dragRef.current) dragRef.current.scrollLeft -= stride;
    }

    updateCenteredCard(carousel);
  }

  function handleScroll() {
    const carousel = carouselRef.current;
    if (!carousel) return;

    updateCenteredCard(carousel);
    if (recenterTimerRef.current) clearTimeout(recenterTimerRef.current);
    recenterTimerRef.current = setTimeout(recenterCarousel, 140);
  }

  const repeatedProjects = [0, 1, 2].flatMap((set) =>
    projects.map((project) => ({ project, set })),
  );

  return (
    <div
      ref={carouselRef}
      role="region"
      aria-label="Portofolio Ragam Kolaborasi"
      className={`scrollbar-none carousel-track -mx-5 flex snap-x snap-mandatory gap-7 overflow-x-auto select-none px-5 py-5 sm:-mx-8 sm:px-8 lg:-mx-10 lg:px-10 ${
        isDragging ? "cursor-grabbing" : "cursor-grab"
      }`}
      onMouseDown={handleMouseDown}
      onMouseLeave={handleMouseUp}
      onMouseUp={handleMouseUp}
      onMouseMove={handleMouseMove}
      onClickCapture={handleClickCapture}
      onScroll={handleScroll}
    >
      {repeatedProjects.map(({ project, set }) => (
        <article
          key={`${set}-${project.number}`}
          data-carousel-set={set}
          data-carousel-key={`${set}-${project.number}`}
          aria-hidden={set !== 1}
          className={`group w-[70vw] min-w-[70vw] shrink-0 snap-center border-2 border-black bg-white p-3 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition duration-200 hover:-translate-y-1 hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] active:scale-[0.99] sm:w-[420px] sm:min-w-[420px] md:w-[480px] md:min-w-[480px] ${
            centeredCardKey === `${set}-${project.number}`
              ? "z-10 scale-[1.06] opacity-100 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]"
              : "opacity-60"
          }`}
        >
          <a
            href={project.website}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Kunjungi website ${project.name} di tab baru`}
            draggable={false}
            tabIndex={set === 1 ? undefined : -1}
            className="relative block aspect-[2/1] overflow-hidden border-2 border-black bg-white"
          >
            <Image
              src={project.image}
              alt={project.imageAlt}
              fill
              sizes="(max-width: 768px) 85vw, 480px"
              draggable={false}
              className="pointer-events-none object-contain"
            />
          </a>
          <div className="flex flex-col gap-3 px-2 pb-2 pt-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="mb-2 font-mono text-[10px] font-bold uppercase text-zinc-500">{project.type}</p>
              <h3 className="text-2xl font-black">{project.name}</h3>
              <p className="mt-2 max-w-sm text-sm leading-6 text-zinc-600">{project.description}</p>
            </div>
            <span className="font-mono text-xs font-bold">({project.number})</span>
          </div>
        </article>
      ))}
    </div>
  );
}
