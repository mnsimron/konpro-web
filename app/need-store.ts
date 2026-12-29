import { useSyncExternalStore } from "react";

// `intro` completes the sentence "saya dari …" in the WhatsApp message.
export const businessTypes = [
  { label: "UMKM", intro: "UMKM" },
  { label: "Travel Haji/Umrah", intro: "travel Haji/Umrah" },
  { label: "Pondok Pesantren", intro: "pondok pesantren" },
  { label: "Lainnya", intro: null },
] as const;

export type BusinessLabel = (typeof businessTypes)[number]["label"];

// Choices made for the need builder. Kept outside React so that #services, the sector
// tabs and the builder can share them while everything between stays a Server Component.
const emptySelection: readonly string[] = [];
let selectedTitles = emptySelection;
let selectedBusiness: BusinessLabel | null = null;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function toggleSelectedService(title: string) {
  selectedTitles = selectedTitles.includes(title)
    ? selectedTitles.filter((item) => item !== title)
    : [...selectedTitles, title];
  listeners.forEach((listener) => listener());
}

export function selectBusinessType(label: BusinessLabel) {
  selectedBusiness = label;
  listeners.forEach((listener) => listener());
}

export function useSelectedBusiness() {
  return useSyncExternalStore(
    subscribe,
    () => selectedBusiness,
    () => null,
  );
}

export function useSelectedServices() {
  return useSyncExternalStore(
    subscribe,
    () => selectedTitles,
    () => emptySelection,
  );
}
