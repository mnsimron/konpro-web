"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { LuArrowDown, LuCheck } from "react-icons/lu";
import { selectBusinessType, type BusinessLabel } from "./need-store";
import type { ServiceSceneId } from "./service-scenes";
import { services } from "./services";
import { scrollToNeedBuilder } from "./smooth-scroll";

type Sector = {
  id: string;
  label: string;
  /** Option selected in the need builder. */
  businessLabel: BusinessLabel;
  title: string;
  intro: string;
  needs: string[];
  /** Services from `services.ts`, looked up by scene, with the reason they fit. */
  fits: { scene: ServiceSceneId; reason: string }[];
};

// General observations only: no client names, results, prices or timelines.
const sectors: Sector[] = [
  {
    id: "umkm",
    label: "UMKM & Usaha Lokal",
    businessLabel: "UMKM",
    title: "Agar usaha Anda lebih mudah dikenali.",
    intro:
      "Calon pembeli biasanya ingin tahu dulu siapa Anda, apa yang dijual, dan bagaimana cara memesan. Informasi yang jelas dan tampilan yang konsisten membantu menumbuhkan kepercayaan.",
    needs: [
      "Informasi produk dan cara memesan yang mudah ditemukan",
      "Logo dan tampilan yang konsisten",
      "Cerita usaha yang hangat di media sosial",
    ],
    fits: [
      { scene: "design", reason: "Agar usaha Anda punya wajah yang mudah diingat." },
      { scene: "website", reason: "Tempat calon pembeli mengenal produk dan cara memesan." },
      { scene: "content", reason: "Untuk berbagi cerita dan kabar usaha sehari-hari." },
    ],
  },
  {
    id: "travel",
    label: "Travel Haji & Umrah",
    businessLabel: "Travel Haji/Umrah",
    title: "Informasi yang jelas, agar jamaah lebih tenang.",
    intro:
      "Calon jamaah dan keluarga perlu memahami paket, jadwal, dan siapa yang mendampingi. Informasi yang jujur dan tertata membantu mereka mempertimbangkan perjalanan dengan tenang.",
    needs: [
      "Informasi paket dan jadwal yang mudah dipahami",
      "Profil biro perjalanan yang jelas",
      "Dokumentasi perjalanan yang tertata rapi",
    ],
    fits: [
      { scene: "website", reason: "Tempat jamaah membaca informasi paket dan profil biro Anda." },
      { scene: "photo", reason: "Untuk mendokumentasikan kegiatan dan perjalanan jamaah." },
      { scene: "content", reason: "Untuk berbagi informasi dan kabar kepada calon jamaah." },
    ],
  },
  {
    id: "pesantren",
    label: "Pondok Pesantren",
    businessLabel: "Pondok Pesantren",
    title: "Mengenalkan pesantren dengan jujur dan tertata.",
    intro:
      "Wali santri tentu ingin mengenal lingkungan, kegiatan, dan cara mendaftar sebelum menitipkan putra-putrinya. Informasi yang mudah dicari dan dokumentasi yang rapi membantu mereka merasa lebih dekat.",
    needs: [
      "Profil, program, dan informasi pendaftaran di satu tempat",
      "Dokumentasi kegiatan santri yang rapi",
      "Identitas visual yang konsisten",
    ],
    fits: [
      { scene: "website", reason: "Tempat wali santri mencari profil dan informasi pendaftaran." },
      { scene: "photo", reason: "Untuk merekam lingkungan dan kegiatan pesantren." },
      { scene: "design", reason: "Agar logo dan materi pesantren tampil selaras." },
    ],
  },
];

