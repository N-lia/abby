import Link from "next/link";
import { categories, categoryGroups } from "@/data/products";
import { store } from "@/lib/store";
import { StyleSwitch } from "./StyleSwitch";

const help = [
  { href: "/track", label: "Track an order" },
  { href: "/support#delivery", label: "Delivery areas and costs" },
  { href: "/support#returns", label: "Returns" },
  { href: "/support#warranty", label: "Warranty claims" },
  { href: "/support#questions", label: "Questions and answers" },
  { href: "/about", label: "About ABBY" },
];

export function Footer() {
  return (
    <footer className="section on-brand bg-brand text-on-brand rounded-t-[calc(var(--radius-card)*1.5)] [--focus:var(--focus-on-brand)]">
      <div className="frame grid gap-10 pt-12 pb-8 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr_1.1fr]">
        <section aria-labelledby="f-talk" className="grid gap-4 content-start">
          <p className="logo">abby</p>
          <h2 id="f-talk" className="text-lg max-w-[20ch]">Home appliances and gadgets, delivered with a warranty.</h2>
          <ul className="flex flex-wrap gap-2">
            <li><a className="btn btn-primary btn-sm" href={`https://wa.me/${store.whatsapp}`}>WhatsApp us</a></li>
            <li><a className="btn btn-sm text-on-brand shadow-[inset_0_0_0_var(--field-width)_var(--on-brand)]" href={store.phoneHref}>Call {store.phone}</a></li>
            <li><a className="btn btn-sm text-on-brand shadow-[inset_0_0_0_var(--field-width)_var(--on-brand)]" href={`mailto:${store.email}`}>Email us</a></li>
          </ul>
        </section>
        {categoryGroups.map((g) => (
          <nav key={g.id} aria-labelledby={`f-${g.id}`} className="text-sm">
            <h2 id={`f-${g.id}`} className="text-md mb-2">{g.name}</h2>
            <ul className="grid">
              {categories.filter((c) => c.group === g.id).map((c) => (
                <li key={c.id}><Link className="tap text-on-brand-soft hover:text-on-brand transition-colors duration-[var(--dur-fast)]" href={`/c/${c.id}`}>{c.name}</Link></li>
              ))}
            </ul>
          </nav>
        ))}
        <nav aria-labelledby="f-help" className="text-sm">
          <h2 id="f-help" className="text-md mb-2">Help</h2>
          <ul className="grid">
            {help.map((h) => (
              <li key={h.href}><Link className="tap text-on-brand-soft hover:text-on-brand transition-colors duration-[var(--dur-fast)]" href={h.href}>{h.label}</Link></li>
            ))}
          </ul>
        </nav>
        <section aria-labelledby="f-visit" className="text-sm grid gap-3 content-start">
          <h2 id="f-visit" className="text-md">Visit the shop</h2>
          <address className="not-italic grid gap-1 text-on-brand-soft">
            <span>{store.address}</span>
            <span>{store.hours}</span>
          </address>
          <p className="text-on-brand-soft">Pay by card, bank transfer or USSD through Paystack, or pay on delivery in Lagos. [Confirm.]</p>
        </section>
      </div>
      <div className="frame flex flex-wrap justify-between gap-x-6 gap-y-2 text-xs text-on-brand-soft pb-8">
        <p>© {new Date().getFullYear()} {store.legalName}. Prices in naira (₦), VAT included [confirm].</p>
        <p className="flex gap-4">
          <Link className="underline underline-offset-4 hover:text-on-brand" href="/support#returns">Returns policy</Link>
          <Link className="underline underline-offset-4 hover:text-on-brand" href="/support#privacy">Privacy</Link>
          <Link className="underline underline-offset-4 hover:text-on-brand" href="/credits">Photo credits</Link>
        </p>
        <StyleSwitch />
      </div>
    </footer>
  );
}
