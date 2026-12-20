"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { categories } from "@/data/products";
import { store } from "@/lib/store";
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
    <header className="sticky top-0 z-40 bg-paper">
      <div className="frame swiss items-center min-h-[var(--header-h)]">
        <Link
          href="/"
          className="col-span-2 lg:col-span-2 text-xl tracking-display leading-none strong tap"
          style={{ fontVariationSettings: '"wdth" var(--wdth-display)' }}
          aria-label="ABBY, home"
        >
          ABBY
        </Link>
        <div className="hidden lg:block lg:col-start-3 lg:col-span-5">
          <SearchBox />
        </div>
        <nav aria-label="Account and help" className="col-span-2 lg:col-span-5 flex justify-end items-center gap-5 text-sm">
          {secondary.map((l) => (
            <Link key={l.href} href={l.href} aria-current={current(l.href)} className="hidden lg:inline-flex tap dim-hover aria-[current=page]:underline underline-offset-4 decoration-[length:var(--underline-thickness)]">
              {l.label}
            </Link>
          ))}
          <CartLink />
          <button
            ref={toggle}
            type="button"
            className="lg:hidden tap strong"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((o) => !o)}
          >
            {open ? "Close" : "Menu"}
          </button>
        </nav>
      </div>

      <nav aria-label="Categories" className="hidden lg:block frame">
        <ul className="flex flex-wrap gap-x-6 text-sm">
          {categories.map((c) => {
            const href = `/c/${c.id}`;
            return (
              <li key={c.id}>
                <Link
                  href={href}
                  aria-current={current(href)}
                  className="tap dim-hover aria-[current=page]:text-accent aria-[current=page]:strong"
                >
                  {c.name}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Mobile: search always visible under the bar */}
      <div className="lg:hidden frame pb-2">
        <SearchBox />
      </div>

      {open && (
        <div
          id="mobile-menu"
          ref={panel}
          className="lg:hidden fixed inset-x-0 bottom-0 top-[var(--header-h)] z-50 bg-paper overflow-y-auto fade-in"
        >
          <div className="frame py-6 grid gap-8">
            <nav aria-label="Categories (menu)">
              <ul className="grid">
                {categories.map((c) => (
                  <li key={c.id}>
                    <Link href={`/c/${c.id}`} aria-current={current(`/c/${c.id}`)} className="tap w-full text-xl tracking-heading aria-[current=page]:text-accent">
                      {c.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <ul className="grid text-md">
              {[...secondary, { href: "/compare", label: "Compare" }, { href: "/about", label: "About ABBY" }].map((l) => (
                <li key={l.href}>
                  <Link href={l.href} aria-current={current(l.href)} className="tap w-full">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
            <p className="text-sm">
              <a className="link" href={store.phoneHref}>Call {store.phone}</a>
              <br />
              <a className="link" href={`https://wa.me/${store.whatsapp}`}>WhatsApp {store.whatsappDisplay}</a>
            </p>
          </div>
        </div>
      )}
    </header>
  );
}
