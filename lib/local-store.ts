"use client";

import { useSyncExternalStore } from "react";

/**
 * A tiny persisted store on localStorage. Every read/write is wrapped in
 * try/catch (private mode, quota, blocked storage) and falls back to memory.
 * `useValue()` returns `undefined` until hydrated, so pages can show a loading
 * state instead of flashing an empty state.
 */
export function createLocalStore<T>(key: string, fallback: T, validate: (v: unknown) => v is T) {
  const listeners = new Set<() => void>();
  let cache: T | undefined;

  function read(): T {
    if (cache !== undefined) return cache;
    try {
      const raw = window.localStorage.getItem(key);
      const parsed: unknown = raw ? JSON.parse(raw) : fallback;
      cache = validate(parsed) ? parsed : fallback;
    } catch {
      cache = fallback;
    }
    return cache;
  }

  function write(next: T) {
    cache = next;
    try {
      window.localStorage.setItem(key, JSON.stringify(next));
    } catch {
      /* keep in memory */
    }
    listeners.forEach((l) => l());
  }

  function subscribe(cb: () => void) {
    listeners.add(cb);
    const onStorage = (e: StorageEvent) => {
      if (e.key === key) {
        cache = undefined;
        cb();
      }
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(cb);
      window.removeEventListener("storage", onStorage);
    };
  }

  return {
    read,
    write,
    update(fn: (cur: T) => T) {
      write(fn(read()));
    },
    useValue(): T | undefined {
      return useSyncExternalStore(subscribe, read, () => undefined);
    },
  };
}

export const isArrayOf =
  <T,>(check: (x: unknown) => boolean) =>
  (v: unknown): v is T[] =>
    Array.isArray(v) && v.every(check);

export const isObj = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null;
