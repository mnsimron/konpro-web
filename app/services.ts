import { LuAsterisk, LuCode, LuPencilRuler, LuWorkflow } from "react-icons/lu";
import type { IconType } from "react-icons";
import type { ServiceSceneId } from "./service-scenes";

export type Service = {
  title: string;
  description: string;
  stripLabel: string;
  studioLabel: string;
  icon: IconType;
  /** Illustration in the #services stage. */
  scene: ServiceSceneId;
};

// Single source for service names: hero strip, #services, #studio, the need builder and the JSON-LD.
export const services: Service[] = [
  {
    title: "Website & SEO",
    description: "Pengembangan website dan analisis SEO sesuai kebutuhan bisnis.",
    stripLabel: "Website & SEO",
    studioLabel: "Pengembangan website dan analisis SEO",
    icon: LuCode,
    scene: "website",
  },
  {
    title: "Desain grafis & identitas merek",
    description: "Logo dan materi visual yang membantu usaha tampil konsisten.",
    stripLabel: "Logo & identitas merek",
    studioLabel: "Desain grafis, logo, dan identitas merek",
    icon: LuAsterisk,
    scene: "design",
  },
  {
    title: "Konten media sosial",
    description: "Konten untuk memperkenalkan layanan dan cerita usaha di media sosial.",
    stripLabel: "Konten media sosial",
    studioLabel: "Konten media sosial untuk beragam kebutuhan",
    icon: LuPencilRuler,
    scene: "content",
  },
  {
    title: "Foto, video & drone",
    description: "Produksi visual dari pengarahan hingga pengambilan gambar dan editing.",
    stripLabel: "Foto, video & drone",
    studioLabel: "Produksi foto/video, editing, dan drone",
    icon: LuWorkflow,
    scene: "photo",
  },
];
