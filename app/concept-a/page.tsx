import Link from "next/link";
import { categories, deals, inCategory, products } from "@/data/products";
import { ApplianceArt } from "@/components/ApplianceArt";
import { SearchBox } from "@/components/interactive";
import { Price, RatingPlate } from "@/components/product-bits";
import { formatPrice, store } from "@/lib/store";

const BASE = "/concept-a";

export default function Home() {
  const offers = deals();
  const popular = ["ab-rf345", "ab-ac15i", "ab-tv55u", "ab-cf300", "ab-wf8", "ab-sv1000"]
    .map((id) => products.find((p) => p.id === id)!)
    .filter(Boolean);

  return (
    <main>
      {/* 1. Search first */}
      <section className="frame pt-10 pb-12 sm:pt-16 sm:pb-20" aria-labelledby="h-search">
        <h1 id="h-search" className="text-3xl uppercase leading-tight tracking-tight max-w-[14ch]">
          Fridges, TVs and ACs, delivered and guaranteed.
        </h1>
        <p className="mt-5 text-md max-w-measure">
          Search by product, brand or size. Every product lists its warranty and the delivery cost to your area before you pay.
        </p>
        <div className="mt-8 max-w-2xl">
          <SearchBox base={BASE} />
        </div>
      </section>

      {/* 2. Shop by category: reference-style tight grid, photo ground tiles */}
      <section className="frame" aria-labelledby="h-cats">
        <h2 id="h-cats" className="text-lg uppercase mb-4">Shop by category</h2>
        <ul className="grid grid-cols-2 md:grid-cols-4 gap-[var(--grid-gap)]">
          {categories.map((c) => (
            <li key={c.id} id={`c-${c.id}`}>
              <Link href={`${BASE}/p/${inCategory(c.id)[0].slug}`} className="group block">
                <div className="photo aspect-square">
                  <ApplianceArt category={c.id} label={false} className="w-2/5 transition-transform duration-[var(--dur-base)] group-hover:scale-[1.04]" />
                </div>
                <p className="mt-2 flex justify-between gap-2 text-sm uppercase">
                  <span className="font-bold">{c.name}</span>
                  <span className="num text-ink-muted">{inCategory(c.id).length}</span>
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* 3. Current deals — only products that genuinely have an old price */}
      {offers.length > 0 && (
        <section className="frame mt-20" aria-labelledby="h-deals">
          <div className="flex items-baseline justify-between gap-4 mb-4">
            <h2 id="h-deals" className="text-lg uppercase">On offer this week</h2>
            <p className="text-sm text-ink-muted">Was-prices are what we charged before the offer.</p>
          </div>
          <ProductGrid items={offers} />
        </section>
      )}

      <section className="frame mt-20" aria-labelledby="h-pop">
        <h2 id="h-pop" className="text-lg uppercase mb-4">Most asked about</h2>
        <ProductGrid items={popular} />
      </section>

      {/* 4. Delivery + warranty promise, as sentences and a plain table */}
      <section className="bg-surface mt-24 py-16" aria-labelledby="h-promise">
        <div className="frame grid gap-10 lg:grid-cols-2">
          <div>
            <h2 id="h-promise" className="text-2xl uppercase leading-tight max-w-[16ch]">What you get with every order</h2>
            <p className="mt-6 max-w-measure">
              We deliver big appliances on our own van, carry them inside and check they power on before we leave.
              Every product has a written warranty from ABBY, and you can claim it by phone or WhatsApp with just your order number.
              If something arrives damaged, refuse it at the door and we replace it. [Confirm these promises with ABBY.]
            </p>
          </div>
          <table className="plate self-start">
            <caption>Delivery from our Lagos shop [confirm]</caption>
            <thead>
              <tr>
                <th scope="col">Area</th>
                <td className="text-ink-muted font-normal">Arrives in</td>
              </tr>
            </thead>
            <tbody>
              {[
                ["Lagos Mainland", "1–2 working days"],
                ["Lagos Island & Lekki", "1–2 working days"],
                ["Abuja (FCT)", "3–5 working days"],
                ["Other states", "4–7 working days"],
              ].map(([a, d]) => (
                <tr key={a}>
                  <th scope="row">{a}</th>
                  <td>{d}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 5. Store contact */}
      <section className="frame mt-20" aria-labelledby="h-visit">
        <h2 id="h-visit" className="text-lg uppercase mb-4">Talk to a person</h2>
        <div className="grid gap-8 md:grid-cols-3">
          <p>
            Not sure which size fits your kitchen, or whether your house wiring can carry a 2HP AC? Send us a photo on WhatsApp and we will tell you straight.
          </p>
          <p>
            <a className="link" href={`https://wa.me/${store.whatsapp}`}>WhatsApp {store.whatsappDisplay}</a>
            <br />
            <a className="link" href={store.phoneHref}>Call {store.phone}</a>
          </p>
          <p>
            {store.address}
            <br />
            {store.hours}
          </p>
        </div>
      </section>
    </main>
  );
}

function ProductGrid({ items }: { items: typeof products }) {
  return (
    <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-[var(--grid-gap)] gap-y-10">
      {items.map((p) => (
        <li key={p.id}>
          <Link href={`${BASE}/p/${p.slug}`} className="group block" aria-label={`${p.brand} ${p.name}, ${formatPrice(p.price)}`}>
            <div className="photo">
              <ApplianceArt category={p.category} className="transition-transform duration-[var(--dur-base)] group-hover:scale-[1.03]" />
              {p.oldPrice && (
                <span className="absolute top-2 left-2 bg-accent text-on-accent num text-xs font-bold px-2 py-1">
                  −{formatPrice(p.oldPrice - p.price)}
                </span>
              )}
            </div>
            <div className="mt-2 grid gap-1 uppercase text-sm">
              <span className="num">{p.model}</span>
              <span className="font-bold">{p.brand} {p.name}</span>
              <Price product={p} size="md" />
            </div>
          </Link>
          <div className="mt-3">
            <RatingPlate product={p} compact />
          </div>
        </li>
      ))}
    </ul>
  );
}
