"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { zones, type Product, type ZoneId } from "@/data/products";
import {
  COMPARE_MAX,
  MAX_QTY,
  cart,
  compareStore,
  rememberSearch,
  toggleCompare,
  toggleWishlist,
  useCart,
  wishlistStore,
  zoneStore,
} from "@/lib/shop";
import { popularSearches, searchProducts } from "@/lib/search";
import { formatPrice } from "@/lib/store";
import { ApplianceArt } from "./ApplianceArt";

/* ── Header cart count ───────────────────────────────────── */
export function CartLink() {
  const { count, ready } = useCart();
  return (
    <Link href="/cart" className="tap dim-hover strong gap-1" aria-label={ready ? `Cart, ${count} ${count === 1 ? "item" : "items"}` : "Cart"}>
      Cart <span className="num">({ready ? count : "–"})</span>
    </Link>
  );
}

/* ── Add to cart: idle / busy / added / out of stock ─────── */
export function AddToCart({ product, size = "lg" }: { product: Product; size?: "lg" | "md" }) {
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const t = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (t.current) clearTimeout(t.current); }, []);
  const cls = `btn btn-block ${size === "lg" ? "btn-lg" : ""}`;

  if (product.stock <= 0) {
    return (
      <button type="button" className={`${cls} btn-secondary`} disabled>
        Out of stock
      </button>
    );
  }
  return (
    <div className="grid gap-2">
      <button
        type="button"
        className={`${cls} btn-primary`}
        aria-busy={state === "busy"}
        onClick={() => {
          if (state === "busy") return;
          setState("busy");
          t.current = setTimeout(() => {
            cart.add(product.id);
            setState("done");
          }, 200);
        }}
      >
        {state === "busy" && <span className="spinner" aria-hidden="true" />}
        {state === "done" ? "Add another" : "Add to cart"}
      </button>
      <p role="status" className="text-sm min-h-[1.5em]">
        {state === "done" && (
          <>
            Added. <Link href="/cart" className="link strong">Go to cart</Link>
          </>
        )}
      </p>
    </div>
  );
}

/* ── Compare + wishlist toggles ──────────────────────────── */
export function CompareToggle({ product }: { product: Product }) {
  const list = compareStore.useValue();
  const [msg, setMsg] = useState("");
  const on = list?.includes(product.id) ?? false;
  return (
    <div className="grid gap-1">
      <label className="flex items-center gap-2 text-sm min-h-[var(--tap)] cursor-pointer">
        <input
          type="checkbox"
          className="check"
          checked={on}
          disabled={list === undefined}
          onChange={() => {
            const r = toggleCompare(product.id);
            setMsg(r === "full" ? `You can compare up to ${COMPARE_MAX}. Remove one first.` : "");
          }}
        />
        Compare
        {on && (list?.length ?? 0) > 1 && (
          <Link href="/compare" className="link strong ml-auto">
            Compare {list?.length}
          </Link>
        )}
      </label>
      {msg && <p role="alert" className="text-sm text-danger strong">{msg}</p>}
    </div>
  );
}

export function WishlistToggle({ product }: { product: Product }) {
  const list = wishlistStore.useValue();
  const on = list?.includes(product.id) ?? false;
  return (
    <button
      type="button"
      className="btn btn-quiet text-sm"
      aria-pressed={on}
      disabled={list === undefined}
      onClick={() => toggleWishlist(product.id)}
    >
      {on ? "Saved to wishlist" : "Save to wishlist"}
    </button>
  );
}

/* ── Delivery estimate by zone (remembered) ──────────────── */
export function ZoneSelect({ id, value, onChange }: { id: string; value: ZoneId; onChange: (z: ZoneId) => void }) {
  return (
    <select id={id} className="field" value={value} onChange={(e) => onChange(e.target.value as ZoneId)} autoComplete="address-level1">
      {zones.map((z) => (
        <option key={z.id} value={z.id}>
          {z.name}
        </option>
      ))}
    </select>
  );
}

export function DeliveryEstimate({ product }: { product: Product }) {
  const id = useId();
  const zone = zoneStore.useValue() ?? "lagos-mainland";
  const est = product.deliveryEstimateByZone[zone];
  return (
    <div className="grid gap-2">
      <label htmlFor={id} className="label">
        Deliver to
      </label>
      <ZoneSelect id={id} value={zone} onChange={(z) => zoneStore.write(z)} />
      <p className="text-sm" aria-live="polite">
        Arrives in <strong className="num">{est.days[0]}–{est.days[1]} working days</strong>. Delivery{" "}
        <strong className="num">{est.fee === 0 ? "is free" : `costs ${formatPrice(est.fee)}`}</strong>, or collect free from the shop.
        {" "}[Confirm rates.]
      </p>
    </div>
  );
}