export default function SectorSolutions() {
  const [activeIndex, setActiveIndex] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const last = sectors.length - 1;
    const nextIndex = {
      ArrowLeft: activeIndex === 0 ? last : activeIndex - 1,
      ArrowRight: activeIndex === last ? 0 : activeIndex + 1,
      Home: 0,
      End: last,
    }[event.key];
    if (nextIndex === undefined || event.altKey || event.ctrlKey || event.metaKey) return;

    event.preventDefault();
    setActiveIndex(nextIndex);
    tabRefs.current[nextIndex]?.focus();
  }

  function handlePlanClick(businessLabel: BusinessLabel) {
    selectBusinessType(businessLabel);
    scrollToNeedBuilder();
  }

  return (
    <div>
      <div
        role="tablist"
        aria-labelledby="sector-solutions-title"
        className="grid gap-3 sm:grid-cols-3 sm:gap-4"
        onKeyDown={handleKeyDown}
      >
        {sectors.map(({ id, label }, index) => {
          const isActive = index === activeIndex;
          return (
            <button
              key={id}
              ref={(element) => {
                tabRefs.current[index] = element;
              }}
              type="button"
              role="tab"
              id={`sector-tab-${id}`}
              aria-selected={isActive}
              aria-controls={`sector-panel-${id}`}
              tabIndex={isActive ? 0 : -1}
              className={`flex min-h-14 cursor-pointer items-center justify-between gap-3 border-2 border-black px-5 py-3 text-left text-base font-black transition focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black ${
                isActive
                  ? "translate-x-1 translate-y-1 bg-black text-white"
                  : "bg-white shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-1 hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] active:translate-x-1 active:translate-y-1 active:shadow-none"
              }`}
              onClick={() => setActiveIndex(index)}
            >
              {label}
              <span className={`font-mono text-xs font-bold ${isActive ? "text-zinc-300" : "text-zinc-500"}`} aria-hidden="true">
                0{index + 1}
              </span>
            </button>
          );
        })}
      </div>

      {sectors.map(({ id, label, businessLabel, title, intro, needs, fits }, index) => (
        <div
          key={id}
          role="tabpanel"
          id={`sector-panel-${id}`}
          aria-labelledby={`sector-tab-${id}`}
          hidden={index !== activeIndex}
          className="mt-6 grid border-2 border-black bg-white shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] sm:mt-8 lg:grid-cols-[1.1fr_0.9fr]"
        >
          <div className="p-6 sm:p-8 lg:p-10">
            <h3 className="max-w-md text-2xl font-black leading-tight sm:text-3xl">{title}</h3>
            <p className="mt-4 max-w-lg text-base leading-7 text-zinc-600">{intro}</p>
            <h4 className="mt-8 font-mono text-xs font-bold uppercase text-zinc-500">Yang biasanya dibutuhkan</h4>
            <ul className="mt-3 space-y-2">
              {needs.map((need) => (
                <li key={need} className="flex items-start gap-2 text-sm font-semibold leading-6">
                  <LuCheck className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" />
                  {need}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col border-t-2 border-black bg-[#f2f2ef] p-6 sm:p-8 lg:border-l-2 lg:border-t-0">
            <h4 className="font-mono text-xs font-bold uppercase text-zinc-500">Layanan yang bisa membantu</h4>
            <ul className="mb-8 mt-3 grow">
              {services.map(({ scene, title: serviceTitle, icon: Icon }) => {
                const fit = fits.find((item) => item.scene === scene);
                if (!fit) return null;
                return (
                  <li key={scene} className="flex items-start gap-4 border-b-2 border-black py-4 last:border-b-0">
                    <Icon className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                    <div>
                      <p className="font-black">{serviceTitle}</p>
                      <p className="mt-1 text-sm leading-6 text-zinc-600">{fit.reason}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
            <button
              type="button"
              className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 border-2 border-black bg-black px-5 py-3 text-sm font-bold text-white shadow-[4px_4px_0px_0px_rgba(0,0,0,0.25)] transition hover:-translate-y-1 hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,0.25)] active:translate-x-1 active:translate-y-1 active:shadow-none"
              onClick={() => handlePlanClick(businessLabel)}
            >
              Susun kebutuhan untuk sektor ini <LuArrowDown className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="sr-only">: {label}</span>
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
