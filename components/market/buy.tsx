"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import type { Product } from "@/data/products";
import { photoKeyFor } from "@/data/photos";
import { cart } from "@/lib/shop";
import { formatPrice } from "@/lib/store";
import { showToast } from "@/lib/toast";
import { ProductPhoto } from "../ProductPhoto";

/** Adds one to the cart and goes straight to checkout. */
export function BuyNow({ product }: { product: Product }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  if (product.stock <= 0) return null;
  return (
    <button
      type="button"
      className="btn btn-secondary btn-block btn-lg"
      aria-busy={busy}
      onClick={() => {
        if (busy) return;
        setBusy(true);
        cart.add(product.id);
        router.push("/checkout");
      }}
    >
      {busy && <span className="spinner" aria-hidden="true" />}
      Buy now
    </button>
  );
}

/** "Goes well with": tick what you want and add it all in one go. */
export function Bundle({ product, extras }: { product: Product; extras: Product[] }) {
  const id = useId();
  const items = [product, ...extras].filter((p) => p.stock > 0);
  const [picked, setPicked] = useState<string[]>(items.map((p) => p.id));
  if (items.length < 2) return null;
  const chosen = items.filter((p) => picked.includes(p.id));
  const total = chosen.reduce((n, p) => n + p.price, 0);
  return (
    <section className="card grid gap-4" aria-labelledby={`${id}-h`}>
      <h2 id={`${id}-h`} className="text-xl">Buy it with</h2>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_16rem] lg:items-center">
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((p, i) => (
            <li key={p.id}>
              <label className="choice !p-3 grid grid-cols-[auto_4rem_1fr] items-center gap-3 cursor-pointer h-full">
                <input
                  type="checkbox"
                  className="check"
                  checked={picked.includes(p.id)}
                  onChange={(e) => setPicked((cur) => (e.target.checked ? [...cur, p.id] : cur.filter((x) => x !== p.id)))}
                />
                <span className="photo size-16"><ProductPhoto photo={photoKeyFor(p)} sizes="4rem" /></span>
                <span className="grid min-w-0 text-sm leading-snug">
                  <span className="strong line-clamp-2">{i === 0 ? "This item: " : ""}{p.name}</span>
                  <span className="num">{formatPrice(p.price)}</span>
                </span>
              </label>
            </li>
          ))}
        </ul>
        <div className="grid gap-2 content-start">
          <p className="text-sm soft">Total for {chosen.length} {chosen.length === 1 ? "item" : "items"}</p>
          <p className="num text-2xl font-extrabold" aria-live="polite">{formatPrice(total)}</p>
          <button
            type="button"
            className="btn btn-primary btn-block"
            disabled={!chosen.length}
            onClick={() => {
              chosen.forEach((p) => cart.add(p.id));
              showToast({
                title: `Added ${chosen.length} ${chosen.length === 1 ? "item" : "items"} to your cart`,
                text: `${formatPrice(total)} in total`,
                action: { href: "/cart", label: "View cart" },
              });
            }}
          >
            Add {chosen.length === items.length ? "all" : chosen.length} to cart
          </button>
          <Link href="/support#delivery" className="link text-sm">One delivery fee per order [confirm]</Link>
        </div>
      </div>
    </section>
  );
}
