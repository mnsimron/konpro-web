"use client";

import { useState } from "react";
import { LuPlus } from "react-icons/lu";

// Do not add prices, turnaround times, addresses or policies the owner has not confirmed.
const faqs = [
  {
    question: "Apakah boleh bertanya dulu sebelum memutuskan bekerja sama?",
    answer:
      "Boleh, silakan. Ceritakan kebutuhan atau pertanyaan Anda lewat WhatsApp, lalu kita bicarakan bersama. Setelah itu, Anda bisa mempertimbangkannya dengan tenang.",
  },
  {
    question: "Bagaimana jika kami belum punya foto, teks, atau konsep yang matang?",
    answer:
      "Tidak apa-apa. Mulailah dari cerita tentang usaha atau lembaga Anda dan siapa yang ingin dijangkau. Tim kami juga mengerjakan desain grafis serta produksi foto dan video, jadi materi yang belum ada bisa kita bahas bersama.",
  },
  {
    question: "Apakah pengerjaan bisa dilakukan jarak jauh?",
    answer:
      "Diskusi bisa dimulai secara online lewat WhatsApp, begitu juga pembahasan website dan desain. Untuk foto, video, dan drone, pengambilan gambar perlu dilakukan di lokasi, jadi tempat dan waktunya perlu kita bicarakan lebih dulu.",
  },
  {
    question: "Bisakah memilih satu layanan saja?",
    answer:
      "Bisa. Pilih saja yang paling Anda butuhkan saat ini. Bila ternyata ada kebutuhan lain yang berkaitan, kita bisa membicarakannya tanpa harus mengambil semuanya.",
  },
  {
    question: "Bagaimana langkah awal jika ingin mulai berdiskusi?",
    answer:
      "Pilih jenis usaha dan layanan di bagian “Pilih kebutuhan Anda”, lalu kirim ringkasannya lewat WhatsApp. Anda juga boleh langsung menyapa kami. Kami akan mendengarkan kebutuhan Anda dulu, baru membicarakan langkah yang sesuai.",
  },
];

export default function FaqSection() {
  const [openIndexes, setOpenIndexes] = useState<number[]>([0]);

  function toggle(index: number) {
    setOpenIndexes((current) =>
      current.includes(index) ? current.filter((item) => item !== index) : [...current, index],
    );
  }

  return (
    <div className="space-y-4">
      {faqs.map(({ question, answer }, index) => {
        const isOpen = openIndexes.includes(index);
        return (
          <div
            key={question}
            className={`border-2 border-black bg-white transition hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] ${
              isOpen ? "shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]" : ""
            }`}
          >
            <h3>
              <button
                type="button"
                id={`faq-question-${index + 1}`}
                aria-expanded={isOpen}
                aria-controls={`faq-answer-${index + 1}`}
                className="flex min-h-16 w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left text-base font-black leading-snug transition-colors active:bg-black active:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black sm:px-6 sm:text-lg"
                onClick={() => toggle(index)}
              >
                {question}
                <LuPlus
                  className={`h-5 w-5 shrink-0 transition-transform duration-200 ${isOpen ? "rotate-45" : ""}`}
                  aria-hidden="true"
                />
              </button>
            </h3>
            {/* Closed answers stay in the HTML. Without JavaScript they are all shown. */}
            <div
              role="region"
              id={`faq-answer-${index + 1}`}
              aria-labelledby={`faq-question-${index + 1}`}
              className={`grid transition-[grid-template-rows,visibility] duration-200 noscript:visible noscript:grid-rows-[1fr] ${
                isOpen ? "visible grid-rows-[1fr]" : "invisible grid-rows-[0fr]"
              }`}
            >
              <div className="overflow-hidden">
                <p className="border-t-2 border-black px-5 py-5 text-base leading-7 text-zinc-600 sm:px-6">{answer}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
