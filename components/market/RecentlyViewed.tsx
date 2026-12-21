"use client";

import { useEffect } from "react";
import { byId, type Product } from "@/data/products";
import { rememberView, viewedStore } from "@/lib/shop";
import { ProductCard } from "../product-bits";
import { Rail } from "./Rail";

/** Product pages call this to add themselves to "Recently viewed". */
export function RecordView({ id }: { id: string }) {
  useEffect(() => rememberView(id), [id]);
  return null;
}

export function RecentlyViewed({ exclude }: { exclude?: string }) {
  const ids = viewedStore.useValue();
  const items = (ids ?? []).filter((id) => id !== exclude).map(byId).filter((p): p is Product => Boolean(p));
  if (!items.length) return null;
  return (
    <section className="frame section" aria-labelledby="h-viewed">
      <div className="section-head !mb-3">
        <h2 id="h-viewed" className="text-xl">Recently viewed</h2>
        <button type="button" className="btn btn-quiet text-sm" onClick={() => viewedStore.write([])}>Clear history</button>
      </div>
      <Rail label="Recently viewed">
        {items.map((p) => <ProductCard key={p.id} product={p} />)}
      </Rail>
    </section>
  );
}
