"use client";

import Link from "next/link";
import { useId } from "react";
import { byId } from "@/data/products";
import { ApplianceArt } from "@/components/ApplianceArt";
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
        <div className="frame swiss gap-y-6">
          <div className="split-body grid gap-6 justify-items-start">
            <div className="flex flex-wrap gap-3">
              <Link className="btn btn-secondary" href="/">Start shopping</Link>
              <Link className="btn btn-outline" href="/c/fridges">Browse fridges</Link>
            </div>
            {saved.length > 0 && <SavedList ids={saved.map((l) => l.id)} />}
          </div>
        </div>
      ) : (
        <div className="frame swiss gap-y-10">
          <section className="col-span-4 lg:col-span-7" aria-label="Items in your cart">
            <ul className="grid gap-8">
              {active.map((l) => {
                const p = byId(l.id)!;
                return (
                  <li key={l.id} className="grid grid-cols-[6rem_1fr] sm:grid-cols-[9rem_1fr_auto] gap-x-4 gap-y-3 items-start">
                    <Link href={`/p/${p.slug}`} className="photo aspect-square row-span-2 sm:row-span-1">
                      <ApplianceArt category={p.category} label={false} className="w-2/5" />
                    </Link>
                    <div className="grid gap-1 min-w-0">
                      <p className="num text-xs uppercase">{p.brand} / {p.model}</p>
                      <Link href={`/p/${p.slug}`} className="text-md strong leading-snug dim-hover break-words">{p.name}</Link>
                      <p className="num text-sm">{formatPrice(p.price)} each</p>
                      {p.stock > 0 && p.stock < l.qty && (
                        <p className="text-sm strong text-warning">Only {p.stock} in stock. We’ll call you about the rest.</p>
                      )}
                      {p.stock <= 0 && <p className="text-sm strong text-danger">Now out of stock. Save it for later or remove it.</p>}
                      <div className="flex flex-wrap gap-x-4 mt-1">
                        <button type="button" className="btn btn-quiet text-sm" onClick={() => cart.toggleSaved(l.id)}>Save for later</button>
                        <button type="button" className="btn btn-quiet text-sm" onClick={() => cart.remove(l.id)}>Remove</button>
                      </div>
                    </div>
                    <div className="col-start-2 sm:col-start-3 flex sm:flex-col items-center sm:items-end justify-between gap-3">
                      <QtyStepper id={l.id} qty={l.qty} name={p.name} />
                      <p className="num strong text-md">{formatPrice(p.price * l.qty)}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
            {saved.length > 0 && <div className="mt-16"><SavedList ids={saved.map((l) => l.id)} /></div>}
          </section>

          <aside className="col-span-4 lg:col-start-9 lg:col-span-4 grid gap-4 content-start lg:sticky lg:top-28 self-start" aria-label="Totals">
            <div>
              <label htmlFor={zid} className="label">Deliver to</label>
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
            <p className="text-sm">One delivery per order: the fee is set by your largest item. [Confirm with ABBY.]</p>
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
              <Link href={`/p/${p.slug}`} className="link">{p.brand} {p.name}</Link>
              <span className="flex items-center gap-4">
                <span className="num strong">{formatPrice(p.price)}</span>
                <button type="button" className="btn btn-outline min-h-9 px-4 text-sm" onClick={() => cart.toggleSaved(id)} disabled={p.stock <= 0}>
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
