export const whatsappNumber = "6281290158831";

export const defaultWhatsappMessage =
  "Halo Kontrakan Production, saya ingin berdiskusi tentang kebutuhan digital.";

export function buildWhatsappUrl(message: string = defaultWhatsappMessage) {
  return `https://wa.me/${whatsappNumber}/?text=${encodeURIComponent(message)}`;
}
