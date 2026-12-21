import Link from "next/link";
import { categories, categoryGroups } from "@/data/products";
import { store, waLink } from "@/lib/store";
import { StyleSwitch } from "../StyleSwitch";
import { WhatsAppIcon } from "../icons";
import { BackToTop } from "./BackToTop";

const help = [
  { href: "/track", label: "Track an order" },
  { href: "/support#delivery", label: "Delivery areas and costs" },
  { href: "/support#returns", label: "Returns" },
  { href: "/support#warranty", label: "Warranty claims" },
  { href: "/support#questions", label: "Questions and answers" },
];
const about = [
  { href: "/about", label: "About ABBY" },
  { href: "/deals", label: "Today’s deals" },
  { href: "/compare", label: "Compare products" },
  { href: "/credits", label: "Photo credits" },
];

const linkCls = "tap text-on-brand-soft hover:text-on-brand transition-colors duration-[var(--dur-fast)]";

export function MarketFooter() {
  return (
    <footer className="section on-brand bg-brand text-on-brand [--focus:var(--focus-on-brand)]">
      <BackToTop />
      <div className="frame grid gap-10 pt-10 pb-8 sm:grid-cols-2 lg:grid-cols-5">
        {categoryGroups.map((g) => (
          <nav key={g.id} aria-labelledby={`f-${g.id}`} className="text-sm">
            <h2 id={`f-${g.id}`} className="text-md mb-2">{g.name}</h2>
            <ul className="grid">
              {categories.filter((c) => c.group === g.id).map((c) => (
                <li key={c.id}><Link className={linkCls} href={`/c/${c.id}`}>{c.name}</Link></li>
              ))}
            </ul>
          </nav>
        ))}
        <nav aria-labelledby="f-help" className="text-sm">
          <h2 id="f-help" className="text-md mb-2">Let us help you</h2>
          <ul className="grid">
            {help.map((h) => <li key={h.href}><Link className={linkCls} href={h.href}>{h.label}</Link></li>)}
          </ul>
        </nav>
        <nav aria-labelledby="f-about" className="text-sm">
          <h2 id="f-about" className="text-md mb-2">ABBY</h2>
          <ul className="grid">
            {about.map((h) => <li key={h.href}><Link className={linkCls} href={h.href}>{h.label}</Link></li>)}
          </ul>
        </nav>
        <section aria-labelledby="f-order" className="text-sm grid gap-3 content-start">
          <h2 id="f-order" className="text-md">Order by phone</h2>
          <p className="text-on-brand-soft">{store.hours}</p>
          <a className="btn btn-primary btn-sm gap-2 justify-self-start" href={waLink("Hello ABBY, I’d like to order.")}>
            <WhatsAppIcon />
            WhatsApp us
          </a>
          <a className="btn btn-sm text-on-brand shadow-[inset_0_0_0_var(--field-width)_var(--on-brand)] justify-self-start" href={store.phoneHref}>
            Call {store.phone}
          </a>
          <address className="not-italic text-on-brand-soft">{store.address}</address>
        </section>
      </div>
      <div className="bg-brand-raised">
        <div className="frame flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-6 text-xs text-on-brand-soft">
          <p className="logo text-lg">abby</p>
          <p>© {new Date().getFullYear()} {store.legalName}. Prices in naira (₦), VAT included [confirm].</p>
          <StyleSwitch />
        </div>
      </div>
    </footer>
  );
}
