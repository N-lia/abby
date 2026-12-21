import Link from "next/link";
import { categories, categoryGroups } from "@/data/products";
import { store, waLink } from "@/lib/store";
import { StyleSwitch } from "../StyleSwitch";

const help = [
  { href: "/track", label: "Track an order" },
  { href: "/support#delivery", label: "Delivery" },
  { href: "/support#returns", label: "Returns" },
  { href: "/support#warranty", label: "Warranty" },
  { href: "/about", label: "About ABBY" },
  { href: "/credits", label: "Photo credits" },
];
const link = "tap text-soft hover:text-ink transition-colors duration-[var(--dur-fast)]";

export function StudioFooter() {
  return (
    <footer className="section frame pb-6">
      <div className="bg-mint rounded-card px-6 py-10 sm:px-10 grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <section aria-labelledby="sf-talk" className="grid gap-4 content-start">
          <p className="logo text-ink">abby</p>
          <h2 id="sf-talk" className="text-lg max-w-[22ch]">Home appliances and gadgets, delivered with a warranty.</h2>
          <div className="flex flex-wrap gap-2">
            <a className="btn btn-primary btn-sm" href={waLink("Hello ABBY, I need help choosing.")}>WhatsApp us</a>
            <a className="btn btn-outline btn-sm" href={store.phoneHref}>Call {store.phone}</a>
          </div>
        </section>
        {categoryGroups.map((g) => (
          <nav key={g.id} aria-labelledby={`sf-${g.id}`} className="text-sm">
            <h2 id={`sf-${g.id}`} className="text-md mb-2">{g.name}</h2>
            <ul className="grid">
              {categories.filter((c) => c.group === g.id).map((c) => (
                <li key={c.id}><Link className={link} href={`/c/${c.id}`}>{c.name}</Link></li>
              ))}
            </ul>
          </nav>
        ))}
        <nav aria-labelledby="sf-help" className="text-sm">
          <h2 id="sf-help" className="text-md mb-2">Help</h2>
          <ul className="grid">
            {help.map((h) => <li key={h.href}><Link className={link} href={h.href}>{h.label}</Link></li>)}
          </ul>
        </nav>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 pt-5 px-2 text-xs text-soft">
        <p>© {new Date().getFullYear()} {store.legalName}. Prices in naira (₦), VAT included [confirm]. {store.address}.</p>
        <StyleSwitch />
      </div>
    </footer>
  );
}
