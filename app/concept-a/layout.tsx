import type { Metadata } from "next";
import Link from "next/link";
import { Archivo, Atkinson_Hyperlegible_Next, IBM_Plex_Mono } from "next/font/google";
import { categories } from "@/data/products";
import { store } from "@/lib/store";
import { CartCount } from "@/components/interactive";
import { MockNotice } from "@/components/product-bits";

// Archivo: grotesque with a width axis; stretched + uppercase it reads like stamped label type.
const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo", display: "swap" });
// Atkinson Hyperlegible Next: designed for low-vision legibility; survives small, cheap screens.
const atkinson = Atkinson_Hyperlegible_Next({ subsets: ["latin"], variable: "--font-atkinson", display: "swap", adjustFontFallback: false, fallback: ["system-ui", "sans-serif"] });
// IBM Plex Mono: engineered, tabular figures for prices and the rating plate.
const plexMono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "600"], variable: "--font-plex-mono", display: "swap" });

export const metadata: Metadata = {
  title: { default: "ABBY — household electronics (Concept A: Rating Plate)", template: "%s — ABBY (Concept A)" },
  description: "Fridges, freezers, TVs, ACs and more, with delivery and warranty spelled out.",
};

const BASE = "/concept-a";
const nav = categories.slice(0, 6);

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`concept-a ${archivo.variable} ${atkinson.variable} ${plexMono.variable} bg-paper text-ink font-body min-h-dvh flex flex-col`}>
      <a href="#main" className="skip-link">Skip to content</a>
      <MockNotice />
      <header className="sticky top-0 z-40 bg-paper">
        <div className="frame flex items-center justify-between gap-4 min-h-14">
          <Link href={BASE} className="font-head text-lg uppercase tracking-tight dim-hover min-h-[var(--tap)] flex items-center" aria-label="ABBY home">
            ABBY
          </Link>
          <nav aria-label="Categories" className="hidden lg:block">
            <ul className="flex gap-x-1 text-sm uppercase">
              {nav.map((c, i) => (
                <li key={c.id}>
                  <Link href={`${BASE}#c-${c.id}`} className="dim-hover inline-flex items-center min-h-[var(--tap)]">
                    {c.name}{i < nav.length - 1 ? "," : ""}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex items-center gap-4 text-sm uppercase">
            <Link href={`${BASE}#support`} className="dim-hover hidden sm:inline-flex items-center min-h-[var(--tap)]">Help</Link>
            <Link href={`${BASE}#cart`} className="dim-hover inline-flex items-center min-h-[var(--tap)]"><CartCount /></Link>
          </div>
        </div>
      </header>

      <div id="main" className="flex-1">{children}</div>

      <footer className="mt-24 pt-12 bg-paper" id="support">
        <div className="frame grid gap-10 sm:grid-cols-2 lg:grid-cols-4 text-sm">
          <section aria-labelledby="fa-shop">
            <h2 id="fa-shop" className="text-sm uppercase mb-3">Shop</h2>
            <ul className="grid gap-1">
              {categories.map((c) => (
                <li key={c.id}><Link href={`${BASE}#c-${c.id}`} className="dim-hover inline-flex min-h-[var(--tap)] items-center">{c.name}</Link></li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="fa-help">
            <h2 id="fa-help" className="text-sm uppercase mb-3">Help</h2>
            <ul className="grid gap-1">
              {["Track an order", "Delivery areas and costs", "Returns", "Warranty claims", "Questions and answers"].map((t) => (
                <li key={t}><Link href={`${BASE}#support`} className="dim-hover inline-flex min-h-[var(--tap)] items-center">{t}</Link></li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="fa-visit">
            <h2 id="fa-visit" className="text-sm uppercase mb-3">Visit the shop</h2>
            <address className="not-italic grid gap-1">
              <span>{store.address}</span>
              <span>{store.hours}</span>
            </address>
          </section>
          <section aria-labelledby="fa-talk">
            <h2 id="fa-talk" className="text-sm uppercase mb-3">Talk to us</h2>
            <ul className="grid gap-1">
              <li><a className="link inline-flex min-h-[var(--tap)] items-center" href={store.phoneHref}>Call {store.phone}</a></li>
              <li><a className="link inline-flex min-h-[var(--tap)] items-center" href={`https://wa.me/${store.whatsapp}`}>WhatsApp {store.whatsappDisplay}</a></li>
              <li><a className="link inline-flex min-h-[var(--tap)] items-center" href={`mailto:${store.email}`}>{store.email}</a></li>
            </ul>
          </section>
        </div>
        <div className="frame mt-12 flex flex-wrap justify-between gap-2 text-xs text-ink-muted">
          <p>© {new Date().getFullYear()} {store.legalName}. Payments by Paystack.</p>
          <p className="num">Prices in naira (₦), VAT included [confirm].</p>
        </div>
        <p aria-hidden="true" className="font-head uppercase text-mega leading-[0.8] tracking-tight overflow-hidden select-none mt-6 -mb-[0.08em] px-[var(--page-gutter)]">
          ABBY
        </p>
      </footer>
    </div>
  );
}
