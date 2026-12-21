"use client";

import Link from "next/link";
import { IconCheck } from "@tabler/icons-react";
import { useEffect } from "react";
import { hideToast, holdToast, useToast } from "@/lib/toast";

export function Toaster() {
  const t = useToast();
  useEffect(() => {
    if (!t) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && hideToast();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [t]);

  return (
    <div role="status" aria-live="polite" className="toaster fixed z-50 inset-x-0 bottom-0 p-3 sm:p-5 pointer-events-none flex justify-center sm:justify-end">
      {t && (
        <div
          key={t.id}
          className="pointer-events-auto card-brand !p-4 sm:!p-5 shadow-float w-full max-w-md grid gap-3 fade-in"
          onMouseEnter={holdToast}
          onFocus={holdToast}
        >
          <div className="grid gap-1">
            <p className="font-display strong text-md flex items-center gap-2">
              <span className="grid place-items-center size-6 rounded-pill bg-sun text-on-sun"><IconCheck aria-hidden="true" className="size-4" stroke={3} /></span>
              {t.title}
            </p>
            {t.text && <p className="soft text-sm">{t.text}</p>}
          </div>
          <div className="flex flex-wrap gap-2">
            {t.action && (
              <Link className="btn btn-primary btn-sm" href={t.action.href} onClick={hideToast}>
                {t.action.label}
              </Link>
            )}
            <button type="button" className="btn btn-outline btn-sm" onClick={hideToast}>
              Keep shopping
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
