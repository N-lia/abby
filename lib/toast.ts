"use client";

import { useSyncExternalStore } from "react";

/** One toast at a time, shown by <Toaster /> in the root layout. */
export type Toast = { id: number; title: string; text?: string; action?: { href: string; label: string } };

let current: Toast | null = null;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());
let timer: ReturnType<typeof setTimeout> | undefined;

export function showToast(t: Omit<Toast, "id">) {
  current = { ...t, id: Date.now() };
  clearTimeout(timer);
  timer = setTimeout(hideToast, 6000);
  emit();
}

export function hideToast() {
  clearTimeout(timer);
  current = null;
  emit();
}

/** Keep the toast up while the pointer or keyboard focus is on it. */
export function holdToast() {
  clearTimeout(timer);
}

export function useToast() {
  return useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => current,
    () => null,
  );
}
