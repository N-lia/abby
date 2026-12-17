"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { categories, products, zones, type Product, type ZoneId } from "@/data/products";
import { useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/store";
import { ApplianceArt } from "./ApplianceArt";

/* ── Cart count (header) ─────────────────────────────────── */
export function CartCount({ format = "parens" }: { format?: "parens" | "plain" }) {
  const { count } = useCart();
  const label = `Cart, ${count} ${count === 1 ? "item" : "items"}`;
  return (
    <span aria-label={label} className="num">
      {format === "parens" ? `Cart (${count})` : count}
    </span>
  );
}

/* ── Add to cart: default / loading / added / out of stock ── */
export function AddToCart({ product, block = false }: { product: Product; block?: boolean }) {
  const { add } = useCart();
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  if (product.stock <= 0) {
    return (
      <button type="button" className={`btn btn-secondary ${block ? "btn-block" : ""}`} disabled>
        Out of stock
      </button>
    );
  }
  return (
    <>
      <button
        type="button"
        className={`btn btn-primary ${block ? "btn-block" : ""}`}
        aria-busy={state === "busy"}
        onClick={() => {
          if (state === "busy") return;
          setState("busy");
          timer.current = setTimeout(() => {
            add(product.id);
            setState("done");
            timer.current = setTimeout(() => setState("idle"), 2000);
          }, 250);
        }}
      >
        {state === "busy" && <span className="spinner" aria-hidden="true" />}
        {state === "done" ? "Added to cart" : "Add to cart"}
      </button>
      <span role="status" className="sr-only">
        {state === "done" ? `${product.name} added to cart` : ""}
      </span>
    </>
  );
}

/* ── Delivery estimate by zone ───────────────────────────── */
export function DeliveryEstimate({ product }: { product: Product }) {
  const id = useId();
  const [zone, setZone] = useState<ZoneId>("lagos-mainland");
  const est = product.deliveryEstimateByZone[zone];
  return (
    <div className="grid gap-2">
      <label htmlFor={id} className="text-sm font-bold">
        Deliver to
      </label>
      <select id={id} className="field" value={zone} onChange={(e) => setZone(e.target.value as ZoneId)}>
        {zones.map((z) => (
          <option key={z.id} value={z.id}>
            {z.name}
          </option>
        ))}
      </select>
      <p className="text-sm" aria-live="polite">
        Arrives in{" "}
        <strong className="num">
          {est.days[0]}–{est.days[1]} working days
        </strong>
        . Delivery costs <strong className="num">{est.fee === 0 ? "nothing" : formatPrice(est.fee)}</strong>
        {" "}<span className="text-ink-muted">[confirm rates]</span>.
      </p>
    </div>
  );
}

/* ── Gallery with thumbnails ─────────────────────────────── */
export function Gallery({ product, ground = "photo" }: { product: Product; ground?: "photo" | "paper" }) {
  const [i, setI] = useState(0);
  const views = ["front", "open", "detail"];
  return (
    <div className="grid gap-2">
      <div className="photo" role="img" aria-label={product.images[i].alt}>
        <ApplianceArt category={product.category} className={i === 1 ? "scale-x-[-1]" : i === 2 ? "w-3/4" : ""} />
        <span className="absolute top-2 right-2 num text-xs text-ink-muted">
          {i + 1}/{product.images.length}
        </span>
      </div>
      <div className="grid grid-cols-3 gap-2" role="group" aria-label="Choose photo">
        {product.images.map((img, n) => (
          <button
            key={n}
            type="button"
            onClick={() => setI(n)}
            aria-pressed={i === n}
            aria-label={`Show ${views[n]} view`}
            className={`photo aspect-square min-h-[var(--tap)] transition-opacity duration-[var(--dur-fast)] ${
              i === n ? "opacity-100 outline-2 outline-ink -outline-offset-2" : "opacity-60 hover:opacity-100"
            } ${ground === "paper" ? "bg-paper" : ""}`}
          >
            <ApplianceArt category={product.category} label={false} className="w-2/5" />
          </button>
        ))}
      </div>
    </div>
  );
}

/* ── Search with typo tolerance ──────────────────────────── */
const norm = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
function grams(s: string) {
  const t = ` ${s} `;
  const g = new Set<string>();
  for (let i = 0; i < t.length - 2; i++) g.add(t.slice(i, i + 3));
  return g;
}
function score(q: string, hay: string) {
  if (hay.includes(q)) return 1;
  const a = grams(q);
  const b = grams(hay);
  let hit = 0;
  a.forEach((x) => b.has(x) && hit++);
  return hit / a.size;
}
const index = products.map((p) => ({
  p,
  hay: norm(`${p.name} ${p.brand} ${p.model} ${categories.find((c) => c.id === p.category)?.name}`),
}));
const ALIASES: Record<string, string> = { fridge: "fridges", refrigerator: "fridges", tv: "tvs", television: "tvs", ac: "air conditioners", gen: "generator", washer: "washing machine" };

export function SearchBox({
  base,
  placeholder = "Search fridges, TVs, ACs…",
  size = "lg",
}: {
  base: string;
  placeholder?: string;
  size?: "lg" | "md";
}) {
  const id = useId();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const results = useMemo(() => {
    const n = norm(q);
    if (n.length < 2) return [];
    const query = ALIASES[n] ?? n;
    return index
      .map((r) => ({ ...r, s: score(query, r.hay) }))
      .filter((r) => r.s >= 0.34)
      .sort((x, y) => y.s - x.s)
      .slice(0, 5);
  }, [q]);

  return (
    <form
      role="search"
      action={`${base}`}
      className="relative"
      onSubmit={(e) => {
        if (results[0]) {
          e.preventDefault();
          router.push(`${base}/p/${results[0].p.slug}`);
        }
      }}
    >
      <label htmlFor={id} className="sr-only">
        Search products
      </label>
      <div className="flex gap-2">
        <input
          id={id}
          name="q"
          type="search"
          inputMode="search"
          autoComplete="off"
          enterKeyHint="search"
          placeholder={placeholder}
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          aria-controls={`${id}-list`}
          aria-expanded={open && results.length > 0}
          aria-autocomplete="list"
          role="combobox"
          className={`field ${size === "lg" ? "text-md min-h-14" : ""}`}
        />
        <button type="submit" className="btn btn-secondary shrink-0">
          Search
        </button>
      </div>
      {open && q.length >= 2 && (
        <div
          id={`${id}-list`}
          className="absolute left-0 right-0 top-full z-30 mt-1 bg-paper shadow-float rounded-ctl fade-in"
        >
          {results.length ? (
            <ul role="listbox" aria-label="Suggestions">
              {results.map(({ p }) => (
                <li key={p.id} role="option" aria-selected="false">
                  <Link
                    href={`${base}/p/${p.slug}`}
                    className="flex items-baseline justify-between gap-4 px-3 py-3 min-h-[var(--tap)] hover:bg-surface"
                  >
                    <span>
                      <span className="num text-xs text-ink-muted mr-2">{p.model}</span>
                      {p.brand} {p.name}
                    </span>
                    <span className="num text-sm shrink-0">{formatPrice(p.price)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-3 py-3 text-sm">
              Nothing matches “{q}”. Try a product type such as “fridge” or a size such as “1.5HP”.
            </p>
          )}
        </div>
      )}
    </form>
  );
}
