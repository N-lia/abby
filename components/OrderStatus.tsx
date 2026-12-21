"use client";

import Link from "next/link";
import { zones } from "@/data/products";
import type { Order } from "@/lib/shop";
import { formatPrice, store } from "@/lib/store";

const STEPS: { id: Order["status"]; label: string; text: string }[] = [
  { id: "placed", label: "Order placed", text: "We have your order." },
  { id: "confirmed", label: "Confirmed", text: "We call you to confirm stock and the delivery day." },
  { id: "dispatched", label: "On the way", text: "The van is out. The driver calls before arriving." },
  { id: "delivered", label: "Delivered", text: "Unpacked, switched on and checked with you." },
];

const PAY: Record<Order["paymentState"], string> = {
  paid: "Paid and confirmed with Paystack.",
  unverified: "Paid through Paystack. We confirm the payment before dispatch.",
  "due-on-delivery": "Pay on delivery, by transfer or card.",
  "verify-failed": "We couldn’t confirm this payment. We’ll call you before doing anything else.",
};

export function OrderDetail({ order: o, isNew }: { order: Order; isNew?: boolean }) {
  const at = STEPS.findIndex((s) => s.id === o.status);
  const zone = zones.find((z) => z.id === o.address.zone)?.name;
  return (
    <div className="frame grid gap-5 pt-6">
      <header className="card-soft grid gap-3">
        <h1 className="text-2xl">{isNew ? "Thank you! Your order is in." : `Order ${o.id}`}</h1>
        <p className="text-lg num">
          Order number <strong className="bg-sun rounded-pill px-3 py-0.5">{o.id}</strong>
        </p>
        <p className="text-md soft max-w-measure">
          Keep this number. You’ll need it to track the order or claim the warranty. {isNew && "We’ve also sent it to your email and phone [confirm]."}
        </p>
      </header>

      <div className="cols cols-flip">
      <section className="card" aria-labelledby="h-status">
        <h2 id="h-status" className="text-xl mb-6">Status</h2>
        <ol className="grid gap-6">
          {STEPS.map((s, i) => {
            const done = i <= at;
            return (
              <li key={s.id} aria-current={i === at ? "step" : undefined} className="grid grid-cols-[1.25rem_1fr] gap-3">
                <span aria-hidden="true" className={`mt-1 size-5 rounded-pill ${done ? (i === at ? "bg-sun shadow-[inset_0_0_0_var(--field-width)_var(--brand)]" : "bg-brand") : "bg-mint"}`} />
                <span>
                  <span className="strong block">
                    {s.label}
                    <span className="sr-only">{done ? (i === at ? " (current step)" : " (done)") : " (not yet)"}</span>
                  </span>
                  <span className="text-sm soft">{s.text}</span>
                </span>
              </li>
            );
          })}
        </ol>
        <p className="text-sm soft mt-6">Live status updates need the order system to be connected. [Backend placeholder.]</p>
      </section>

      <div className="grid gap-5 content-start min-w-0">
        <section aria-labelledby="h-next" className="card grid gap-3">
          <h2 id="h-next" className="text-xl">What happens next</h2>
          <p className="text-md">
            {o.delivery === "pickup"
              ? `Collect from ${store.address} during ${store.hours}. Bring this order number and an ID.`
              : `We’ll call ${o.address.phone} to agree a delivery day. Expect it in ${o.days[0]}–${o.days[1]} working days to ${o.address.area}, ${o.address.city} (${zone}).`}
          </p>
          <p className="text-md">{PAY[o.paymentState]}</p>
        </section>

        <div className="card !p-4">
        <table className="facts">
          <caption><span>Your order</span><span className="num">{o.id}</span></caption>
          <tbody>
            {o.lines.map((l) => (
              <tr key={l.id}>
                <th scope="row">{l.name} <span className="num">× {l.qty}</span></th>
                <td>{formatPrice(l.price * l.qty)}</td>
              </tr>
            ))}
            <tr><th scope="row">{o.delivery === "pickup" ? "Collection" : "Delivery"}</th><td>{o.deliveryFee ? formatPrice(o.deliveryFee) : "Free"}</td></tr>
            {o.paymentRef && <tr><th scope="row">Paystack reference</th><td className="break-all">{o.paymentRef}</td></tr>}
          </tbody>
          <tfoot>
            <tr><th scope="row">Total</th><td>{formatPrice(o.total)}</td></tr>
          </tfoot>
        </table>
        </div>

        <section aria-labelledby="h-help" className="card-brand grid gap-3">
          <h2 id="h-help" className="text-lg">Questions about this order?</h2>
          <p className="flex flex-wrap gap-3">
            <a className="btn btn-primary" href={`https://wa.me/${store.whatsapp}?text=${encodeURIComponent(`Hello ABBY, about order ${o.id}`)}`}>Chat on WhatsApp</a>
            <a className="btn btn-outline" href={store.phoneHref}>Call {store.phone}</a>
          </p>
          <p><Link className="btn btn-outline" href="/">Continue shopping</Link></p>
        </section>
      </div>
      </div>
    </div>
  );
}
