"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { categories, categoryGroups } from "@/data/products";
import { store, waLink } from "@/lib/store";
import { CategoryIcon } from "./ApplianceArt";
import { CartLink, SearchBox } from "./client";

const secondary = [
  { href: "/support", label: "Help" },
  { href: "/track", label: "Track order" },
  { href: "/account", label: "Account" },
];

export function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  // Close on route change; lock scroll + Escape while open.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panel.current?.querySelector<HTMLElement>("a,button,input")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const current = (href: string) => (path === href || path.startsWith(`${href}/`) ? "page" : undefined);

  return (
    <>
      <header className="sticky top-0 z-40 bg-canvas">
        <div className="frame flex items-center gap-3 sm:gap-6 min-h-[var(--header-h)]">
          <Link href="/" className="logo tap shrink-0" aria-label="abby, home">
            abby
          </Link>
          <div className="hidden lg:block flex-1 max-w-2xl">
            <SearchBox />
          </div>
          <nav aria-label="Account and help" className="ml-auto flex items-center gap-1 sm:gap-2">
            {secondary.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                aria-current={current(l.href)}
                className="hidden lg:inline-flex tap px-3 rounded-pill strong text-sm hover:bg-mint aria-[current=page]:bg-mint aria-[current=page]:text-brand transition-colors duration-[var(--dur-fast)]"
              >
                {l.label}
              </Link>
            ))}
            <CartLink />
            <button
              ref={toggle}
              type="button"
              className="lg:hidden btn btn-soft btn-sm"
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((o) => !o)}
            >
              {open ? "Close" : "Menu"}
            </button>
          </nav>
        </div>
        {/* Phones: search always visible under the bar */}
        <div className={`lg:hidden frame pb-3 ${path === "/" ? "hidden" : ""}`}>
          <SearchBox />
        </div>
      </header>

      <nav aria-label="Categories" className="frame">
        <ul className="scroll-row lg:flex-wrap lg:overflow-visible lg:gap-2">
          {categories.map((c) => {
            const href = `/c/${c.id}`;
            return (
              <li key={c.id}>
                <Link href={href} aria-current={current(href)} className="chip">
                  <span className="chip-icon lg:hidden"><CategoryIcon category={c.id} className="size-4" /></span>
                  {c.name}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {open && (
        <div
          id="mobile-menu"
          ref={panel}
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className="lg:hidden fixed inset-x-0 bottom-0 top-[var(--header-h)] z-50 bg-canvas overflow-y-auto fade-in"
        >
          <div className="frame py-5 grid gap-6">
            <nav aria-label="Categories (menu)" className="grid gap-5">
              {categoryGroups.map((g) => (
                <div key={g.id} className="grid gap-2">
                  <h2 className="text-md">{g.name}</h2>
                  <ul className="grid grid-cols-2 gap-2">
                    {categories.filter((c) => c.group === g.id).map((c) => (
                      <li key={c.id}>
                        <Link href={`/c/${c.id}`} aria-current={current(`/c/${c.id}`)} className="chip w-full whitespace-normal">
                          <span className="chip-icon"><CategoryIcon category={c.id} className="size-4" /></span>
                          {c.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
            <ul className="card grid py-3">
              {[...secondary, { href: "/compare", label: "Compare products" }, { href: "/about", label: "About ABBY" }].map((l) => (
                <li key={l.href}>
                  <Link href={l.href} aria-current={current(l.href)} className="tap w-full text-md strong aria-[current=page]:text-brand">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="card-brand grid gap-3">
              <p className="text-lg font-display strong">Not sure? Ask us.</p>
              <a className="btn btn-primary" href={waLink("Hello ABBY, I need help choosing.")} target="_blank" rel="noopener noreferrer">
                Chat on WhatsApp
              </a>
              <a className="link justify-self-start" href={store.phoneHref}>Call {store.phone}</a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
