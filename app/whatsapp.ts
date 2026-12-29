export const whatsappNumber = "6281290158831";

export const defaultWhatsappMessage =
  "Halo Kontrakan Production, saya ingin berdiskusi tentang kebutuhan digital.";

export function buildProjectMessage({ name, type }: { name: string; type: string }) {
  return `Halo Kontrakan Production, saya melihat proyek ${name} (${type}) dan ingin berdiskusi tentang kebutuhan serupa.`;
}

export function buildWhatsappUrl(message: string = defaultWhatsappMessage) {
  return `https://wa.me/${whatsappNumber}/?text=${encodeURIComponent(message)}`;
}
