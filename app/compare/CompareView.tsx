"use client";

import Link from "next/link";
import { useState } from "react";
import { byId, categories, type Product } from "@/data/products";
import { AddToCart } from "@/components/client";
import { ApplianceArt } from "@/components/ApplianceArt";
import { PageHead } from "@/components/product-bits";
import { compareStore, COMPARE_MAX } from "@/lib/shop";
import { formatPrice } from "@/lib/store";

function rowsFor(items: Product[]) {
  const rows: { label: string; values: string[] }[] = [
    { label: "Price", values: items.map((p) => formatPrice(p.price)) },
    { label: "Brand", values: items.map((p) => p.brand) },
    { label: "Model", values: items.map((p) => p.model) },
  ];
  const keys = [...new Set(items.flatMap((p) => Object.keys(p.specs)))];
  for (const k of keys) rows.push({ label: k, values: items.map((p) => p.specs[k] ?? "—") });
  rows.push(
    { label: "Dimensions (W × D × H)", values: items.map((p) => `${p.dimensions.widthCm} × ${p.dimensions.depthCm} × ${p.dimensions.heightCm} cm`) },
    { label: "Weight", values: items.map((p) => `${p.weightKg} kg`) },
    { label: "Energy rating", values: items.map((p) => p.energyRating ?? "—") },
    { label: "Warranty", values: items.map((p) => `${p.warrantyMonths} months`) },
    { label: "Stock", values: items.map((p) => (p.stock > 0 ? "In stock" : "Out of stock")) },
  );
  return rows;
}

export function CompareView() {
  const ids = compareStore.useValue();
  const [onlyDiff, setOnlyDiff] = useState(false);

  if (ids === undefined) {
    return <div className="frame py-16" aria-busy="true"><div className="skeleton h-96" /></div>;
  }
  const items = ids.map(byId).filter((p): p is Product => Boolean(p));

  if (items.length < 2) {
    return (
      <>
        <PageHead title="Compare products">
          <p>Tick “Compare” on up to {COMPARE_MAX} products in any list, then come back here to see their specifications side by side, with the differences marked.</p>
        </PageHead>
        <div className="frame swiss">
          <div className="split-body grid gap-4 justify-items-start">
            {items.length === 1 && (
              <p>You’ve picked <strong>{items[0].brand} {items[0].name}</strong>. Pick at least one more.</p>
            )}
            <ul className="flex flex-wrap gap-x-6">
              {categories.map((c) => (
                <li key={c.id}><Link className="link tap" href={`/c/${c.id}`}>{c.name}</Link></li>
              ))}
            </ul>
          </div>
        </div>
      </>
    );
  }

  const rows = rowsFor(items).map((r) => ({ ...r, differs: new Set(r.values).size > 1 }));
  const shown = onlyDiff ? rows.filter((r) => r.differs) : rows;

  return (
    <>
      <PageHead title={`Comparing ${items.length} products`}>
        <p>Rows where the products differ are marked with a red square.</p>
      </PageHead>
      <div className="frame grid gap-4">
        <div className="flex flex-wrap gap-4 items-center justify-between">
          <label className="flex items-center gap-3 min-h-[var(--tap)] cursor-pointer">
            <input type="checkbox" className="check" checked={onlyDiff} onChange={(e) => setOnlyDiff(e.target.checked)} />
            Show only differences
          </label>
          <button type="button" className="btn btn-quiet" onClick={() => compareStore.write([])}>Clear comparison</button>
        </div>
        <div className="overflow-x-auto -mx-[var(--page-gutter)] px-[var(--page-gutter)]" role="region" aria-label="Comparison table, scrolls sideways" tabIndex={0}>
          <table className="data min-w-[40rem]">
            <caption className="sr-only">Side-by-side specifications</caption>
            <thead>
              <tr>
                <td className="w-40" />
                {items.map((p) => (
                  <th key={p.id} scope="col" className="align-top font-normal min-w-44">
                    <div className="grid gap-2">
                      <Link href={`/p/${p.slug}`} className="photo aspect-square">
                        <ApplianceArt category={p.category} label={false} className="w-2/5" />
                      </Link>
                      <Link href={`/p/${p.slug}`} className="strong leading-snug dim-hover">{p.brand} {p.name}</Link>
                      <AddToCart product={p} size="md" />
                      <button type="button" className="btn btn-quiet text-sm justify-self-start" onClick={() => compareStore.write(ids.filter((x) => x !== p.id))}>
                        Remove
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {shown.map((r) => (
                <tr key={r.label}>
                  <th scope="row" className={r.differs ? "mark strong" : ""}>
                    {r.label}
                    {r.differs && <span className="sr-only"> (differs)</span>}
                  </th>
                  {r.values.map((v, i) => (
                    <td key={i} className={`num ${r.differs ? "strong" : ""}`}>{v}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
