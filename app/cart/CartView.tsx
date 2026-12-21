"use client";

import Link from "next/link";
import { useId } from "react";
import { byId } from "@/data/products";
import { ProductPhoto } from "@/components/ProductPhoto";
import { photoKeyFor } from "@/data/photos";
import { QtyStepper, ZoneSelect } from "@/components/client";
import { SummaryTable, useTotals } from "@/components/OrderSummary";
import { PageHead } from "@/components/product-bits";
import { cart, useCart, zoneStore } from "@/lib/shop";
import { formatPrice } from "@/lib/store";

export function CartView() {
  const { ready, active, saved, count } = useCart();
  const zone = zoneStore.useValue() ?? "lagos-mainland";
  const totals = useTotals(active, zone);
  const zid = useId();

  if (!ready) {
    return (
      <div className="frame py-12 grid gap-4" aria-busy="true" aria-label="Loading your cart">
        <div className="skeleton h-12 w-1/3" />
        <div className="skeleton h-40" />
        <div className="skeleton h-40" />
      </div>
    );
  }

  return (
    <>
      <PageHead title={count ? `Your cart (${count})` : "Your cart is empty"}>
        {count ? (
          <p>Prices include VAT [confirm]. Delivery is worked out for your area below; you can also collect from the shop for free at checkout.</p>
        ) : (
          <p>Nothing in here yet. Start with a category, or search for the exact model you have in mind.</p>
        )}
      </PageHead>

      {count === 0 ? (
        <div className="frame grid gap-6">
          <div className="card-soft grid gap-5 md:grid-cols-[auto_1fr] md:items-center">
            <div aria-hidden="true" className="photo bg-paper rounded-card size-28 hidden md:grid">
              <ProductPhoto photo="small-kitchen" sizes="7rem" />
            </div>
            <div className="grid gap-4 justify-items-start">
              <p className="text-md">Not sure where to start? Tell us what you need on WhatsApp and we’ll suggest a few.</p>
              <div className="flex flex-wrap gap-3">
                <Link className="btn btn-secondary" href="/">Start shopping</Link>
                <Link className="btn btn-outline" href="/c/fridges">Browse fridges</Link>
              </div>
            </div>
          </div>
          {saved.length > 0 && <div className="card"><SavedList ids={saved.map((l) => l.id)} /></div>}
        </div>
      ) : (
        <div className="frame cols">
          <section className="grid gap-4 min-w-0" aria-label="Items in your cart">
            <ul className="grid gap-4">
              {active.map((l) => {
                const p = byId(l.id)!;
                return (
                  <li key={l.id} className="card !p-3 sm:!p-4 grid grid-cols-[5.5rem_1fr] sm:grid-cols-[8rem_1fr_auto] gap-x-4 gap-y-3 items-start">
                    <Link href={`/p/${p.slug}`} className="photo row-span-2 sm:row-span-1">
                      <ProductPhoto photo={photoKeyFor(p)} sizes="(min-width: 640px) 8rem, 5.5rem" />
                    </Link>
                    <div className="grid gap-1 min-w-0">
                      <p className="num text-xs soft">{p.brand}, {p.model}</p>
                      <Link href={`/p/${p.slug}`} className="text-md font-display strong leading-snug hover:text-brand break-words">{p.name}</Link>
                      <p className="num text-sm soft">{formatPrice(p.price)} each</p>
                      {p.stock > 0 && p.stock < l.qty && (
                        <p className="text-sm strong text-warning">Only {p.stock} in stock. We’ll call you about the rest.</p>
                      )}
                      {p.stock <= 0 && <p className="text-sm strong text-danger">Now out of stock. Save it for later or remove it.</p>}
                      <div className="flex flex-wrap gap-x-4">
                        <button type="button" className="btn btn-quiet text-sm" onClick={() => cart.toggleSaved(l.id)}>Save for later</button>
                        <button type="button" className="btn btn-quiet text-sm" onClick={() => cart.remove(l.id)}>Remove</button>
                      </div>
                    </div>
                    <div className="col-start-2 sm:col-start-3 flex sm:flex-col items-center sm:items-end justify-between gap-3">
                      <QtyStepper id={l.id} qty={l.qty} name={p.name} />
                      <p className="num font-extrabold text-lg">{formatPrice(p.price * l.qty)}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
            {saved.length > 0 && <div className="card mt-4"><SavedList ids={saved.map((l) => l.id)} /></div>}
          </section>

          <aside className="card grid gap-4 content-start sticky-aside" aria-label="Totals">
            <div>
              <label htmlFor={zid} className="label">Where should we deliver?</label>
              <ZoneSelect id={zid} value={zone} onChange={(z) => zoneStore.write(z)} />
            </div>
            <SummaryTable {...totals} />
            <Link
              href="/checkout"
              className="btn btn-primary btn-lg btn-block"
              aria-disabled={active.some((l) => (byId(l.id)?.stock ?? 0) <= 0) || undefined}
              onClick={(e) => {
                if (active.some((l) => (byId(l.id)?.stock ?? 0) <= 0)) e.preventDefault();
              }}
            >
              Go to checkout
            </Link>
            {active.some((l) => (byId(l.id)?.stock ?? 0) <= 0) && (
              <p className="text-sm strong text-danger">Remove or save the out-of-stock item to continue.</p>
            )}
            <p className="text-sm soft">One delivery per order: the fee is set by your largest item. [Confirm with ABBY.]</p>
          </aside>
        </div>
      )}
    </>
  );
}

function SavedList({ ids }: { ids: string[] }) {
  return (
    <section aria-labelledby="h-saved" className="grid gap-4">
      <h2 id="h-saved" className="text-lg">Saved for later</h2>
      <ul className="grid gap-4">
        {ids.map((id) => {
          const p = byId(id)!;
          return (
            <li key={id} className="flex flex-wrap items-center justify-between gap-3">
              <Link href={`/p/${p.slug}`} className="link font-semibold">{p.brand} {p.name}</Link>
              <span className="flex items-center gap-4">
                <span className="num strong">{formatPrice(p.price)}</span>
                <button type="button" className="btn btn-soft btn-sm" onClick={() => cart.toggleSaved(id)} disabled={p.stock <= 0}>
                  Move to cart
                </button>
                <button type="button" className="btn btn-quiet text-sm" onClick={() => cart.remove(id)}>Remove</button>
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
