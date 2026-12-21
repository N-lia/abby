"use client";

import { useRef } from "react";
import { IconChevronLeft, IconChevronRight } from "@tabler/icons-react";

/** Horizontal product rail with scroll buttons (buttons hidden on touch-size screens, where you swipe). */
export function Rail({ label, children }: { label: string; children: React.ReactNode[] }) {
  const ref = useRef<HTMLUListElement>(null);
  const move = (dir: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: reduce ? "auto" : "smooth" });
  };
  return (
    <div className="relative">
      <ul ref={ref} className="scroll-row !gap-3 !pb-2 items-stretch" aria-label={label}>
        {children.map((c, i) => (
          <li key={i} className="w-[46%] sm:w-[31%] lg:w-[19%] xl:w-[15.6%]">{c}</li>
        ))}
      </ul>
      <button type="button" onClick={() => move(-1)} aria-label={`Scroll ${label} back`}
        className="hidden lg:grid place-items-center absolute -left-4 top-1/3 size-11 rounded-pill bg-paper shadow-float hover:bg-mint">
        <IconChevronLeft aria-hidden="true" className="size-6" stroke={2} />
      </button>
      <button type="button" onClick={() => move(1)} aria-label={`Scroll ${label} forward`}
        className="hidden lg:grid place-items-center absolute -right-4 top-1/3 size-11 rounded-pill bg-paper shadow-float hover:bg-mint">
        <IconChevronRight aria-hidden="true" className="size-6" stroke={2} />
      </button>
    </div>
  );
}
