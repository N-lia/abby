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
import { showToast } from "@/lib/toast";
import { ApplianceArt, CategoryIcon } from "./ApplianceArt";

/* ── Header cart count ───────────────────────────────────── */
export function CartLink() {
  const { count, ready } = useCart();
  return (
    <Link
      href="/cart"
      className="btn btn-secondary btn-sm gap-2 pl-4 pr-2"
      aria-label={ready ? `Cart, ${count} ${count === 1 ? "item" : "items"}` : "Cart"}
    >
      Cart
      <span className="num grid place-items-center min-w-7 h-7 px-1 rounded-pill bg-sun text-on-sun text-xs">{ready ? count : "–"}</span>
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
      <button type="button" className={`${cls} btn-soft`} disabled>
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
            showToast({
              title: "Added to your cart",
              text: `${product.brand} ${product.name}, ${formatPrice(product.price)}`,
              action: { href: "/cart", label: "View cart" },
            });
          }, 200);
        }}
      >
        {state === "busy" && <span className="spinner" aria-hidden="true" />}
        {state === "done" ? "Add another" : "Add to cart"}
      </button>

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
          <Link href="/compare" className="btn btn-soft btn-sm ml-auto">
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
      className="btn btn-quiet text-sm gap-2"
      aria-pressed={on}
      disabled={list === undefined}
      onClick={() => toggleWishlist(product.id)}
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill={on ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
        <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />
      </svg>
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
        Where should we deliver?
      </label>
      <ZoneSelect id={id} value={zone} onChange={(z) => zoneStore.write(z)} />
      <div className="grid grid-cols-2 gap-2" aria-live="polite">
        <p className="bg-paper rounded-inner p-3 grid">
          <span className="text-xs soft">Arrives in</span>
          <strong className="num text-md">{est.days[0]}–{est.days[1]} days</strong>
        </p>
        <p className="bg-paper rounded-inner p-3 grid">
          <span className="text-xs soft">Delivery</span>
          <strong className="num text-md">{est.fee === 0 ? "Free" : formatPrice(est.fee)}</strong>
        </p>
      </div>
      <p className="text-sm soft">Working days. Or collect free from the shop. [Confirm rates.]</p>
    </div>
  );
}

/* ── Gallery ─────────────────────────────────────────────── */
export function Gallery({ product }: { product: Product }) {
  const [i, setI] = useState(0);
  const views = ["Front", "Open", "Detail"];
  return (
    <div className="grid gap-3">
      <div className="photo rounded-card bg-paper shadow-card lg:aspect-[5/4]" role="img" aria-label={product.images[i].alt}>
        <ApplianceArt
          category={product.category}
          className={`fade-in ${i === 1 ? "scale-x-[-1]" : i === 2 ? "w-3/4" : ""}`}
          key={i}
        />
        <span className="absolute top-3 right-3 num text-xs badge bg-mint">
          {i + 1}/{product.images.length}
        </span>
      </div>
      <div className="grid grid-cols-3 gap-3" role="group" aria-label="Product photos">
        {product.images.map((img, n) => (
          <button
            key={n}
            type="button"
            onClick={() => setI(n)}
            aria-pressed={i === n}
            aria-label={`${views[n]} view`}
            className={`photo bg-paper transition-opacity duration-[var(--dur-fast)] ${
              i === n ? "shadow-[inset_0_0_0_var(--field-width)_var(--brand)]" : "opacity-70 hover:opacity-100"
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
    <div className="inline-flex items-stretch bg-mint rounded-pill" role="group" aria-label={`Quantity of ${name}`}>
      <button
        type="button"
        className="btn btn-soft px-0 w-[var(--tap)] text-lg"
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
        className="btn btn-soft px-0 w-[var(--tap)] text-lg"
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
      <div className={`search-pill ${size === "lg" ? "p-1.5 shadow-card" : ""}`}>
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 ml-3 shrink-0 text-brand" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          id={id}
          name="q"
          type="search"
          inputMode="search"
          autoComplete="off"
          enterKeyHint="search"
          autoFocus={autoFocus}
          placeholder="Try “fridge”, “55 inch TV” or “1.5HP AC”"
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
          className={size === "lg" ? "min-h-12 text-md" : ""}
        />
        <button type="submit" className={`btn btn-secondary shrink-0 ${size === "lg" ? "min-h-12 px-6" : "btn-sm"}`}>
          Search
        </button>
      </div>
      {show && (
        <div id={`${id}-list`} className="absolute left-0 right-0 top-full mt-2 z-50 bg-paper rounded-card shadow-float overflow-hidden p-2 fade-in">
          {results.length ? (
            <ul role="listbox" aria-label="Suggestions">
              {results.map((p, n) => (
                <li key={p.id} id={`${id}-o${n}`} role="option" aria-selected={n === active}>
                  <Link
                    href={`/p/${p.slug}`}
                    onClick={() => rememberSearch(q)}
                    className={`grid grid-cols-[auto_1fr_auto] gap-x-3 px-3 py-2 min-h-[var(--tap)] items-center rounded-inner hover:bg-mint ${n === active ? "bg-mint" : ""}`}
                  >
                    <span className="chip-icon"><CategoryIcon category={p.category} className="size-4" /></span>
                    <span className="min-w-0 truncate">
                      {p.brand} {p.name}
                    </span>
                    <span className="num strong">{formatPrice(p.price)}</span>
                  </Link>
                </li>
              ))}
              <li>
                <button type="submit" className="w-full text-left px-3 py-2 min-h-[var(--tap)] link text-sm rounded-inner">
                  See all results for “{q.trim()}”
                </button>
              </li>
            </ul>
          ) : (
            <div className="p-3 text-sm grid gap-2">
              <p>Nothing matches “{q.trim()}”. Try one of these:</p>
              <p className="flex flex-wrap gap-2">
                {popularSearches.slice(0, 4).map((s) => (
                  <Link key={s} href={`/search?q=${encodeURIComponent(s)}`} className="chip chip-soft">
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
