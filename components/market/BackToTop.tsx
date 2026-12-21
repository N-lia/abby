"use client";

export function BackToTop() {
  return (
    <button
      type="button"
      className="w-full min-h-12 bg-brand-raised text-on-brand strong text-sm hover:underline underline-offset-4"
      onClick={() => {
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
        document.getElementById("main")?.focus({ preventScroll: true });
      }}
    >
      Back to top
    </button>
  );
}
