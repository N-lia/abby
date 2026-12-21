"use client";

import { byId, type Product, type ZoneId } from "@/data/products";
import { createLocalStore, isArrayOf, isObj } from "./local-store";

/* ── Cart ─────────────────────────────────────────────────── */
export interface CartLine {
  id: string;
  qty: number;
  savedForLater?: boolean;
}
const isLine = (x: unknown) => isObj(x) && typeof x.id === "string" && Number.isFinite(x.qty);
export const cartStore = createLocalStore<CartLine[]>("abby.cart.v1", [], isArrayOf<CartLine>(isLine));
export const MAX_QTY = 10;

export function useCart() {
  const lines = cartStore.useValue();
  const active = (lines ?? []).filter((l) => !l.savedForLater && byId(l.id));
  return {
    ready: lines !== undefined,
    lines: lines ?? [],
    active,
    saved: (lines ?? []).filter((l) => l.savedForLater && byId(l.id)),
    count: active.reduce((n, l) => n + l.qty, 0),
  };
}

export const cart = {
  add(id: string, qty = 1) {
    cartStore.update((cur) => {
      const hit = cur.find((l) => l.id === id);
      if (!hit) return [...cur, { id, qty }];
      return cur.map((l) => (l.id === id ? { id, qty: Math.min((l.savedForLater ? 0 : l.qty) + qty, MAX_QTY) } : l));
    });
  },
  setQty(id: string, qty: number) {
    cartStore.update((cur) => cur.map((l) => (l.id === id ? { ...l, qty: Math.max(1, Math.min(qty, MAX_QTY)) } : l)));
  },
  remove(id: string) {
    cartStore.update((cur) => cur.filter((l) => l.id !== id));
  },
  toggleSaved(id: string) {
    cartStore.update((cur) => cur.map((l) => (l.id === id ? { ...l, savedForLater: !l.savedForLater } : l)));
  },
  clearActive() {
    cartStore.update((cur) => cur.filter((l) => l.savedForLater));
  },
};

/* ── Delivery maths ───────────────────────────────────────── */
/**
 * Assumption (confirm with ABBY): one delivery per order. The fee is the
 * highest single-item fee for the zone (big items set the van size), and the
 * arrival window is the slowest item's window.
 */
export function deliveryFor(items: { product: Product; qty: number }[], zone: ZoneId) {
  if (!items.length) return { fee: 0, days: [0, 0] as [number, number] };
  let fee = 0;
  let min = 0;
  let max = 0;
  for (const { product } of items) {
    const e = product.deliveryEstimateByZone[zone];
    fee = Math.max(fee, e.fee);
    min = Math.max(min, e.days[0]);
    max = Math.max(max, e.days[1]);
  }
  return { fee, days: [min, max] as [number, number] };
}

export const zoneStore = createLocalStore<ZoneId>(
  "abby.zone.v1",
  "lagos-mainland",
  (v): v is ZoneId => typeof v === "string" && ["lagos-mainland", "lagos-island", "abuja", "other-states"].includes(v),
);

/* ── Compare (max 4) ──────────────────────────────────────── */
export const COMPARE_MAX = 4;
export const compareStore = createLocalStore<string[]>("abby.compare.v1", [], isArrayOf<string>((x) => typeof x === "string"));
export function toggleCompare(id: string): "added" | "removed" | "full" {
  const cur = compareStore.read();
  if (cur.includes(id)) {
    compareStore.write(cur.filter((x) => x !== id));
    return "removed";
  }
  if (cur.length >= COMPARE_MAX) return "full";
  compareStore.write([...cur, id]);
  return "added";
}

/* ── Wishlist ─────────────────────────────────────────────── */
export const wishlistStore = createLocalStore<string[]>("abby.wishlist.v1", [], isArrayOf<string>((x) => typeof x === "string"));
export function toggleWishlist(id: string) {
  wishlistStore.update((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [id, ...cur]));
}

/* ── Recent searches ──────────────────────────────────────── */
export const recentStore = createLocalStore<string[]>("abby.recent.v1", [], isArrayOf<string>((x) => typeof x === "string"));
export function rememberSearch(q: string) {
  const v = q.trim();
  if (v.length < 2) return;
  recentStore.update((cur) => [v, ...cur.filter((x) => x.toLowerCase() !== v.toLowerCase())].slice(0, 6));
}

/* ── Orders (local copy until a backend exists) ───────────── */
export type OrderStatus = "placed" | "confirmed" | "dispatched" | "delivered";
export type PaymentMethod = "paystack" | "pay-on-delivery";
export interface Address {
  name: string;
  phone: string;
  email: string;
  street: string;
  area: string;
  city: string;
  zone: ZoneId;
  notes?: string;
}
export interface Order {
  id: string;
  createdAt: string;
  lines: { id: string; qty: number; price: number; name: string }[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  delivery: "deliver" | "pickup";
  days: [number, number];
  address: Address;
  payment: PaymentMethod;
  paymentRef?: string;
  /** "unverified" = paid in the browser, but no server has confirmed it with Paystack yet. */
  paymentState: "paid" | "unverified" | "due-on-delivery" | "verify-failed";
  status: OrderStatus;
}
const isOrder = (x: unknown) => isObj(x) && typeof x.id === "string" && Array.isArray(x.lines);
export const ordersStore = createLocalStore<Order[]>("abby.orders.v1", [], isArrayOf<Order>(isOrder));

const isAddress = (x: unknown) => isObj(x) && typeof x.street === "string";
export const addressStore = createLocalStore<Address[]>("abby.addresses.v1", [], isArrayOf<Address>(isAddress));

export interface WarrantyReg {
  productId: string;
  serial: string;
  purchaseDate: string;
  orderId?: string;
}
const isReg = (x: unknown) => isObj(x) && typeof x.serial === "string";
export const warrantyStore = createLocalStore<WarrantyReg[]>("abby.warranty.v1", [], isArrayOf<WarrantyReg>(isReg));

export function newOrderId() {
  const n = new Uint32Array(1);
  crypto.getRandomValues(n);
  return `AB-${String(n[0] % 1_000_000).padStart(6, "0")}`;
}

/* ── Recently viewed (newest first, max 12) ───────────────── */
export const viewedStore = createLocalStore<string[]>("abby.viewed.v1", [], isArrayOf<string>((x) => typeof x === "string"));
export function rememberView(id: string) {
  viewedStore.update((cur) => [id, ...cur.filter((x) => x !== id)].slice(0, 12));
}
