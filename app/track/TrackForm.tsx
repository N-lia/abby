"use client";

import Link from "next/link";
import { useState } from "react";
import { OrderDetail } from "@/components/OrderStatus";
import { PageHead } from "@/components/product-bits";
import { ordersStore, type Order } from "@/lib/shop";
import { store } from "@/lib/store";

export function TrackForm() {
  const [id, setId] = useState("");
  const [phone, setPhone] = useState("");
  const [err, setErr] = useState<{ id?: string; phone?: string; none?: boolean }>({});
  const [found, setFound] = useState<Order | null>(null);
  const [busy, setBusy] = useState(false);

  if (found) return <OrderDetail order={found} />;

  return (
    <>
      <PageHead title="Track an order">
        <p>Enter the order number from your confirmation (it starts with AB-) and the phone number you ordered with.</p>
      </PageHead>
      <div className="frame swiss">
        <form
          className="split-body grid gap-5 max-w-xl"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            const next: typeof err = {};
            const norm = id.trim().toUpperCase();
            if (!/^AB-\d{6}$/.test(norm)) next.id = "Enter the order number in the form AB-123456.";
            if (phone.replace(/\D/g, "").length < 10) next.phone = "Enter the phone number you used at checkout.";
            setErr(next);
            if (next.id || next.phone) return;
            setBusy(true);
            // No order backend yet: look up orders placed on this device.
            const o = ordersStore.read().find(
              (x) => x.id === norm && x.address.phone.replace(/\D/g, "").slice(-10) === phone.replace(/\D/g, "").slice(-10),
            );
            setBusy(false);
            if (o) setFound(o);
            else setErr({ none: true });
          }}
        >
          <div>
            <label htmlFor="t-id" className="label">Order number</label>
            <input id="t-id" className="field num uppercase" value={id} onChange={(e) => setId(e.target.value)} autoComplete="off" autoCapitalize="characters" placeholder="AB-123456" aria-invalid={err.id ? true : undefined} aria-describedby={err.id ? "t-id-err" : undefined} />
            {err.id && <span id="t-id-err" className="error-text">{err.id}</span>}
          </div>
          <div>
            <label htmlFor="t-phone" className="label">Phone number</label>
            <input id="t-phone" className="field" type="tel" inputMode="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} aria-invalid={err.phone ? true : undefined} aria-describedby={err.phone ? "t-phone-err" : undefined} />
            {err.phone && <span id="t-phone-err" className="error-text">{err.phone}</span>}
          </div>
          <button type="submit" className="btn btn-secondary justify-self-start" aria-busy={busy} disabled={busy}>Track order</button>
          {err.none && (
            <div role="alert" className="bg-surface p-4 grid gap-2">
              <p className="strong">We couldn’t find an order with those details.</p>
              <p className="text-sm">
                Check the number on your confirmation. Orders placed on another device can’t be looked up here until the order system is connected [backend placeholder].
                {" "}<a className="link" href={`https://wa.me/${store.whatsapp}`}>WhatsApp us</a> and we’ll check for you.
              </p>
            </div>
          )}
          <p className="text-sm"><Link className="link" href="/account">See all orders placed on this device</Link></p>
        </form>
      </div>
    </>
  );
}
