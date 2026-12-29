import Image from "next/image";
import FaqSection from "./faq-section";
import MobileMenu from "./mobile-menu";
import NeedBuilder from "./need-builder";
import PillsBackground from "./pills-background";
import { contactPills } from "./pills-layout";
import ProjectCarousel, { type Project } from "./project-carousel";
import Reveal from "./reveal";
import ScrollProgress from "./scroll-progress";
import SectorSolutions from "./sector-solutions";
import { services } from "./services";
import ServicesShowcase from "./services-showcase";
import ServicesStrip from "./services-strip";
import { siteDescription, siteName, siteUrl } from "./site";
import SmoothScrollLink from "./smooth-scroll-link";
import StaticPills from "./static-pills";
import { buildWhatsappUrl } from "./whatsapp";
import {
  LuArrowDown,
  LuArrowUpRight,
  LuAsterisk,
  LuCheck,
  LuMessageCircle,
  LuMousePointer2,
  LuPlus,
} from "react-icons/lu";

const projects: Project[] = [
  {
    number: "01",
    name: "Bolu Ketan Hitam",
    type: "UMKM · Website",
    description: "Website untuk memperkenalkan produk dan informasi pemesanan bolu.",
    image: "/project-bolu-ketan-hitam.webp",
    imageAlt: "Tampilan website Bolu Ketan Hitam",
    website: "https://www.boluketanhitambogor.com/",
  },
  {
    number: "02",
    name: "Indo Rihlah",
    type: "Travel Umrah · Website",
    description: "Website biro travel Umrah dengan informasi layanan dan konsultasi perjalanan.",
    image: "/project-indorihlah.webp",
    imageAlt: "Tampilan website Indo Rihlah Utama",
    website: "https://indorihlah.com/",
  },
  {
    number: "03",
    name: "SAS Tur",
    type: "Travel Umrah · Website",
    description: "Website biro perjalanan Umrah terpercaya dengan katalog paket perjalanan, informasi profil perusahaan, dan layanan konsultasi langsung.",
    image: "/project-sastur.webp",
    imageAlt: "Tampilan website SAS Tur Travel Umrah",
    website: "https://sastur.id/",
  },
];