/* ── Gallery ─────────────────────────────────────────────── */
export function Gallery({ product }: { product: Product }) {
  const [i, setI] = useState(0);
  const views = ["Front", "Open", "Detail"];
  return (
    <div className="grid gap-[var(--grid-gap)]">
      <div className="photo" role="img" aria-label={product.images[i].alt}>
        <ApplianceArt
          category={product.category}
          className={`fade-in ${i === 1 ? "scale-x-[-1]" : i === 2 ? "w-3/4" : ""}`}
          key={i}
        />
        <span className="absolute top-2 right-2 num text-xs">
          {i + 1}/{product.images.length}
        </span>
      </div>
      <div className="grid grid-cols-3 gap-[var(--grid-gap)]" role="group" aria-label="Product photos">
        {product.images.map((img, n) => (
          <button
            key={n}
            type="button"
            onClick={() => setI(n)}
            aria-pressed={i === n}
            aria-label={`${views[n]} view`}
            className={`photo aspect-square transition-opacity duration-[var(--dur-fast)] ${
              i === n ? "outline-[length:var(--rule-width)] outline-solid outline-ink -outline-offset-2" : "opacity-60 hover:opacity-100"
            }`}
          >
            <ApplianceArt category={product.category} label={false} className="w-2/5" />
          </button>
        ))}
      </div>
    </div>
  );
}

/* ── Quantity stepper ────────────────────────────────────── */
export function QtyStepper({ id, qty, name }: { id: string; qty: number; name: string }) {
  return (
    <div className="inline-flex items-stretch" role="group" aria-label={`Quantity of ${name}`}>
      <button
        type="button"
        className="btn btn-outline px-0 w-[var(--tap)] rounded-none"
        onClick={() => cart.setQty(id, qty - 1)}
        disabled={qty <= 1}
        aria-label="One fewer"
      >
        −
      </button>
      <output className="num strong w-[var(--tap)] grid place-items-center" aria-live="polite" aria-label={`Quantity ${qty}`}>
        {qty}
      </output>
      <button
        type="button"
        className="btn btn-outline px-0 w-[var(--tap)] rounded-none"
        onClick={() => cart.setQty(id, qty + 1)}
        disabled={qty >= MAX_QTY}
        aria-label="One more"
      >
        +
      </button>
    </div>
  );
}

/* ── Search box with typo-tolerant suggestions ───────────── */
export function SearchBox({ size = "md", autoFocus = false, initial = "" }: { size?: "lg" | "md"; autoFocus?: boolean; initial?: string }) {
  const id = useId();
  const router = useRouter();
  const [q, setQ] = useState(initial);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const results = useMemo(() => searchProducts(q, 5), [q]);
  const show = open && q.trim().length >= 2;

  function go(query: string) {
    const v = query.trim();
    if (!v) return;
    rememberSearch(v);
    setOpen(false);
    router.push(`/search?q=${encodeURIComponent(v)}`);
  }

  return (
    <form
      role="search"
      action="/search"
      className="relative"
      onSubmit={(e) => {
        e.preventDefault();
        if (active >= 0 && results[active]) {
          rememberSearch(q);
          setOpen(false);
          router.push(`/p/${results[active].slug}`);
        } else go(q);
      }}
    >
      <label htmlFor={id} className="sr-only">
        Search products
      </label>
      <div className="flex">
        <input
          id={id}
          name="q"
          type="search"
          inputMode="search"
          autoComplete="off"
          enterKeyHint="search"
          autoFocus={autoFocus}
          placeholder="Search fridges, TVs, 1.5HP AC…"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
            setActive(-1);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          onKeyDown={(e) => {
            if (!show || !results.length) return;
            if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)); }
            if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, -1)); }
            if (e.key === "Escape") setOpen(false);
          }}
          role="combobox"
          aria-expanded={show && results.length > 0}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? `${id}-o${active}` : undefined}
          className={`field border-r-0 ${size === "lg" ? "min-h-14 text-md" : ""}`}
        />
        <button type="submit" className={`btn btn-secondary rounded-none shrink-0 ${size === "lg" ? "min-h-14 px-6" : "px-4"}`}>
          Search
        </button>
      </div>
      {show && (
        <div id={`${id}-list`} className="absolute left-0 right-0 top-full z-50 bg-paper shadow-float fade-in">
          {results.length ? (
            <ul role="listbox" aria-label="Suggestions">
              {results.map((p, n) => (
                <li key={p.id} id={`${id}-o${n}`} role="option" aria-selected={n === active}>
                  <Link
                    href={`/p/${p.slug}`}
                    onClick={() => rememberSearch(q)}
                    className={`grid grid-cols-[1fr_auto] gap-x-4 px-3 py-2 min-h-[var(--tap)] items-center hover:bg-surface ${n === active ? "bg-surface" : ""}`}
                  >
                    <span className="min-w-0 truncate">
                      {p.brand} {p.name}
                    </span>
                    <span className="num strong">{formatPrice(p.price)}</span>
                  </Link>
                </li>
              ))}
              <li>
                <button type="submit" className="w-full text-left px-3 py-2 min-h-[var(--tap)] link text-sm">
                  See all results for “{q.trim()}”
                </button>
              </li>
            </ul>
          ) : (
            <div className="p-3 text-sm grid gap-2">
              <p>Nothing matches “{q.trim()}”. Try one of these:</p>
              <p className="flex flex-wrap gap-x-4">
                {popularSearches.slice(0, 4).map((s) => (
                  <Link key={s} href={`/search?q=${encodeURIComponent(s)}`} className="link tap">
                    {s}
                  </Link>
                ))}
              </p>
            </div>
          )}
        </div>
      )}
    </form>
  );
}
