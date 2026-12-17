import type { Metadata } from "next";
import Link from "next/link";
import { Barlow_Semi_Condensed, Public_Sans, Red_Hat_Mono } from "next/font/google";
import { categories } from "@/data/products";
import { store } from "@/lib/store";
import { CartCount } from "@/components/interactive";
import { MockNotice } from "@/components/product-bits";

// Barlow Semi Condensed: drawn from road and rail signage; reads like showroom aisle signs.
const barlow = Barlow_Semi_Condensed({ subsets: ["latin"], weight: ["600", "700"], variable: "--font-barlow-sc", display: "swap" });
// Public Sans: a neutral, open body face built for government services; plain and dependable.
const publicSans = Public_Sans({ subsets: ["latin"], variable: "--font-public-sans", display: "swap" });
// Red Hat Mono: soft, wide monospace that looks engraved on the dark metal plate.
const redHatMono = Red_Hat_Mono({ subsets: ["latin"], variable: "--font-redhat-mono", display: "swap" });

export const metadata: Metadata = {
  title: { default: "ABBY — household electronics (Concept C: Showroom Floor)", template: "%s — ABBY (Concept C)" },
  description: "Household electronics from a real Lagos showroom, with delivery and warranty spelled out.",
};

const BASE = "/concept-c";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`concept-c ${barlow.variable} ${publicSans.variable} ${redHatMono.variable} bg-paper text-ink font-body min-h-dvh flex flex-col`}>
      <a href="#main" className="skip-link">Skip to content</a>
      <MockNotice />
      <header className="sticky top-0 z-40 bg-inverse text-on-inverse">
        <div className="frame flex items-center justify-between gap-4 min-h-16">
          <Link href={BASE} className="font-head text-2xl tracking-wide dim-hover min-h-[var(--tap)] flex items-center" aria-label="ABBY home">
            ABBY
          </Link>
          <nav aria-label="Categories" className="hidden lg:block">
            <ul className="flex gap-6 text-sm">
              {categories.slice(0, 6).map((c) => (
                <li key={c.id}>
                  <Link href={`${BASE}#c-${c.id}`} className="dim-hover inline-flex items-center min-h-[var(--tap)]">{c.name}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex items-center gap-3 text-sm">
            <a href={`https://wa.me/${store.whatsapp}`} className="dim-hover hidden sm:inline-flex items-center min-h-[var(--tap)]">WhatsApp us</a>
            <Link href={`${BASE}#cart`} className="btn btn-primary px-4">
              <CartCount />
            </Link>
          </div>
        </div>
      </header>

      <div id="main" className="flex-1">{children}</div>

      <footer className="mt-24 bg-inverse text-on-inverse rounded-t-[var(--radius-surface)]" id="support">
        <div className="frame py-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 text-sm">
          <section aria-labelledby="fc-visit" className="lg:col-span-1">
            <h2 id="fc-visit" className="font-head text-xl mb-3">Come and see it working</h2>
            <p className="text-on-inverse-muted">
              Every fridge and AC on this site is on our floor. Switch it on, open the doors, measure it.
            </p>
            <address className="not-italic mt-4 grid gap-1">
              <span>{store.address}</span>
              <span className="text-on-inverse-muted">{store.hours}</span>
            </address>
          </section>
          <section aria-labelledby="fc-shop">
            <h2 id="fc-shop" className="font-head text-lg mb-3">Shop</h2>
            <ul className="grid">
              {categories.map((c) => (
                <li key={c.id}><Link href={`${BASE}#c-${c.id}`} className="text-on-inverse-muted hover:text-on-inverse inline-flex min-h-[var(--tap)] items-center">{c.name}</Link></li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="fc-help">
            <h2 id="fc-help" className="font-head text-lg mb-3">After you buy</h2>
            <ul className="grid">
              {["Track an order", "Delivery areas and costs", "Returns", "Warranty claims", "Questions and answers", "About ABBY"].map((t) => (
                <li key={t}><Link href={`${BASE}#support`} className="text-on-inverse-muted hover:text-on-inverse inline-flex min-h-[var(--tap)] items-center">{t}</Link></li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="fc-talk">
            <h2 id="fc-talk" className="font-head text-lg mb-3">Talk to us</h2>
            <ul className="grid">
              <li><a className="link inline-flex min-h-[var(--tap)] items-center" href={store.phoneHref}>Call {store.phone}</a></li>
              <li><a className="link inline-flex min-h-[var(--tap)] items-center" href={`https://wa.me/${store.whatsapp}`}>WhatsApp {store.whatsappDisplay}</a></li>
              <li><a className="link inline-flex min-h-[var(--tap)] items-center" href={`mailto:${store.email}`}>{store.email}</a></li>
            </ul>
          </section>
        </div>
        <div className="frame pb-8 flex flex-wrap justify-between gap-2 text-xs text-on-inverse-muted">
          <p>© {new Date().getFullYear()} {store.legalName}</p>
          <p>Secure payment through Paystack. Pay on delivery available in Lagos [confirm].</p>
        </div>
      </footer>
    </div>
  );
}
