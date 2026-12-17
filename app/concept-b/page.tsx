import Link from "next/link";
import { categories, deals, inCategory, products, type Product } from "@/data/products";
import { ApplianceArt } from "@/components/ApplianceArt";
import { SearchBox } from "@/components/interactive";
import { Price, StockLine } from "@/components/product-bits";
import { formatPrice } from "@/lib/store";

const BASE = "/concept-b";

export default function Home() {
  const offers = deals();
  const popular = ["ab-rf345", "ab-rf205", "ab-ac15i", "ab-ac1i", "ab-tv55u", "ab-tv43f", "ab-wf8", "ab-cf300"]
    .map((id) => products.find((p) => p.id === id)!)
    .filter(Boolean);

  return (
    <main>
      {/* 1. Search first, with this week's real offers alongside */}
      <section className="frame pt-10 pb-14 grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:items-end" aria-labelledby="h-search">
        <div>
          <h1 id="h-search" className="text-3xl leading-tight tracking-tight max-w-[15ch]">
            Find the right appliance for your space and budget.
          </h1>
          <p className="mt-5 text-md text-ink-muted max-w-measure">
            Every listing shows the measurements, the warranty and what delivery costs to your area, so you can compare before you call.
          </p>
          <div className="mt-8 max-w-2xl">
            <SearchBox base={BASE} placeholder="Try “350 litre fridge” or “1.5HP”" />
          </div>
        </div>
        {offers.length > 0 && (
          <section aria-labelledby="h-offers" className="bg-surface rounded-card p-5">
            <h2 id="h-offers" className="text-md mb-3">On offer this week</h2>
            <table className="w-full text-sm">
              <caption className="sr-only">Products with a reduced price</caption>
              <thead className="sr-only">
                <tr><th scope="col">Product</th><th scope="col">Now</th><th scope="col">You save</th></tr>
              </thead>
              <tbody>
                {offers.map((p) => (
                  <tr key={p.id} className="border-t border-rule first:border-t-0">
                    <th scope="row" className="py-3 pr-3 text-left font-normal">
                      <Link href={`${BASE}/p/${p.slug}`} className="link">{p.brand} {p.name}</Link>
                    </th>
                    <td className="py-3 pr-3 num text-right font-semibold whitespace-nowrap">{formatPrice(p.price)}</td>
                    <td className="py-3 num text-right text-ink-muted whitespace-nowrap">−{formatPrice(p.oldPrice! - p.price)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}
      </section>

      {/* 2. Categories as catalogue index cards */}
      <section className="frame" aria-labelledby="h-cats">
        <h2 id="h-cats" className="text-xl mb-5">Shop by category</h2>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((c) => (
            <li key={c.id} id={`c-${c.id}`}>
              <Link
                href={`${BASE}/p/${inCategory(c.id)[0].slug}`}
                className="group flex items-center gap-4 bg-surface rounded-card p-3 pr-4 min-h-24 transition-transform duration-[var(--dur-fast)] hover:-translate-y-0.5"
              >
                <span className="photo aspect-square w-20 shrink-0 bg-paper">
                  <ApplianceArt category={c.id} label={false} className="w-3/5" />
                </span>
                <span>
                  <span className="font-head font-bold block">{c.name}</span>
                  <span className="text-sm text-ink-muted block">{c.blurb}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* 3. Popular products, as catalogue cards with a plate strip */}
      <section className="bg-surface mt-20 py-14" aria-labelledby="h-pop">
        <div className="frame">
          <div className="flex flex-wrap items-baseline justify-between gap-4 mb-6">
            <h2 id="h-pop" className="text-xl">What people are comparing</h2>
            <p className="text-sm text-ink-muted">Tick up to 4 to compare them side by side.</p>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {popular.map((p) => <Card key={p.id} p={p} />)}
          </ul>
        </div>
      </section>

      {/* 4. Promise */}
      <section className="frame mt-20" aria-labelledby="h-promise">
        <h2 id="h-promise" className="text-xl mb-8 max-w-[24ch]">Before you pay, you will know three things</h2>
        <div className="grid gap-10 md:grid-cols-3">
          <div>
            <h3 className="text-md mb-2">What delivery costs</h3>
            <p className="text-ink-muted">
              Choose your area on any product and see the fee and the number of working days. Lagos orders usually arrive in 1–2 days [confirm].
            </p>
          </div>
          <div>
            <h3 className="text-md mb-2">How long the warranty lasts</h3>
            <p className="text-ink-muted">
              Each product states its warranty in months and what it covers. You claim it with ABBY, not the manufacturer.
            </p>
          </div>
          <div>
            <h3 className="text-md mb-2">Whether it will fit</h3>
            <p className="text-ink-muted">
              Measurements are listed with the space you need around them, so a fridge doesn’t get stuck at the kitchen door.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}

function Card({ p }: { p: Product }) {
  return (
    <li className="bg-paper rounded-card p-3 grid gap-3 content-start">
      <Link href={`${BASE}/p/${p.slug}`} className="group grid gap-3">
        <div className="photo aspect-[4/3]">
          <ApplianceArt category={p.category} className="w-2/5 transition-transform duration-[var(--dur-base)] group-hover:scale-[1.04]" />
        </div>
        <div>
          <p className="num text-xs text-ink-muted">{p.brand} / {p.model}</p>
          <h3 className="font-body font-semibold text-base leading-snug mt-1">{p.name}</h3>
        </div>
      </Link>
      {/* Plate strip: rating-plate figures as a 3-up row */}
      <dl className="grid grid-cols-3 bg-surface rounded-ctl num text-xs">
        {p.plate.slice(0, 3).map((x) => (
          <div key={x.label} className="px-2 py-2">
            <dt className="text-ink-muted">{x.label}</dt>
            <dd className="font-semibold text-ink">{x.value}</dd>
          </div>
        ))}
      </dl>
      <Price product={p} size="md" />
      <StockLine product={p} />
      <label className="flex items-center gap-2 text-sm min-h-[var(--tap)] cursor-pointer">
        <input type="checkbox" className="size-5 accent-[var(--accent)]" />
        Compare
      </label>
    </li>
  );
}
