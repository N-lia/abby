import Link from "next/link";
import { categories, deals, inCategory, products, zones } from "@/data/products";
import { ApplianceArt } from "@/components/ApplianceArt";
import { SearchBox, CompareToggle } from "@/components/client";
import { JsonLd, ProductCard } from "@/components/product-bits";
import { popularSearches } from "@/lib/search";
import { formatPrice, store } from "@/lib/store";

export default function Home() {
  const offers = deals();
  const asked = ["ab-rf345", "ab-ac15i", "ab-tv55u", "ab-cf300", "ab-wf8", "ab-sv1000", "ab-gn35", "ab-mw25"]
    .map((id) => products.find((p) => p.id === id)!)
    .filter(Boolean);
  const fees = zones.map((z) => {
    const all = products.map((p) => p.deliveryEstimateByZone[z.id]);
    return {
      ...z,
      from: Math.min(...all.map((e) => e.fee)),
      days: [Math.min(...all.map((e) => e.days[0])), Math.max(...all.map((e) => e.days[1]))],
    };
  });

  return (
    <main>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ElectronicsStore",
          name: store.name,
          url: store.siteUrl,
          telephone: store.phone,
          address: store.address,
          openingHours: store.hours,
          currenciesAccepted: "NGN",
        }}
      />

      {/* 1. Search first */}
      <section className="frame swiss gap-y-8 pt-8 pb-14 sm:pt-14 sm:pb-20" aria-labelledby="h-hero">
        <h1 id="h-hero" className="display col-span-4 lg:col-span-9">
          Fridges, TVs and ACs, delivered and guaranteed.
        </h1>
        <div className="col-span-4 lg:col-span-6 grid gap-4">
          <p className="text-md max-w-measure">
            Search by product, brand or size. Every listing shows the warranty, the measurements and what delivery costs to your area, before you pay.
          </p>
          <SearchBox size="lg" />
          <p className="text-sm flex flex-wrap gap-x-4">
            <span>Popular:</span>
            {popularSearches.map((s) => (
              <Link key={s} className="link" href={`/search?q=${encodeURIComponent(s)}`}>
                {s}
              </Link>
            ))}
          </p>
        </div>
      </section>

      {/* 2. Shop by category: tight reference grid */}
      <section className="frame swiss gap-y-6" aria-labelledby="h-cats">
        <h2 id="h-cats" className="split-head text-xl">Shop by category</h2>
        <ul className="col-span-4 lg:col-span-12 grid grid-cols-2 md:grid-cols-4 gap-[var(--grid-gap)] gap-y-5">
          {categories.map((c) => (
            <li key={c.id}>
              <Link href={`/c/${c.id}`} className="group grid gap-2">
                <span className="photo aspect-[4/3]">
                  <ApplianceArt category={c.id} label={false} className="w-1/3 transition-transform duration-[var(--dur-base)] group-hover:scale-[1.05]" />
                </span>
                <span className="flex items-baseline justify-between gap-2">
                  <span className="text-md strong leading-snug">{c.name}</span>
                  <span className="num text-sm">{inCategory(c.id).length}</span>
                </span>
                <span className="text-sm">{c.blurb}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* 3. Current deals (only products with a genuine old price) */}
      {offers.length > 0 && (
        <section className="frame swiss gap-y-6 mt-24" aria-labelledby="h-deals">
          <div className="split-head grid gap-2 content-start">
            <h2 id="h-deals" className="text-xl">On offer this week</h2>
            <p className="text-sm max-w-[28ch]">The crossed-out price is what we charged before the offer.</p>
          </div>
          <ul className="split-body grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-[var(--grid-gap)] gap-y-10">
            {offers.map((p) => (
              <li key={p.id}><ProductCard product={p}><CompareToggle product={p} /></ProductCard></li>
            ))}
          </ul>
        </section>
      )}

      <section className="frame swiss gap-y-6 mt-24" aria-labelledby="h-asked">
        <h2 id="h-asked" className="split-head text-xl">Most asked about</h2>
        <ul className="col-span-4 lg:col-span-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-[var(--grid-gap)] gap-y-10">
          {asked.map((p) => (
            <li key={p.id}><ProductCard product={p}><CompareToggle product={p} /></ProductCard></li>
          ))}
        </ul>
      </section>

      {/* 4. Delivery + warranty promise */}
      <section className="bg-surface mt-24 py-16 sm:py-20" aria-labelledby="h-promise">
        <div className="frame swiss gap-y-10">
          <h2 id="h-promise" className="split-head text-xl max-w-[14ch]">What every order comes with</h2>
          <div className="split-body grid gap-10 md:grid-cols-2">
            <div className="grid gap-4 content-start text-md">
              <p>
                <strong>Delivery you can price up front.</strong> Choose your area on any product to see the fee and the arrival window. Our own team carries big appliances inside and switches them on before leaving. [Confirm.]
              </p>
              <p>
                <strong>A written warranty from ABBY.</strong> Each product lists its warranty length and what it covers. Claim it by phone or WhatsApp with your order number.
              </p>
              <p>
                <strong>Damaged on arrival?</strong> Refuse it at the door and we replace it. <Link className="link" href="/support#returns">Returns policy</Link>
              </p>
            </div>
            <table className="plate self-start">
              <caption>Delivery from the shop [confirm]</caption>
              <thead>
                <tr>
                  <th scope="col">Area</th>
                  <th scope="col" className="text-right">Arrives</th>
                  <th scope="col" className="text-right">From</th>
                </tr>
              </thead>
              <tbody>
                {fees.map((z) => (
                  <tr key={z.id}>
                    <th scope="row">{z.name}</th>
                    <td>{z.days[0]}–{z.days[1]} days</td>
                    <td>{formatPrice(z.from)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 5. Store contact */}
      <section className="frame swiss gap-y-6 mt-24" aria-labelledby="h-visit">
        <h2 id="h-visit" className="split-head text-xl">Visit or talk to us</h2>
        <div className="split-body grid gap-8 md:grid-cols-3 text-md">
          <p>{store.address}<br />{store.hours}</p>
          <p>
            <a className="link" href={`https://wa.me/${store.whatsapp}`}>WhatsApp {store.whatsappDisplay}</a>
            <br />
            <a className="link" href={store.phoneHref}>Call {store.phone}</a>
          </p>
          <p>Every fridge and AC listed here can be seen working at the shop. [Confirm.]</p>
        </div>
      </section>
    </main>
  );
}
