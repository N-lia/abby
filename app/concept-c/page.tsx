import Link from "next/link";
import { categories, deals, inCategory, products, type Product } from "@/data/products";
import { ApplianceArt } from "@/components/ApplianceArt";
import { SearchBox } from "@/components/interactive";
import { Price, RatingPlate } from "@/components/product-bits";
import { formatPrice, store } from "@/lib/store";

const BASE = "/concept-c";

export default function Home() {
  const offers = deals();
  const popular = ["ab-rf345", "ab-ac15i", "ab-tv55u", "ab-gn35", "ab-wf8", "ab-cf300"]
    .map((id) => products.find((p) => p.id === id)!)
    .filter(Boolean);

  return (
    <main>
      {/* 1. Search first, on the showroom's graphite wall */}
      <section className="bg-inverse text-on-inverse" aria-labelledby="h-search">
        <div className="frame pt-10 pb-14 sm:pt-14 sm:pb-20">
          <h1 id="h-search" className="text-3xl leading-tight max-w-[16ch]">
            Household electronics you can see working before you buy.
          </h1>
          <p className="mt-5 text-md text-on-inverse-muted max-w-measure">
            Search the showroom stock. Prices include VAT [confirm], and every product shows its warranty and delivery cost.
          </p>
          <div className="mt-8 max-w-2xl text-ink">
            <SearchBox base={BASE} />
          </div>
        </div>
      </section>

      {/* 2. Categories: big white floor tiles */}
      <section className="frame -mt-6 sm:-mt-8 relative" aria-labelledby="h-cats">
        <h2 id="h-cats" className="sr-only">Shop by category</h2>
        <ul className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {categories.map((c) => (
            <li key={c.id} id={`c-${c.id}`}>
              <Link
                href={`${BASE}/p/${inCategory(c.id)[0].slug}`}
                className="group grid gap-2 bg-photo rounded-card p-4 h-full transition-transform duration-[var(--dur-fast)] hover:-translate-y-1"
              >
                <span className="grid place-items-center aspect-[4/3]">
                  <ApplianceArt category={c.id} label={false} className="w-2/5" />
                </span>
                <span className="font-head text-lg leading-tight">{c.name}</span>
                <span className="text-sm text-ink-muted num">{inCategory(c.id).length} in stock</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* 3. Offers */}
      {offers.length > 0 && (
        <section className="frame mt-20" aria-labelledby="h-deals">
          <h2 id="h-deals" className="text-2xl mb-6">Reduced this week</h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {offers.map((p) => <Card key={p.id} p={p} />)}
          </ul>
        </section>
      )}

      <section className="frame mt-20" aria-labelledby="h-pop">
        <h2 id="h-pop" className="text-2xl mb-6">Best sellers on the floor [confirm]</h2>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {popular.map((p) => <Card key={p.id} p={p} />)}
        </ul>
      </section>

      {/* 4. Promise, as a plain two-column read */}
      <section className="frame mt-24 grid gap-10 lg:grid-cols-2" aria-labelledby="h-promise">
        <h2 id="h-promise" className="text-2xl leading-tight max-w-[18ch]">
          Delivered, carried in and switched on.
        </h2>
        <div className="grid gap-4 max-w-measure">
          <p>
            Our own team delivers big appliances in Lagos within 1–2 working days, and to Abuja and other states through a courier we trust [confirm].
            We carry it to the room, unpack it and switch it on with you.
          </p>
          <p>
            Every product carries ABBY’s own written warranty. If it fails, call or WhatsApp us with your order number and we arrange the repair or replacement.
          </p>
          <p>
            <a className="link font-semibold" href={`https://wa.me/${store.whatsapp}`}>Ask us anything on WhatsApp</a>
          </p>
        </div>
      </section>
    </main>
  );
}

function Card({ p }: { p: Product }) {
  return (
    <li className="bg-photo rounded-card p-4 grid gap-4 content-start">
      <Link href={`${BASE}/p/${p.slug}`} className="group grid gap-3" aria-label={`${p.brand} ${p.name}, ${formatPrice(p.price)}`}>
        <div className="photo aspect-[5/4] bg-paper">
          <ApplianceArt category={p.category} className="w-2/5 transition-transform duration-[var(--dur-base)] group-hover:scale-[1.04]" />
          {p.oldPrice && (
            <span className="absolute top-3 left-3 bg-accent text-on-accent rounded-ctl num text-xs font-semibold px-2 py-1">
              Save {formatPrice(p.oldPrice - p.price)}
            </span>
          )}
        </div>
        <div>
          <p className="text-sm text-ink-muted">{p.brand}</p>
          <h3 className="text-lg leading-tight">{p.name}</h3>
        </div>
        <Price product={p} size="md" />
      </Link>
      <RatingPlate product={p} inverse rivets compact />
    </li>
  );
}
