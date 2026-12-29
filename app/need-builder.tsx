"use client";

import { useState } from "react";
import { LuArrowUpRight, LuCheck, LuMessageCircle } from "react-icons/lu";
import { services } from "./services";
import { buildWhatsappUrl } from "./whatsapp";

// `intro` completes the sentence "saya dari …" in the WhatsApp message.
const businessTypes = [
  { label: "UMKM", intro: "UMKM" },
  { label: "Travel Haji/Umrah", intro: "travel Haji/Umrah" },
  { label: "Pondok Pesantren", intro: "pondok pesantren" },
  { label: "Lainnya", intro: null },
];

const chipClass =
  "inline-flex min-h-12 cursor-pointer select-none items-center gap-2 rounded-full border-2 border-black bg-white px-5 py-2.5 text-sm font-bold shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] transition hover:-translate-y-0.5 hover:shadow-[5px_5px_0px_0px_rgba(0,0,0,1)] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none has-checked:bg-black has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-black";

function buildMessage(businessLabel: string | null, selectedServices: string[]) {
  const intro = businessTypes.find(({ label }) => label === businessLabel)?.intro;
  const opening = `Halo Kontrakan Production, saya ${intro ? `dari ${intro} dan ` : ""}ingin berdiskusi tentang`;

  if (selectedServices.length === 0) return `${opening} kebutuhan digital.`;
  return `${opening} kebutuhan berikut:\n${selectedServices.map((title) => `- ${title}`).join("\n")}`;
}

export default function NeedBuilder() {
  const [businessLabel, setBusinessLabel] = useState<string | null>(null);
  const [selectedTitles, setSelectedTitles] = useState<string[]>([]);

  // Follows the order of `services`, not the order of the clicks.
  const selectedServices = services
    .map(({ title }) => title)
    .filter((title) => selectedTitles.includes(title));
  const message = buildMessage(businessLabel, selectedServices);

  function toggleService(title: string) {
    setSelectedTitles((current) =>
      current.includes(title) ? current.filter((item) => item !== title) : [...current, title],
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14">
      <div className="space-y-10">
        <fieldset>
          <legend className="mb-4 text-xl font-black">Anda dari mana?</legend>
          <div className="flex flex-wrap gap-3">
            {businessTypes.map(({ label }) => (
              <label key={label} className={chipClass}>
                <input
                  type="radio"
                  name="jenis-usaha"
                  className="peer sr-only"
                  checked={businessLabel === label}
                  onChange={() => setBusinessLabel(label)}
                />
                <LuCheck className="hidden h-4 w-4 peer-checked:block" aria-hidden="true" />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="text-xl font-black">Apa yang bisa kami bantu?</legend>
          <p className="mb-4 mt-1 text-sm leading-6 text-zinc-600">Boleh pilih lebih dari satu.</p>
          <div className="flex flex-wrap gap-3">
            {services.map(({ title, icon: Icon }) => (
              <label key={title} className={chipClass}>
                <input
                  type="checkbox"
                  className="peer sr-only"
                  checked={selectedTitles.includes(title)}
                  onChange={() => toggleService(title)}
                />
                <Icon className="h-4 w-4 peer-checked:hidden" aria-hidden="true" />
                <LuCheck className="hidden h-4 w-4 peer-checked:block" aria-hidden="true" />
                {title}
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="flex flex-col border-2 border-black bg-white p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] sm:p-8">
        <h3 className="border-b-2 border-black pb-4 text-xl font-black">Ringkasan kebutuhan Anda</h3>
        <div className="grow py-5" aria-live="polite">
          <dl className="space-y-5 text-sm leading-6">
            <div>
              <dt className="font-mono text-xs font-bold uppercase text-zinc-500">Jenis usaha</dt>
              <dd className="mt-1 font-semibold">{businessLabel ?? "Belum dipilih"}</dd>
            </div>
            <div>
              <dt className="font-mono text-xs font-bold uppercase text-zinc-500">Layanan</dt>
              {selectedServices.length === 0 ? (
                <dd className="mt-1 font-semibold">Belum dipilih</dd>
              ) : (
                selectedServices.map((title) => (
                  <dd key={title} className="mt-1 flex items-center gap-2 font-semibold">
                    <LuCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {title}
                  </dd>
                ))
              )}
            </div>
          </dl>
        </div>
        <div className="border-t-2 border-black pt-5">
          <p className="mb-5 text-sm leading-6 text-zinc-600">
            Pilihan Anda akan kami tuliskan di pesan WhatsApp. Anda masih bisa mengubahnya sebelum dikirim.
          </p>
          <a
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 border-2 border-black bg-[#b8f28b] px-5 py-3 text-sm font-bold shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition hover:-translate-y-1 hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] active:translate-x-1 active:translate-y-1 active:shadow-none"
            href={buildWhatsappUrl(message)}
            target="_blank"
            rel="noopener noreferrer"
          >
            <LuMessageCircle className="h-5 w-5" aria-hidden="true" /> Diskusikan via WhatsApp <LuArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
}
