import { useSyncExternalStore } from "react";

// Services picked for the need builder. Kept outside React so that #services and
// the builder can share it while everything between them stays a Server Component.
const emptySelection: readonly string[] = [];
let selectedTitles = emptySelection;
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

export function useSelectedServices() {
  return useSyncExternalStore(
    subscribe,
    () => selectedTitles,
    () => emptySelection,
  );
}