// The fourth item is a tip for visitors, not a promise about how we work.
const process = [
  ["01", "Pahami kebutuhan", "Kami mendengarkan tujuan dan kebutuhan usaha atau lembaga Anda sebelum menentukan langkah.", "Ceritakan siapa yang ingin Anda jangkau dan apa yang ingin dicapai. Belum rinci pun tidak apa-apa."],
  ["02", "Berkolaborasi sesuai keahlian", "Tim kami berbagi peran dalam website dan SEO, desain grafis, serta produksi foto dan video.", "Bila sudah ada, siapkan logo, foto, atau contoh gaya yang Anda sukai."],
  ["03", "Tuntaskan dengan amanah", "Kami menjaga komunikasi dan pengerjaan, dengan harapan hasilnya memberi manfaat dan keberkahan.", "Sampaikan masukan Anda dengan terbuka, agar hasilnya sesuai dengan kebutuhan."],
];

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${siteUrl}/#organization`,
  name: siteName,
  url: siteUrl,
  logo: `${siteUrl}/icon-long.jpg`,
  description: siteDescription,
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "customer service",
    telephone: "+6281290158831",
    url: "https://wa.me/6281290158831",
  },
  makesOffer: services.map(({ title, description }) => ({
    "@type": "Offer",
    itemOffered: { "@type": "Service", name: title, description },
  })),
};

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-4 flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.08em]">
      <span className="h-2 w-2 bg-black" />
      {children}
    </p>
  );
}

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(organizationJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <header className="fixed inset-x-0 top-0 z-50 w-full border-b-2 border-black bg-white">
        <ScrollProgress />
        <div className="mx-auto flex h-20 w-full max-w-6xl items-center justify-between px-5 sm:px-8 lg:px-10">
          <a href="#" aria-label="Beranda Kontrakan Production" className="inline-flex shrink-0 items-center">
            <Image
              src="/icon-long.jpg"
              alt="Logo Kontrakan Production"
              width={280}
              height={70}
              className="h-8 w-auto object-contain sm:h-10"
            />
          </a>
          <nav className="hidden items-center gap-8 text-sm font-bold md:flex" aria-label="Navigasi utama">
            <SmoothScrollLink className="uppercase transition-colors hover:text-zinc-600" href="#work">Karya</SmoothScrollLink>
            <SmoothScrollLink className="uppercase transition-colors hover:text-zinc-600" href="#services">Layanan</SmoothScrollLink>
            <SmoothScrollLink className="uppercase transition-colors hover:text-zinc-600" href="#studio">Studio</SmoothScrollLink>
          </nav>
          <div className="flex items-center gap-3">
          <SmoothScrollLink className="inline-flex shrink-0 items-center gap-1.5 border-2 border-black px-2.5 py-2 text-xs font-bold shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] transition hover:-translate-y-0.5 hover:shadow-[5px_5px_0px_0px_rgba(0,0,0,1)] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none max-[359px]:hidden sm:gap-2 sm:px-4 sm:py-2.5 sm:text-sm" duration={700} href="#contact">
            Mari ngobrol <LuArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </SmoothScrollLink>
          <MobileMenu />
          </div>
        </div>
      </header>

      <main className="overflow-hidden bg-white pt-20 text-black">
      <div className="relative isolate">
      <PillsBackground />
      <section className="mx-auto grid w-full max-w-6xl items-center gap-12 px-5 pb-20 pt-16 sm:px-8 sm:pb-28 sm:pt-24 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:px-10 lg:pt-28">
        <div className="relative z-10" data-pill-safe-zone="">
          <SectionLabel>kontrakan production</SectionLabel>
          <h1 className="max-w-2xl text-5xl font-black leading-[0.98] sm:text-6xl lg:text-7xl">
            Karya digital,<br />dengan <span className="underline decoration-4 underline-offset-8">amanah.</span>
          </h1>
          <p className="mt-7 max-w-lg text-lg leading-8 text-zinc-600">
            Sejak 2020, kami membantu UMKM, biro perjalanan Haji dan Umrah, serta pondok pesantren melalui website, desain, SEO, dan konten digital. Kami berharap setiap karya membawa manfaat dan keberkahan.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <SmoothScrollLink className="inline-flex min-h-12 items-center gap-3 border-2 border-black bg-black px-5 py-3 text-sm font-bold text-white shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition hover:-translate-y-1 hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] active:translate-x-1 active:translate-y-1 active:shadow-none" href="#work">
              Lihat kolaborasi kami <LuArrowDown className="h-4 w-4" aria-hidden="true" />
            </SmoothScrollLink>
            <span className="font-mono text-xs font-bold uppercase text-zinc-500">Tim kecil. Peran saling melengkapi.</span>
          </div>
          <LuAsterisk className="absolute -right-1 top-0 hidden h-10 w-10 rotate-12 sm:block lg:-right-8" aria-hidden="true" />
        </div>

        <div className="relative mx-auto w-full max-w-lg lg:ml-auto">
          <div className="absolute -right-4 -top-4 h-full w-full border-2 border-black" aria-hidden="true" />
          <div className="relative border-2 border-black bg-white p-3 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] sm:p-4">
            <div className="flex items-center justify-between border-b-2 border-black pb-3 font-mono text-[10px] font-bold uppercase">
              <span>Dari kebutuhan jadi karya</span>
              <div className="flex gap-1.5" aria-hidden="true"><span className="h-2.5 w-2.5 rounded-full border border-black" /><span className="h-2.5 w-2.5 rounded-full border border-black" /><span className="h-2.5 w-2.5 rounded-full border border-black" /></div>
            </div>
            <div className="relative mt-3 flex min-h-72 flex-col justify-between overflow-hidden border-2 border-black bg-[#f2f2ef] p-5 sm:min-h-80 sm:p-7">
              <div className="flex items-center justify-between font-mono text-[10px] font-bold uppercase">
                <span>Kontrakan / Studio</span>
                <LuMousePointer2 className="pointer-drift h-5 w-5" aria-hidden="true" />
              </div>
              <div className="relative z-10 py-8">
                <p className="font-mono text-xs font-bold uppercase">Dikerjakan dengan amanah</p>
                <p className="mt-3 max-w-xs text-4xl font-black leading-[0.94] sm:text-5xl">KARYA<br />YANG<br />BERMANFAAT.</p>
              </div>
              <div className="flex items-end justify-between">
                <div className="flex -space-x-2" aria-hidden="true">
                  <span className="h-9 w-9 rounded-full border-2 border-black bg-white" />
                  <span className="h-9 w-9 rounded-full border-2 border-black bg-zinc-300" />
                  <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-black bg-black text-white"><LuAsterisk className="h-5 w-5" /></span>
                </div>
                <span className="rotate-[-5deg] border-2 border-black bg-white px-3 py-2 font-mono text-[10px] font-bold uppercase">Saling melengkapi</span>
              </div>
              <span className="pulse-ring absolute -right-7 top-1/3 h-24 w-24 rounded-full border-2 border-black" aria-hidden="true" />
              <span className="pulse-ring pulse-ring-delay absolute -right-2 top-[38%] h-14 w-14 rounded-full border-2 border-black bg-white" aria-hidden="true" />
            </div>
            <div className="flex justify-between px-1 pt-3 font-mono text-[10px] font-bold uppercase">
              <span>Web / Desain / Konten</span><span>01 — 03</span>
            </div>
          </div>
          <span className="absolute -bottom-8 -left-5 rotate-[-7deg] border-2 border-black bg-white px-3 py-2 font-mono text-xs font-bold uppercase shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">Mari~berkolaborasi</span>
        </div>
      </section>
      </div>

      <ServicesStrip />

      <section id="work" className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-28 lg:px-10">
        <Reveal className="mb-10 flex flex-col justify-between gap-5 sm:mb-12 sm:flex-row sm:items-end">
          <div>
            <SectionLabel>Mitra dari beragam bidang</SectionLabel>
            <h2 className="text-4xl font-black sm:text-5xl">Ragam kolaborasi<span className="text-zinc-400">.</span></h2>
          </div>
          <p className="max-w-sm text-sm leading-6 text-zinc-600">Kami pernah mendampingi UMKM, biro perjalanan Haji dan Umrah, hingga pondok pesantren dalam kebutuhan visual dan digital.</p>
        </Reveal>
        <ProjectCarousel projects={projects} />
      </section>

      <section id="services" className="border-y-2 border-black bg-[#f2f2ef]">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-28 lg:px-10">
          <div className="mb-10 max-w-xl sm:mb-12">
            <SectionLabel>Keahlian tim kami</SectionLabel>
            <h2 className="text-4xl font-black leading-tight sm:text-5xl">Tim kecil.<br />Banyak cara membantu.</h2>
          </div>
          <Reveal>
            <ServicesShowcase />
          </Reveal>
        </div>
      </section>

      <section id="sector-solutions" aria-labelledby="sector-solutions-title" className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-28 lg:px-10">
        <Reveal className="mb-10 max-w-2xl sm:mb-12">
          <SectionLabel>Sesuai bidang Anda</SectionLabel>
          <h2 id="sector-solutions-title" className="text-4xl font-black leading-tight sm:text-5xl">Solusi untuk sektor Anda<span className="text-zinc-400">.</span></h2>
          <p className="mt-5 max-w-lg text-base leading-7 text-zinc-600">Setiap bidang punya kebutuhan yang berbeda. Pilih yang paling dekat dengan Anda sebagai bahan awal untuk berdiskusi.</p>
        </Reveal>
        <Reveal>
          <SectorSolutions />
        </Reveal>
      </section>

      <section id="studio" className="border-y-2 border-black bg-[#f2f2ef]">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20 lg:px-10">
          <Reveal>
            <SectionLabel>Berawal sekitar 2020</SectionLabel>
            <h2 className="text-4xl font-black leading-tight sm:text-5xl">Dari proyek iseng, tumbuh lewat karya.</h2>
            <a className="mt-7 inline-flex items-center gap-2 border-b-2 border-black pb-1 text-sm font-bold" href="#contact">
              Ceritakan rencana Anda <LuArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </Reveal>
          <Reveal delay={80}>
            <p className="text-lg leading-8 text-zinc-700">Kontrakan Production bermula sekitar 2020 sebagai proyek iseng yang kami kerjakan di sela pekerjaan kantor, kuliah, dan kesibukan sebagai desainer grafis. Dari waktu luang, tumbuh ruang untuk berkarya sekaligus mencari penghasilan tambahan.</p>
            <p className="mt-5 text-lg leading-8 text-zinc-700">Kini, kami bertiga berbagi peran sesuai keahlian: pengembangan website dan analisis SEO, desain grafis, serta pengarahan produksi foto dan video, editing, hingga menerbangkan drone. Kami pernah bekerja bersama UMKM, biro perjalanan Haji dan Umrah, hingga pondok pesantren, dengan kebutuhan dari logo dan identitas merek sampai website.</p>
            <p className="mt-5 text-lg leading-8 text-zinc-700">Dalam berkarya, kami berusaha menjunjung nilai-nilai Islam seperti amanah, kejujuran, dan saling menghargai. Kami berharap setiap kolaborasi membawa manfaat dan keberkahan bagi semua.</p>
            <div className="mt-8 grid gap-3 border-t-2 border-black pt-5 sm:grid-cols-2">
              {services.map(({ studioLabel }) => (
                <div key={studioLabel} className="flex items-start gap-2 text-sm font-semibold leading-6"><LuCheck className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" />{studioLabel}</div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section>
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24 lg:px-10">
          <div className="mb-10">
            <SectionLabel>Langkah kolaborasi</SectionLabel>
            <h2 className="text-4xl font-black sm:text-5xl">Berkarya dengan amanah<span className="text-zinc-400">.</span></h2>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {process.map(([number, title, description, tip], index) => (
              <Reveal key={number} delay={index * 80}>
                <article className="border-t-2 border-black pt-5">
                  <span className="font-mono text-xs font-bold">{number} / 03</span>
                  <h3 className="mt-5 text-xl font-black">{title}</h3>
                  <p className="mt-2 max-w-sm text-sm leading-6 text-zinc-600">{description}</p>
                  <details className="process-details group mt-5 border-2 border-black bg-white transition hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] open:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                    <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 py-2 text-sm font-bold [&::-webkit-details-marker]:hidden">
                      Yang bisa Anda siapkan
                      <LuPlus className="h-5 w-5 shrink-0 transition-transform duration-200 group-open:rotate-45" aria-hidden="true" />
                    </summary>
                    <p className="border-t-2 border-black p-4 text-sm leading-6 text-zinc-600">{tip}</p>
                  </details>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="need-builder" aria-labelledby="need-builder-title" className="border-y-2 border-black bg-[#f2f2ef]">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-28 lg:px-10">
          <div className="mb-10 max-w-2xl sm:mb-12">
            <SectionLabel>Mulai dari kebutuhan</SectionLabel>
            <h2 id="need-builder-title" tabIndex={-1} className="text-4xl outline-none font-black leading-tight sm:text-5xl">Pilih kebutuhan Anda<span className="text-zinc-400">.</span></h2>
            <p className="mt-5 max-w-lg text-base leading-7 text-zinc-600">Belum yakin harus mulai dari mana? Tidak apa-apa. Pilih yang paling mendekati, lalu kita bicarakan bersama.</p>
          </div>
          <Reveal>
            <NeedBuilder />
          </Reveal>
        </div>
      </section>

      <section id="faq" aria-labelledby="faq-title" className="mx-auto grid max-w-6xl gap-10 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16 lg:px-10">
        <Reveal>
          <SectionLabel>Sebelum mengobrol</SectionLabel>
          <h2 id="faq-title" className="text-4xl font-black leading-tight sm:text-5xl">Pertanyaan yang sering ditanyakan<span className="text-zinc-400">.</span></h2>
          <p className="mt-5 max-w-md text-base leading-7 text-zinc-600">Belum menemukan jawabannya? Tanyakan saja lewat WhatsApp, kami siap mendengarkan.</p>
        </Reveal>
        <Reveal delay={80}>
          <FaqSection />
        </Reveal>
      </section>

      <div className="relative isolate border-t-2 border-black bg-[#f2f2ef]">
      <StaticPills layout={contactPills} />
      <section id="contact" className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-28 lg:px-10">
        <Reveal>
          <div className="relative border-2 border-black bg-white p-7 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] sm:p-12 lg:p-16">
            <LuAsterisk className="absolute right-6 top-6 h-9 w-9 sm:right-10 sm:top-10" aria-hidden="true" />
            <SectionLabel>Setiap kolaborasi dimulai dari sini</SectionLabel>
            <h2 className="max-w-3xl text-4xl font-black leading-[1.02] sm:text-6xl">Ada kebutuhan digital?<br />Mari diskusikan bersama.</h2>
            <p className="mt-5 max-w-lg text-base leading-7 text-zinc-600">Ceritakan kebutuhan usaha atau lembaga Anda. Kami siap mendengarkan dan mencari bentuk kolaborasi yang sesuai, dengan harapan menjadi karya yang bermanfaat dan berkah.</p>
            <div className="mt-8 flex flex-wrap gap-4">
              <a className="inline-flex min-h-12 items-center gap-2 border-2 border-black bg-[#b8f28b] px-5 py-3 text-sm font-bold shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition hover:-translate-y-1 hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] active:translate-x-1 active:translate-y-1 active:shadow-none" href={buildWhatsappUrl()} target="_blank" rel="noopener noreferrer">
                <LuMessageCircle className="h-5 w-5" aria-hidden="true" /> Hubungi kami via WhatsApp <LuArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </Reveal>
      </section>
      </div>

      <footer className="border-t-2 border-black">
        <div className="mx-auto flex max-w-6xl flex-col gap-5 px-5 py-7 text-sm sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-10">
          <a href="#" aria-label="Beranda Kontrakan Production" className="inline-flex items-center">
            <Image
              src="/icon-long.jpg"
              alt="Logo Kontrakan Production"
              width={280}
              height={70}
              className="h-10 w-auto object-contain"
            />
          </a>
          <span className="text-zinc-600">Berkarya dengan amanah, berharap membawa keberkahan.</span>
          <SmoothScrollLink className="inline-flex items-center gap-1 font-bold" duration={700} href="#">Kembali ke atas <LuArrowUpRight className="h-4 w-4" aria-hidden="true" /></SmoothScrollLink>
        </div>
      </footer>
      </main>
    </>
  );
}
