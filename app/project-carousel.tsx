"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { LuArrowLeft, LuArrowRight, LuExpand } from "react-icons/lu";
import ProjectDialog from "./project-dialog";
import { prefersReducedMotion } from "./smooth-scroll";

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

type ProjectTrackProps = {
  projects: Project[];
  onOpen: (project: Project) => void;
};

type DragState = {
  startX: number;
  scrollLeft: number;
  moved: boolean;
};

const arrowButtonClass =
  "flex h-12 w-12 cursor-pointer items-center justify-center border-2 border-black bg-white shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition hover:-translate-y-1 hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] active:translate-x-1 active:translate-y-1 active:shadow-none disabled:pointer-events-none disabled:opacity-30";

// With fewer cards than this, clones would show up next to their originals.
const minLoopLength = 3;

const allSectors = "Semua";

/** The part of `type` before the middle dot, such as "UMKM" in "UMKM · Website". */
const getSector = ({ type }: Project) => type.split("·")[0].trim();

const getDetailButtonId = ({ number }: Project) => `project-detail-${number}`;

function getCenteredScrollLeft(carousel: HTMLElement, card: HTMLElement) {
  return card.offsetLeft - (carousel.clientWidth - card.offsetWidth) / 2;
}

/** Loops when there are enough projects. Give it a new `key` to show another list. */
function ProjectTrack({ projects, onOpen }: ProjectTrackProps) {
  const isLooping = projects.length >= minLoopLength;
  const carouselRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<DragState | null>(null);
  const middleSetStartRef = useRef(0);
  const setStrideRef = useRef(0);
  const recenterTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const suppressClickRef = useRef(false);
  // Card index a button or arrow key is scrolling to, so quick presses add up.
  const targetIndexRef = useRef<number | null>(null);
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
    if (!carousel || !middleSetStart) return;

    // Card widths change with the viewport, so measure again on every resize.
    const resizeObserver = new ResizeObserver(() => {
      middleSetStartRef.current = middleSetStart.offsetLeft;
      // Without a next set there is no loop, and a stride of 0 turns recentering off.
      setStrideRef.current = nextSetStart ? nextSetStart.offsetLeft - middleSetStart.offsetLeft : 0;
      targetIndexRef.current = null;
      carousel.scrollLeft = getCenteredScrollLeft(carousel, middleSetStart);
      updateCenteredCard(carousel);
    });
    resizeObserver.observe(carousel);

    return () => {
      resizeObserver.disconnect();
      if (recenterTimerRef.current) clearTimeout(recenterTimerRef.current);
    };
  }, [updateCenteredCard]);

  function handleMouseDown(event: React.MouseEvent<HTMLDivElement>) {
    if (event.button !== 0 || !carouselRef.current) return;

    suppressClickRef.current = false;
    targetIndexRef.current = null;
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

  function step(direction: 1 | -1) {
    const carousel = carouselRef.current;
    if (!carousel) return;

    const cards = Array.from(carousel.children) as HTMLElement[];
    const count = projects.length;
    const current =
      targetIndexRef.current ??
      cards.findIndex((card) => card.dataset.carouselKey === centeredCardKey);
    if (current < 0) return;

    // When looping, move to the same card in the middle set first, so there is always a neighbor on both sides.
    const base = isLooping ? count + (current % count) : current;
    carousel.scrollLeft += cards[base].offsetLeft - cards[current].offsetLeft;

    const target = base + direction;
    if (!cards[target]) return;
    targetIndexRef.current = target;
    carousel.scrollTo({
      left: getCenteredScrollLeft(carousel, cards[target]),
      behavior: prefersReducedMotion() ? "instant" : "smooth",
    });
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;

    event.preventDefault();
    step(event.key === "ArrowRight" ? 1 : -1);
  }

  function recenterCarousel() {
    targetIndexRef.current = null;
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

  // Set 1 is the real one; sets 0 and 2 are clones that make the loop seamless.
  const repeatedProjects = (isLooping ? [0, 1, 2] : [1]).flatMap((set) =>
    projects.map((project) => ({ project, set })),
  );

  const centeredIndex = projects.findIndex(({ number }) => centeredCardKey?.endsWith(`-${number}`));
  const centeredProject = projects[centeredIndex];

  return (
    <>
    <div
      ref={carouselRef}
      role="region"
      aria-label="Portofolio Ragam Kolaborasi. Gunakan tombol panah kiri dan kanan untuk berpindah."
      tabIndex={0}
      className={`scrollbar-none relative carousel-track -mx-5 flex snap-x snap-mandatory gap-7 overflow-x-auto select-none py-5 sm:-mx-8 lg:-mx-10 ${
        // Without clones, the side padding lets the first and last card reach the center.
        // The rem part makes up for the negative margins, which percentages ignore.
        isLooping
          ? "px-5 sm:px-8 lg:px-10"
          : "px-[calc(50%+1.25rem-35vw)] sm:px-[calc(50%+2rem-210px)] md:px-[calc(50%+2rem-240px)] lg:px-[calc(50%+2.5rem-240px)]"
      } ${
        isDragging ? "cursor-grabbing" : "cursor-grab"
      }`}
      onMouseDown={handleMouseDown}
      onMouseLeave={handleMouseUp}
      onMouseUp={handleMouseUp}
      onMouseMove={handleMouseMove}
      onClickCapture={handleClickCapture}
      onScroll={handleScroll}
      onKeyDown={handleKeyDown}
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
              <button
                type="button"
                id={set === 1 ? getDetailButtonId(project) : undefined}
                aria-label={`Lihat detail ${project.name}`}
                aria-haspopup="dialog"
                tabIndex={set === 1 ? undefined : -1}
                className="mt-4 inline-flex min-h-11 cursor-pointer items-center gap-2 border-2 border-black bg-white px-4 py-2 text-sm font-bold shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] transition hover:-translate-y-0.5 hover:shadow-[5px_5px_0px_0px_rgba(0,0,0,1)] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none"
                onClick={() => onOpen(project)}
              >
                Lihat detail <LuExpand className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <span className="font-mono text-xs font-bold">({project.number})</span>
          </div>
        </article>
      ))}
    </div>
    <div className="mt-6 flex items-center justify-between gap-4">
      <p className="font-mono text-xs font-bold uppercase" aria-live="polite">
        {centeredProject &&
          `${String(centeredIndex + 1).padStart(2, "0")} / ${String(projects.length).padStart(2, "0")} — ${centeredProject.name}`}
      </p>
      <div className="flex shrink-0 gap-3">
        <button type="button" className={arrowButtonClass} aria-label="Karya sebelumnya" disabled={!isLooping && centeredIndex <= 0} onClick={() => step(-1)}>
          <LuArrowLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <button type="button" className={arrowButtonClass} aria-label="Karya berikutnya" disabled={!isLooping && centeredIndex === projects.length - 1} onClick={() => step(1)}>
          <LuArrowRight className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </div>
    </>
  );
}

