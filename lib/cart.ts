"use client";

import { useSyncExternalStore } from "react";

export interface CartLine {
  id: string;
  qty: number;
  savedForLater?: boolean;
}

const KEY = "abby.cart.v1";
const listeners = new Set<() => void>();
let cache: CartLine[] | null = null;
const EMPTY: CartLine[] = [];

function read(): CartLine[] {
  if (cache) return cache;
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    cache = Array.isArray(parsed)
      ? parsed.filter((l): l is CartLine => typeof l?.id === "string" && Number.isFinite(l?.qty))
      : [];
  } catch {
    cache = [];
  }
  return cache;
}

function write(lines: CartLine[]) {
  cache = lines;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(lines));
  } catch {
    /* storage full or blocked (private mode): keep the in-memory cart */
  }
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null;
      cb();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function useCart() {
  const lines = useSyncExternalStore(subscribe, read, () => EMPTY);
  const active = lines.filter((l) => !l.savedForLater);
  return {
    lines,
    count: active.reduce((n, l) => n + l.qty, 0),
    add(id: string, qty = 1) {
      const cur = read();
      const hit = cur.find((l) => l.id === id && !l.savedForLater);
      write(
        hit
          ? cur.map((l) => (l === hit ? { ...l, qty: Math.min(l.qty + qty, 10) } : l))
          : [...cur.filter((l) => l.id !== id), { id, qty }],
      );
    },
    setQty(id: string, qty: number) {
      write(read().map((l) => (l.id === id ? { ...l, qty: Math.max(1, Math.min(qty, 10)) } : l)));
    },
    remove(id: string) {
      write(read().filter((l) => l.id !== id));
    },
    toggleSaved(id: string) {
      write(read().map((l) => (l.id === id ? { ...l, savedForLater: !l.savedForLater } : l)));
    },
  };
}
