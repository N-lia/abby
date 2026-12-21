"use client";

import Link from "next/link";
import { useState } from "react";
import { byId, products, zones } from "@/data/products";
import { AddToCart } from "@/components/client";
import { PageHead } from "@/components/product-bits";
import { addressStore, cart, ordersStore, warrantyStore, wishlistStore } from "@/lib/shop";
import { formatPrice } from "@/lib/store";

const sections = [
  { id: "orders", label: "Orders" },
  { id: "addresses", label: "Addresses" },
  { id: "warranty", label: "Warranty registrations" },
  { id: "wishlist", label: "Wishlist" },
];

export function AccountView() {
  const orders = ordersStore.useValue();
  const addresses = addressStore.useValue();
  const regs = warrantyStore.useValue();
  const wish = wishlistStore.useValue();
  const loading = orders === undefined;

  return (
    <>
      <PageHead title="Your account">
        <p>
          Orders, addresses, warranty registrations and your wishlist, saved on this device. Signing in to see them on any device comes with the customer system. [Backend placeholder.]
        </p>
      </PageHead>
      <div className="frame cols cols-flip lg:[--aside-w:15rem]">
        <nav aria-label="Account sections" className="sticky-aside">
          <ul className="scroll-row lg:grid lg:overflow-visible lg:mx-0 lg:px-0 gap-2">
            {sections.map((s) => (
              <li key={s.id}><a className="chip lg:w-full" href={`#${s.id}`}>{s.label}</a></li>
            ))}
          </ul>
        </nav>
        <div className="grid gap-5 min-w-0" aria-busy={loading}>
          <section id="orders" aria-labelledby="h-orders" className="card grid gap-4">
            <h2 id="h-orders" className="text-xl">Orders</h2>
            {loading ? <div className="skeleton h-24" /> : orders.length === 0 ? (
              <p className="soft">No orders yet. <Link className="link" href="/">Start shopping</Link></p>
            ) : (
              <table className="data">
                <caption className="sr-only">Your orders</caption>
                <thead>
                  <tr><th scope="col">Order</th><th scope="col">Date</th><th scope="col">Total</th><th scope="col"><span className="sr-only">Actions</span></th></tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id}>
                      <th scope="row" className="num strong">{o.id}</th>
                      <td className="num">{new Date(o.createdAt).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" })}</td>
                      <td className="num">{formatPrice(o.total)}</td>
                      <td className="text-right whitespace-nowrap">
                        <Link className="btn btn-soft btn-sm" href={`/order?id=${o.id}`}>Track</Link>
                        <button type="button" className="btn btn-outline btn-sm ml-2" onClick={() => o.lines.forEach((l) => byId(l.id) && cart.add(l.id, l.qty))}>
                          Reorder
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>

          <section id="addresses" aria-labelledby="h-addr" className="card grid gap-4">
            <h2 id="h-addr" className="text-xl">Addresses</h2>
            {loading ? <div className="skeleton h-24" /> : !addresses?.length ? (
              <p className="soft">Addresses you use at checkout are saved here.</p>
            ) : (
              <ul className="grid sm:grid-cols-2 gap-3">
                {addresses.map((a, i) => (
                  <li key={i} className="card-soft !p-4 grid gap-1">
                    <p className="strong">{a.name}</p>
                    <p>{a.street}, {a.area}, {a.city}</p>
                    <p className="text-sm">{zones.find((z) => z.id === a.zone)?.name}, <span className="num">{a.phone}</span></p>
                    <button type="button" className="btn btn-quiet text-sm justify-self-start" onClick={() => addressStore.update((cur) => cur.filter((_, n) => n !== i))}>
                      Delete
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <WarrantySection regs={regs} />

          <section id="wishlist" aria-labelledby="h-wish" className="card grid gap-4">
            <h2 id="h-wish" className="text-xl">Wishlist</h2>
            {wish === undefined ? <div className="skeleton h-24" /> : wish.length === 0 ? (
              <p className="soft">Tap “Save to wishlist” on any product to keep it here.</p>
            ) : (
              <ul className="grid gap-6">
                {wish.map(byId).filter(Boolean).map((p) => (
                  <li key={p!.id} className="grid sm:grid-cols-[1fr_auto_14rem] gap-3 items-center">
                    <Link className="link strong" href={`/p/${p!.slug}`}>{p!.brand} {p!.name}</Link>
                    <span className="num strong">{formatPrice(p!.price)}</span>
                    <AddToCart product={p!} size="md" />
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </>
  );
}

function WarrantySection({ regs }: { regs: ReturnType<typeof warrantyStore.useValue> }) {
  const [pid, setPid] = useState("");
  const [serial, setSerial] = useState("");
  const [date, setDate] = useState("");
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [done, setDone] = useState("");
  return (
    <section id="warranty" aria-labelledby="h-war" className="card grid gap-6">
      <h2 id="h-war" className="text-xl">Warranty registrations</h2>
      {regs && regs.length > 0 && (
        <table className="data">
          <caption className="sr-only">Registered products</caption>
          <thead><tr><th scope="col">Product</th><th scope="col">Serial</th><th scope="col">Bought</th><th scope="col">Covered until</th></tr></thead>
          <tbody>
            {regs.map((r) => {
              const p = byId(r.productId);
              const until = new Date(r.purchaseDate);
              until.setMonth(until.getMonth() + (p?.warrantyMonths ?? 0));
              return (
                <tr key={r.serial}>
                  <th scope="row">{p ? `${p.brand} ${p.name}` : r.productId}</th>
                  <td className="num">{r.serial}</td>
                  <td className="num">{r.purchaseDate}</td>
                  <td className="num strong">{until.toISOString().slice(0, 10)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
      <form
        className="grid gap-4 max-w-xl"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          const n: Record<string, string> = {};
          if (!pid) n.pid = "Choose the product.";
          if (serial.trim().length < 4) n.serial = "Enter the serial number from the rating plate on the back or side.";
          if (!date) n.date = "Enter the date you bought it.";
          setErrs(n);
          if (Object.keys(n).length) return;
          warrantyStore.update((cur) => [{ productId: pid, serial: serial.trim(), purchaseDate: date }, ...cur]);
          setDone(`Registered ${serial.trim()}.`);
          setSerial("");
        }}
      >
        <p className="soft">Register a product to make claims faster. You’ll find the serial number on the rating plate.</p>
        <div>
          <label htmlFor="w-p" className="label">Product</label>
          <select id="w-p" className="field" value={pid} onChange={(e) => setPid(e.target.value)} aria-invalid={errs.pid ? true : undefined} aria-describedby={errs.pid ? "w-p-err" : undefined}>
            <option value="">Choose…</option>
            {products.map((p) => <option key={p.id} value={p.id}>{p.brand} {p.name} ({p.model})</option>)}
          </select>
          {errs.pid && <span id="w-p-err" className="error-text">{errs.pid}</span>}
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="w-s" className="label">Serial number</label>
            <input id="w-s" className="field num uppercase" value={serial} onChange={(e) => setSerial(e.target.value)} autoComplete="off" autoCapitalize="characters" aria-invalid={errs.serial ? true : undefined} aria-describedby={errs.serial ? "w-s-err" : undefined} />
            {errs.serial && <span id="w-s-err" className="error-text">{errs.serial}</span>}
          </div>
          <div>
            <label htmlFor="w-d" className="label">Date bought</label>
            <input id="w-d" className="field num" type="date" value={date} max={new Date().toISOString().slice(0, 10)} onChange={(e) => setDate(e.target.value)} aria-invalid={errs.date ? true : undefined} aria-describedby={errs.date ? "w-d-err" : undefined} />
            {errs.date && <span id="w-d-err" className="error-text">{errs.date}</span>}
          </div>
        </div>
        <button type="submit" className="btn btn-secondary justify-self-start">Register product</button>
        <p role="status" className="text-sm strong text-success">{done}</p>
      </form>
    </section>
  );
}
