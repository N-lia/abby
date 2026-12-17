import type { Metadata } from "next";
import Link from "next/link";
import { JetBrains_Mono, Schibsted_Grotesk, Source_Sans_3 } from "next/font/google";
import { categories } from "@/data/products";
import { store } from "@/lib/store";
import { CartCount, SearchBox } from "@/components/interactive";
import { MockNotice } from "@/components/product-bits";

// Schibsted Grotesk: a newspaper grotesque — dense, sturdy headings that read like a printed catalogue.
const schibsted = Schibsted_Grotesk({ subsets: ["latin"], variable: "--font-schibsted", display: "swap" });
// Source Sans 3: wide language support and calm, open shapes for long spec reading.
const sourceSans = Source_Sans_3({ subsets: ["latin"], variable: "--font-source-sans", display: "swap" });
// JetBrains Mono: tall x-height figures that stay distinct (1/l, 0/O) in model codes and prices.
const jetbrains = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "600"], variable: "--font-jetbrains", display: "swap" });

export const metadata: Metadata = {
  title: { default: "ABBY — household electronics (Concept B: Catalogue)", template: "%s — ABBY (Concept B)" },
  description: "Compare fridges, TVs and ACs by the numbers. Delivery cost and warranty shown before you pay.",
};

const BASE = "/concept-b";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`concept-b ${schibsted.variable} ${sourceSans.variable} ${jetbrains.variable} bg-paper text-ink font-body min-h-dvh flex flex-col`}>
      <a href="#main" className="skip-link">Skip to content</a>
      <MockNotice />
      <header className="sticky top-0 z-40 bg-paper">
        <div className="frame flex items-center gap-4 min-h-16 py-2">
          <Link href={BASE} className="font-head text-xl tracking-tight dim-hover min-h-[var(--tap)] flex items-center" aria-label="ABBY home">
            abby<span className="text-accent-ink">.</span>
          </Link>
          <div className="hidden md:block flex-1 max-w-xl">
            <SearchBox base={BASE} size="md" placeholder="Search by product, brand or model code" />
          </div>
          <nav aria-label="Account" className="ml-auto flex items-center gap-2 text-sm font-semibold">
            <Link href={`${BASE}#support`} className="dim-hover px-2 inline-flex items-center min-h-[var(--tap)]">Track order</Link>
            <Link href={`${BASE}#cart`} className="btn btn-secondary min-h-[var(--tap)] px-4">
              Cart <span className="bg-paper text-ink rounded-ctl px-2 num text-xs"><CartCount format="plain" /></span>
            </Link>
          </nav>
        </div>
        <nav aria-label="Categories" className="frame overflow-x-auto">
          <ul className="flex gap-6 text-sm whitespace-nowrap">
            {categories.map((c) => (
              <li key={c.id}>
                <Link href={`${BASE}#c-${c.id}`} className="dim-hover inline-flex items-center min-h-[var(--tap)]">{c.name}</Link>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <div id="main" className="flex-1">{children}</div>

      <footer className="mt-24 bg-inverse text-on-inverse" id="support">
        <div className="frame py-16 grid gap-12 lg:grid-cols-[1.2fr_2fr]">
          <div>
            <p className="font-head font-extrabold text-2xl leading-tight max-w-[18ch]">Questions before you buy? Ask a person.</p>
            <p className="mt-4 text-on-inverse-muted max-w-measure">
              We answer on WhatsApp during shop hours, usually within the hour [confirm]. Send a photo of the space and we will check the fit.
            </p>
            <a href={`https://wa.me/${store.whatsapp}`} className="btn btn-primary mt-6">Message us on WhatsApp</a>
          </div>
          <div className="grid gap-10 sm:grid-cols-3 text-sm">
            <section aria-labelledby="fb-shop">
              <h2 id="fb-shop" className="font-head text-base mb-3">Shop</h2>
              <ul className="grid">
                {categories.map((c) => (
                  <li key={c.id}><Link href={`${BASE}#c-${c.id}`} className="text-on-inverse-muted hover:text-on-inverse inline-flex min-h-[var(--tap)] items-center">{c.name}</Link></li>
                ))}
              </ul>
            </section>
            <section aria-labelledby="fb-help">
              <h2 id="fb-help" className="font-head text-base mb-3">Help</h2>
              <ul className="grid">
                {["Track an order", "Delivery areas and costs", "Returns", "Warranty claims", "Questions and answers", "About ABBY"].map((t) => (
                  <li key={t}><Link href={`${BASE}#support`} className="text-on-inverse-muted hover:text-on-inverse inline-flex min-h-[var(--tap)] items-center">{t}</Link></li>
                ))}
              </ul>
            </section>
            <section aria-labelledby="fb-visit">
              <h2 id="fb-visit" className="font-head text-base mb-3">Visit or call</h2>
              <address className="not-italic grid gap-2 text-on-inverse-muted">
                <span>{store.address}</span>
                <span>{store.hours}</span>
                <a className="link text-on-inverse" href={store.phoneHref}>{store.phone}</a>
                <a className="link text-on-inverse" href={`mailto:${store.email}`}>{store.email}</a>
              </address>
            </section>
          </div>
        </div>
        <div className="frame py-6 flex flex-wrap justify-between gap-2 text-xs text-on-inverse-muted">
          <p>© {new Date().getFullYear()} {store.legalName}</p>
          <p>Pay by card, bank transfer or USSD through Paystack, or pay on delivery in Lagos [confirm].</p>
        </div>
      </footer>
    </div>
  );
}
