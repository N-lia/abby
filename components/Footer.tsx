import Link from "next/link";
import { categories } from "@/data/products";
import { store } from "@/lib/store";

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
    <footer className="mt-24 bg-inverse text-on-inverse overflow-hidden">
      <div className="frame swiss gap-y-10 pt-14 pb-10">
        <section aria-labelledby="f-talk" className="col-span-4 lg:col-span-4">
          <h2 id="f-talk" className="text-xl max-w-[16ch]">Not sure what fits? Ask a person.</h2>
          <p className="mt-3 max-w-measure">
            Send a photo of the space on WhatsApp and we’ll tell you what fits and what your wiring can carry.
          </p>
          <ul className="mt-5 grid text-md">
            <li><a className="link tap" href={`https://wa.me/${store.whatsapp}`}>WhatsApp {store.whatsappDisplay}</a></li>
            <li><a className="link tap" href={store.phoneHref}>Call {store.phone}</a></li>
            <li><a className="link tap" href={`mailto:${store.email}`}>{store.email}</a></li>
          </ul>
        </section>
        <nav aria-labelledby="f-shop" className="col-span-2 lg:col-start-6 lg:col-span-2 text-sm">
          <h2 id="f-shop" className="text-sm mark mb-2">Shop</h2>
          <ul className="grid">
            {categories.map((c) => (
              <li key={c.id}><Link className="tap dim-hover" href={`/c/${c.id}`}>{c.name}</Link></li>
            ))}
          </ul>
        </nav>
        <nav aria-labelledby="f-help" className="col-span-2 lg:col-span-2 text-sm">
          <h2 id="f-help" className="text-sm mark mb-2">Help</h2>
          <ul className="grid">
            {help.map((h) => (
              <li key={h.href}><Link className="tap dim-hover" href={h.href}>{h.label}</Link></li>
            ))}
          </ul>
        </nav>
        <section aria-labelledby="f-visit" className="col-span-4 lg:col-span-3 text-sm">
          <h2 id="f-visit" className="text-sm mark mb-2">Visit the shop</h2>
          <address className="not-italic grid gap-1">
            <span>{store.address}</span>
            <span>{store.hours}</span>
          </address>
          <p className="mt-4">Pay by card, bank transfer or USSD through Paystack, or pay on delivery in Lagos. [Confirm.]</p>
        </section>
      </div>
      <div className="frame flex flex-wrap justify-between gap-x-6 gap-y-1 text-xs pb-4">
        <p>© {new Date().getFullYear()} {store.legalName}. Prices in naira (₦), VAT included [confirm].</p>
        <p>
          <Link className="link" href="/support#returns">Returns policy</Link>{" "}
          <Link className="link ml-3" href="/support#privacy">Privacy</Link>
        </p>
      </div>
      <p
        aria-hidden="true"
        className="frame text-mega strong leading-[0.78] tracking-display select-none -mb-[0.1em] whitespace-nowrap"
        style={{ fontVariationSettings: '"wdth" var(--wdth-display)' }}
      >
        ABBY<span className="text-accent">.</span>
      </p>
    </footer>
  );
}
