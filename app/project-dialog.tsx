"use client";

import Image from "next/image";
import { useEffect, useRef, type MouseEvent } from "react";
import { LuArrowUpRight, LuMessageCircle, LuX } from "react-icons/lu";
import type { Project } from "./project-carousel";
import { buildProjectMessage, buildWhatsappUrl } from "./whatsapp";

type ProjectDialogProps = {
  project: Project;
  onClose: () => void;
};

const actionClass =
  "inline-flex min-h-12 items-center justify-center gap-2 border-2 border-black px-5 py-3 text-center text-sm font-bold shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition hover:-translate-y-1 hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] active:translate-x-1 active:translate-y-1 active:shadow-none";

/** Mount to open. The native modal dialog traps focus and closes on Escape; `globals.css` locks the page scroll. */
export default function ProjectDialog({ project, onClose }: ProjectDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  function handleClick(event: MouseEvent<HTMLDialogElement>) {
    // The content fills the dialog, so a click on the dialog itself is on the backdrop.
    if (event.target === event.currentTarget) event.currentTarget.close();
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="project-dialog-title"
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-3xl overflow-y-auto overscroll-contain border-2 border-black bg-white p-0 text-black transition duration-200 backdrop:bg-black/70 starting:open:translate-y-4 starting:open:opacity-0"
      onClick={handleClick}
      onClose={onClose}
    >
      <div>
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b-2 border-black bg-white py-3 pl-5 pr-3 sm:pl-7">
          <p className="font-mono text-xs font-bold uppercase">{project.type}</p>
          <button
            type="button"
            aria-label="Tutup detail"
            className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center border-2 border-black bg-white transition hover:bg-black hover:text-white active:translate-x-0.5 active:translate-y-0.5"
            onClick={() => dialogRef.current?.close()}
          >
            <LuX className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        <div className="p-5 sm:p-7">
          <div className="relative aspect-[2/1] border-2 border-black bg-[#f2f2ef]">
            <Image
              src={project.image}
              alt={project.imageAlt}
              fill
              sizes="(max-width: 800px) calc(100vw - 5rem), 712px"
              className="object-contain"
            />
          </div>
          <h3 id="project-dialog-title" className="mt-6 text-3xl font-black sm:text-4xl">{project.name}</h3>
          <p className="mt-3 text-base leading-7 text-zinc-600">{project.description}</p>
          <div className="mt-7 flex flex-col gap-4 sm:flex-row">
            <a className={`${actionClass} bg-white`} href={project.website} target="_blank" rel="noopener noreferrer">
              Kunjungi website <LuArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </a>
            <a
              className={`${actionClass} bg-[#b8f28b]`}
              href={buildWhatsappUrl(buildProjectMessage(project))}
              target="_blank"
              rel="noopener noreferrer"
            >
              <LuMessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" /> Tanya proyek serupa via WhatsApp
            </a>
          </div>
        </div>
      </div>
    </dialog>
  );
}