export default function ProjectCarousel({ projects }: ProjectCarouselProps) {
  const [activeSector, setActiveSector] = useState(allSectors);
  const [openProject, setOpenProject] = useState<Project | null>(null);

  const sectors = [allSectors, ...new Set(projects.map(getSector))];
  const visibleProjects =
    activeSector === allSectors ? projects : projects.filter((project) => getSector(project) === activeSector);

  function handleClose() {
    // Return to the button of the real card, even when a clone was clicked.
    if (openProject) document.getElementById(getDetailButtonId(openProject))?.focus({ preventScroll: true });
    setOpenProject(null);
  }

  return (
    <>
      <div className="mb-6 flex flex-wrap gap-3" role="group" aria-label="Saring karya menurut bidang">
        {sectors.map((sector) => (
          <button
            key={sector}
            type="button"
            aria-pressed={sector === activeSector}
            className="inline-flex min-h-11 cursor-pointer items-center rounded-full border-2 border-black bg-white px-5 py-2 text-sm font-bold shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] transition hover:-translate-y-0.5 hover:shadow-[5px_5px_0px_0px_rgba(0,0,0,1)] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none aria-pressed:bg-black aria-pressed:text-white"
            onClick={() => setActiveSector(sector)}
          >
            {sector}
          </button>
        ))}
      </div>
      <p className="sr-only" role="status">{`Menampilkan ${visibleProjects.length} karya`}</p>
      <ProjectTrack key={activeSector} projects={visibleProjects} onOpen={setOpenProject} />
      {openProject && <ProjectDialog project={openProject} onClose={handleClose} />}
    </>
  );
}
