"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useId, useMemo, useState } from "react";
import type { Product } from "@/data/products";
import { formatPrice } from "@/lib/store";
import { CompareToggle } from "./client";
import { ProductCard } from "./product-bits";

type Sort = "recommended" | "price-asc" | "price-desc" | "size-desc";
const SORTS: { id: Sort; label: string }[] = [
  { id: "recommended", label: "Recommended" },
  { id: "price-asc", label: "Price, low to high" },
  { id: "price-desc", label: "Price, high to low" },
  { id: "size-desc", label: "Size, largest first" },
];

const sizeKey = (p: Product) => `${p.size.value}${p.size.unit}`;
const sizeLabel = (p: Product) => `${p.size.value}${/^["a-z]/i.test(p.size.unit) && p.size.unit !== '"' ? " " : ""}${p.size.unit}`;

export function Listing({ items, emptyHint }: { items: Product[]; emptyHint?: React.ReactNode }) {
  const params = useSearchParams();
  const router = useRouter();
  const path = usePathname();
  const fid = useId();
  const [filtersOpen, setFiltersOpen] = useState(false);

  const view = params.get("view") === "list" ? "list" : "grid";
  const sort = (SORTS.find((s) => s.id === params.get("sort"))?.id ?? "recommended") as Sort;
  const brands = params.getAll("brand");
  const sizes = params.getAll("size");
  const energy = params.getAll("energy");
  const inStock = params.get("stock") === "1";
  const min = Number(params.get("min")) || 0;
  const max = Number(params.get("max")) || 0;

  const facets = useMemo(() => {
    const uniq = <T,>(xs: T[]) => [...new Set(xs)];
    return {
      brands: uniq(items.map((p) => p.brand)).sort(),
      sizes: uniq(items.map(sizeKey))
        .map((k) => items.find((p) => sizeKey(p) === k)!)
        .sort((a, b) => a.size.unit.localeCompare(b.size.unit) || a.size.value - b.size.value),
      energy: uniq(items.flatMap((p) => (p.energyRating ? [p.energyRating] : []))).sort(),
      priceMax: Math.max(...items.map((p) => p.price)),
    };
  }, [items]);

  const results = useMemo(() => {
    const r = items.filter(
      (p) =>
        (!brands.length || brands.includes(p.brand)) &&
        (!sizes.length || sizes.includes(sizeKey(p))) &&
        (!energy.length || (p.energyRating && energy.includes(p.energyRating))) &&
        (!inStock || p.stock > 0) &&
        (!min || p.price >= min) &&
        (!max || p.price <= max),
    );
    const s = [...r];
    if (sort === "price-asc") s.sort((a, b) => a.price - b.price);
    if (sort === "price-desc") s.sort((a, b) => b.price - a.price);
    if (sort === "size-desc") s.sort((a, b) => b.size.value - a.size.value);
    return s;
  }, [items, brands, sizes, energy, inStock, min, max, sort]);

  function set(mut: (p: URLSearchParams) => void) {
    const next = new URLSearchParams(params.toString());
    mut(next);
    const qs = next.toString();
    router.replace(qs ? `${path}?${qs}` : path, { scroll: false });
  }
  const toggleMulti = (key: string, v: string) =>
    set((p) => {
      const cur = p.getAll(key);
      p.delete(key);
      (cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v]).forEach((x) => p.append(key, x));
    });
  const activeCount = brands.length + sizes.length + energy.length + (inStock ? 1 : 0) + (min || max ? 1 : 0);
  const clearAll = () => set((p) => ["brand", "size", "energy", "stock", "min", "max"].forEach((k) => p.delete(k)));

  const filters = (
    <form className="grid gap-8 content-start" onSubmit={(e) => e.preventDefault()} aria-label="Filters">
      <fieldset key={`price-${min}-${max}`}>
        <legend className="strong mb-2">Price (₦)</legend>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label htmlFor={`${fid}-min`} className="text-sm">From</label>
            <input
              id={`${fid}-min`}
              className="field num"
              type="number"
              inputMode="numeric"
              min={0}
              step={1000}
              placeholder="0"
              defaultValue={min || ""}
              onBlur={(e) => set((p) => (e.target.value ? p.set("min", e.target.value) : p.delete("min")))}
            />
          </div>
          <div>
            <label htmlFor={`${fid}-max`} className="text-sm">To</label>
            <input
              id={`${fid}-max`}
              className="field num"
              type="number"
              inputMode="numeric"
              min={0}
              step={1000}
              placeholder={String(facets.priceMax)}
              defaultValue={max || ""}
              onBlur={(e) => set((p) => (e.target.value ? p.set("max", e.target.value) : p.delete("max")))}
            />
          </div>
        </div>
      </fieldset>
      <Facet legend="Brand" options={facets.brands.map((b) => ({ value: b, label: b }))} selected={brands} onToggle={(v) => toggleMulti("brand", v)} />
      <Facet
        legend={items[0]?.size.label ? `${items[0].size.label} / size` : "Size"}
        options={facets.sizes.map((p) => ({ value: sizeKey(p), label: sizeLabel(p) }))}
        selected={sizes}
        onToggle={(v) => toggleMulti("size", v)}
      />
      {facets.energy.length > 0 && (
        <Facet legend="Energy rating" options={facets.energy.map((e) => ({ value: e, label: e }))} selected={energy} onToggle={(v) => toggleMulti("energy", v)} />
      )}
      <label className="flex items-center gap-3 min-h-[var(--tap)] cursor-pointer">
        <input type="checkbox" className="check" checked={inStock} onChange={() => set((p) => (inStock ? p.delete("stock") : p.set("stock", "1")))} />
        In stock only
      </label>
      {activeCount > 0 && (
        <button type="button" className="btn btn-outline" onClick={clearAll}>
          Clear all filters
        </button>
      )}
    </form>
  );

  return (
    <div className="frame swiss gap-y-6">
      {/* Filters: sidebar on desktop, toggled panel on mobile */}
      <aside className="col-span-4 lg:col-span-3" aria-label="Filter products">
        <button
          type="button"
          className="lg:hidden btn btn-outline btn-block"
          aria-expanded={filtersOpen}
          aria-controls={`${fid}-filters`}
          onClick={() => setFiltersOpen((o) => !o)}
        >
          {filtersOpen ? "Hide filters" : `Filter${activeCount ? ` (${activeCount})` : ""}`}
        </button>
        <div id={`${fid}-filters`} className={`${filtersOpen ? "block mt-6" : "hidden"} lg:block lg:sticky lg:top-28`}>
          {filters}
        </div>
      </aside>

      <section className="col-span-4 lg:col-start-4 lg:col-span-9 grid gap-6 content-start" aria-label="Products">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p role="status" className="strong num">
            {results.length} {results.length === 1 ? "product" : "products"}
            {activeCount > 0 && <span className="font-normal"> (filtered from {items.length})</span>}
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <label className="flex items-center gap-2 text-sm">
              <span>Sort</span>
              <select className="field w-auto min-w-48" value={sort} onChange={(e) => set((p) => (e.target.value === "recommended" ? p.delete("sort") : p.set("sort", e.target.value)))}>
                {SORTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
              </select>
            </label>
            <div role="group" aria-label="Layout" className="flex">
              {(["grid", "list"] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  aria-pressed={view === v}
                  onClick={() => set((p) => (v === "grid" ? p.delete("view") : p.set("view", v)))}
                  className={`btn rounded-none px-4 ${view === v ? "btn-secondary" : "btn-outline"}`}
                >
                  {v === "grid" ? "Grid" : "List"}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Active filter chips: red outline = active (accent for small details) */}
        {activeCount > 0 && (
          <ul className="flex flex-wrap gap-2" aria-label="Active filters">
            {[...brands.map((v) => ["brand", v, v]), ...sizes.map((v) => ["size", v, items.find((p) => sizeKey(p) === v) ? sizeLabel(items.find((p) => sizeKey(p) === v)!) : v]), ...energy.map((v) => ["energy", v, `Energy ${v}`])].map(([k, v, label]) => (
              <li key={`${k}-${v}`}>
                <button type="button" className="btn btn-outline min-h-9 px-3 text-sm shadow-[inset_0_0_0_var(--rule-width)_var(--accent)]" onClick={() => toggleMulti(k, v)} aria-label={`Remove filter ${label}`}>
                  {label} ×
                </button>
              </li>
            ))}
            {inStock && (
              <li><button type="button" className="btn btn-outline min-h-9 px-3 text-sm shadow-[inset_0_0_0_var(--rule-width)_var(--accent)]" onClick={() => set((p) => p.delete("stock"))}>In stock ×</button></li>
            )}
            {(min || max) ? (
              <li><button type="button" className="btn btn-outline min-h-9 px-3 text-sm num shadow-[inset_0_0_0_var(--rule-width)_var(--accent)]" onClick={() => set((p) => { p.delete("min"); p.delete("max"); })}>{formatPrice(min)}–{max ? formatPrice(max) : "any"} ×</button></li>
            ) : null}
          </ul>
        )}

        {results.length === 0 ? (
          <div className="bg-surface p-6 sm:p-10 grid gap-4 justify-items-start">
            <h2 className="text-xl">No products match these filters</h2>
            <p className="max-w-measure">
              Try a wider price range or fewer brands. {emptyHint}
            </p>
            <div className="flex flex-wrap gap-3">
              <button type="button" className="btn btn-secondary" onClick={clearAll}>Clear all filters</button>
              <Link className="btn btn-outline" href="/support#contact">Ask us to find one</Link>
            </div>
          </div>
        ) : (
          <ul
            className={
              view === "grid"
                ? "grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-x-[var(--grid-gap)] gap-y-12"
                : "grid gap-8"
            }
          >
            {results.map((p, i) => (
              <li key={p.id}>
                <ProductCard product={p} layout={view} priority={i < 3}>
                  <CompareToggle product={p} />
                </ProductCard>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function Facet({
  legend,
  options,
  selected,
  onToggle,
}: {
  legend: string;
  options: { value: string; label: string }[];
  selected: string[];
  onToggle: (v: string) => void;
}) {
  if (options.length < 2) return null;
  return (
    <fieldset>
      <legend className="strong mb-2">{legend}</legend>
      <ul className="grid">
        {options.map((o) => (
          <li key={o.value}>
            <label className="flex items-center gap-3 min-h-[var(--tap)] cursor-pointer">
              <input type="checkbox" className="check" checked={selected.includes(o.value)} onChange={() => onToggle(o.value)} />
              <span className="num">{o.label}</span>
            </label>
          </li>
        ))}
      </ul>
    </fieldset>
  );
}

export function ListingFallback() {
  return (
    <div className="frame swiss gap-y-6" aria-busy="true" aria-label="Loading products">
      <div className="col-span-4 lg:col-span-3 skeleton h-64" />
      <ul className="col-span-4 lg:col-start-4 lg:col-span-9 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-[var(--grid-gap)]">
        {Array.from({ length: 6 }, (_, i) => (
          <li key={i} className="grid gap-2">
            <div className="skeleton aspect-[4/5]" />
            <div className="skeleton h-5 w-2/3" />
            <div className="skeleton h-5 w-1/3" />
          </li>
        ))}
      </ul>
    </div>
  );
}
