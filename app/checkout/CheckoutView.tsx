"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { ZoneId } from "@/data/products";
import { SummaryTable, useTotals } from "@/components/OrderSummary";
import { ZoneSelect } from "@/components/client";
import {
  addressStore,
  cart,
  newOrderId,
  ordersStore,
  useCart,
  zoneStore,
  type Address,
  type Order,
  type PaymentMethod,
} from "@/lib/shop";
import { formatPrice, store } from "@/lib/store";
import { loadPaystack, PAYSTACK_KEY, verifyPayment } from "@/lib/paystack";

type Fields = Omit<Address, "zone">;
type Errors = Partial<Record<keyof Fields | "payment", string>>;
const LAGOS: ZoneId[] = ["lagos-mainland", "lagos-island"];

function validate(f: Fields, method: "deliver" | "pickup"): Errors {
  const e: Errors = {};
  if (f.name.trim().length < 2) e.name = "Enter the name of the person receiving the order.";
  const digits = f.phone.replace(/\D/g, "");
  if (!/^(0\d{10}|234\d{10})$/.test(digits)) e.phone = "Enter a Nigerian phone number, for example 0803 123 4567.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = "Enter an email address, for example name@example.com. We send your receipt there.";
  if (method === "deliver") {
    if (f.street.trim().length < 5) e.street = "Enter the house number and street.";
    if (f.area.trim().length < 2) e.area = "Enter the area or estate.";
    if (f.city.trim().length < 2) e.city = "Enter the town or city.";
  }
  return e;
}

const LABELS: Record<keyof Fields, string> = {
  name: "Full name",
  phone: "Phone number",
  email: "Email",
  street: "House number and street",
  area: "Area or estate",
  city: "Town or city",
  notes: "Delivery notes (optional)",
};

export function CheckoutView() {
  const router = useRouter();
  const { ready, active } = useCart();
  const savedZone = zoneStore.useValue() ?? "lagos-mainland";
  const [zone, setZone] = useState<ZoneId>(savedZone);
  const [method, setMethod] = useState<"deliver" | "pickup">("deliver");
  const [payment, setPayment] = useState<PaymentMethod>(PAYSTACK_KEY ? "paystack" : "pay-on-delivery");
  const [f, setF] = useState<Fields>({ name: "", phone: "", email: "", street: "", area: "", city: "", notes: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const prefilled = useRef(false);
  const totals = useTotals(active, zone, method === "pickup");

  // Prefill from the last saved address once storage is ready.
  const saved = addressStore.useValue();
  useEffect(() => {
    if (prefilled.current || !saved?.length) return;
    prefilled.current = true;
    const a = saved[0];
     
    setF({ name: a.name, phone: a.phone, email: a.email, street: a.street, area: a.area, city: a.city, notes: a.notes ?? "" });
    setZone(a.zone);
  }, [saved]);

  const podAllowed = method === "pickup" || LAGOS.includes(zone);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (!podAllowed && payment === "pay-on-delivery" && PAYSTACK_KEY) setPayment("paystack");
  }, [podAllowed, payment]);

  if (!ready) {
    return <div className="frame py-12" aria-busy="true"><div className="skeleton h-96" /></div>;
  }
  if (!active.length) {
    return (
      <div className="frame swiss gap-y-6 py-12">
        <h1 className="split-head text-2xl">Your cart is empty</h1>
        <div className="split-body grid gap-4 justify-items-start">
          <p className="text-md">There’s nothing to check out yet.</p>
          <Link className="btn btn-secondary" href="/">Start shopping</Link>
        </div>
      </div>
    );
  }

  const field = (k: keyof Fields, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div>
      <label htmlFor={`co-${k}`} className="label">{LABELS[k]}</label>
      <input
        id={`co-${k}`}
        name={k}
        className="field"
        value={f[k] ?? ""}
        onChange={(e) => {
          setF((cur) => ({ ...cur, [k]: e.target.value }));
          if (errors[k]) setErrors((cur) => ({ ...cur, [k]: undefined }));
        }}
        aria-invalid={errors[k] ? true : undefined}
        aria-describedby={errors[k] ? `co-${k}-err` : undefined}
        {...props}
      />
      {errors[k] && <span id={`co-${k}-err`} className="error-text">{errors[k]}</span>}
    </div>
  );

  async function placeOrder(e: React.FormEvent) {
    e.preventDefault();
    setNotice("");
    const errs = validate(f, method);
    if (payment === "pay-on-delivery" && !podAllowed) errs.payment = "Pay on delivery is only available in Lagos. Choose Paystack or collect from the shop.";
    if (payment === "paystack" && !PAYSTACK_KEY) errs.payment = "Card payment isn’t set up on this preview yet. Choose pay on delivery.";
    setErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) {
      document.getElementById(first === "payment" ? "co-payment" : `co-${first}`)?.focus();
      return;
    }

    const address: Address = { ...f, zone };
    const order: Order = {
      id: newOrderId(),
      createdAt: new Date().toISOString(),
      lines: totals.items.map(({ product: p, qty }) => ({ id: p.id, qty, price: p.price, name: `${p.brand} ${p.name}` })),
      subtotal: totals.subtotal,
      deliveryFee: totals.fee,
      total: totals.total,
      delivery: method,
      days: totals.days,
      address,
      payment,
      paymentState: payment === "pay-on-delivery" ? "due-on-delivery" : "unverified",
      status: "placed",
    };

    const finish = (o: Order) => {
      ordersStore.update((cur) => [o, ...cur]);
      addressStore.update((cur) => [address, ...cur.filter((a) => a.street !== address.street)].slice(0, 5));
      zoneStore.write(zone);
      cart.clearActive();
      router.push(`/order?id=${encodeURIComponent(o.id)}&new=1`);
    };

    if (payment === "pay-on-delivery") {
      setBusy(true);
      finish(order);
      return;
    }

    setBusy(true);
    try {
      const Paystack = await loadPaystack();
      const popup = new Paystack();
      popup.newTransaction({
        key: PAYSTACK_KEY!,
        email: f.email.trim(),
        amount: order.total * 100, // kobo
        currency: "NGN",
        reference: `${order.id}-${Date.now()}`,
        metadata: { order_id: order.id, phone: f.phone, custom_fields: [] },
        onSuccess: async (tx: { reference: string }) => {
          const state = await verifyPayment(tx.reference, order.total);
          finish({ ...order, paymentRef: tx.reference, paymentState: state });
        },
        onCancel: () => {
          setBusy(false);
          setNotice("Payment cancelled. Nothing was charged. You can try again or choose pay on delivery.");
        },
        onError: () => {
          setBusy(false);
          setNotice("Paystack couldn’t start the payment. Check your connection and try again.");
        },
      });
    } catch {
      setBusy(false);
      setNotice("We couldn’t load Paystack. Check your connection and try again, or choose pay on delivery.");
    }
  }

  const errorList = Object.entries(errors).filter(([, v]) => v) as [string, string][];
  const payLabel = payment === "paystack" ? `Pay ${formatPrice(totals.total)}` : `Place order, pay ${formatPrice(totals.total)} on delivery`;

  return (
    <div className="frame swiss gap-y-8 pt-8">
      <h1 className="col-span-4 lg:col-span-12 text-2xl">Checkout</h1>

      {/* Summary first on mobile (collapsible), sticky on desktop: always visible */}
      <aside className="col-span-4 lg:col-start-9 lg:col-span-4 lg:row-start-2 lg:row-span-3 self-start lg:sticky lg:top-28 grid gap-3" aria-label="Order summary">
        <details className="lg:hidden bg-surface p-4">
          <summary className="cursor-pointer strong flex justify-between gap-4 min-h-[var(--tap)] items-center">
            <span>Show order summary</span>
            <span className="num">{formatPrice(totals.total)}</span>
          </summary>
          <div className="mt-4"><SummaryTable {...totals} pickup={method === "pickup"} /></div>
        </details>
        <div className="hidden lg:block"><SummaryTable {...totals} pickup={method === "pickup"} /></div>
        <Link href="/cart" className="link text-sm justify-self-start">Change items in your cart</Link>
      </aside>

      <form className="col-span-4 lg:col-span-7 grid gap-12" noValidate onSubmit={placeOrder} aria-label="Checkout">
        {errorList.length > 0 && (
          <div role="alert" className="p-4 shadow-[inset_0_0_0_var(--rule-width)_var(--danger)] grid gap-2">
            <h2 className="text-md text-danger">Check {errorList.length === 1 ? "this field" : `these ${errorList.length} fields`}</h2>
            <ul className="grid gap-1 text-sm">
              {errorList.map(([k, msg]) => (
                <li key={k}><a className="link" href={`#co-${k}`}>{msg}</a></li>
              ))}
            </ul>
          </div>
        )}

        <fieldset className="grid gap-4">
          <legend className="text-xl mb-4 strong tracking-heading">Your details</legend>
          {field("name", { autoComplete: "name", required: true })}
          <div className="grid gap-4 sm:grid-cols-2">
            {field("phone", { type: "tel", inputMode: "tel", autoComplete: "tel", required: true, placeholder: "0803 123 4567" })}
            {field("email", { type: "email", inputMode: "email", autoComplete: "email", required: true })}
          </div>
          <p className="text-sm">No account needed. We’ll text and email your order number. [Confirm.]</p>
        </fieldset>

        <fieldset className="grid gap-4">
          <legend className="text-xl mb-4 strong tracking-heading">Delivery</legend>
          <div className="grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label="Delivery option">
            {(
              [
                ["deliver", "Deliver to me", `${totals.days[0]}–${totals.days[1]} working days`],
                ["pickup", "Collect from the shop", "Free. Usually ready the same day [confirm]"],
              ] as const
            ).map(([v, label, hint]) => (
              <label key={v} className={`flex gap-3 p-4 cursor-pointer ${method === v ? "shadow-[inset_0_0_0_var(--rule-width)_var(--ink)]" : "shadow-[inset_0_0_0_var(--hairline)_var(--ink)]"}`}>
                <input type="radio" className="check mt-0.5" name="method" value={v} checked={method === v} onChange={() => setMethod(v)} />
                <span>
                  <span className="strong block">{label}</span>
                  <span className="text-sm">{hint}</span>
                </span>
              </label>
            ))}
          </div>
          {method === "deliver" ? (
            <>
              <div>
                <label htmlFor="co-zone" className="label">Delivery area</label>
                <ZoneSelect id="co-zone" value={zone} onChange={setZone} />
                <span className="hint">Delivery fee for this area: <strong className="num">{totals.fee === 0 ? "free" : formatPrice(totals.fee)}</strong></span>
              </div>
              {field("street", { autoComplete: "street-address", required: true })}
              <div className="grid gap-4 sm:grid-cols-2">
                {field("area", { autoComplete: "address-level3", required: true })}
                {field("city", { autoComplete: "address-level2", required: true })}
              </div>
              {field("notes", { autoComplete: "off", placeholder: "Landmark, gate code, best time to call" })}
            </>
          ) : (
            <p className="text-md">Collect from {store.address}, {store.hours}. Bring your order number and ID.</p>
          )}
        </fieldset>

        <fieldset className="grid gap-4" id="co-payment" tabIndex={-1} aria-describedby={errors.payment ? "co-payment-err" : undefined}>
          <legend className="text-xl mb-4 strong tracking-heading">Payment</legend>
          <div className="grid gap-2" role="radiogroup" aria-label="Payment method">
            {(
              [
                ["paystack", "Card, bank transfer or USSD", PAYSTACK_KEY ? "Through Paystack’s secure window. ABBY never sees your card details." : "Not set up on this preview yet (needs a Paystack key).", !PAYSTACK_KEY],
                ["pay-on-delivery", "Pay on delivery", podAllowed ? "Pay by transfer or card when it arrives. Lagos only [confirm]." : "Only available for Lagos deliveries or shop collection.", !podAllowed],
              ] as const
            ).map(([v, label, hint, disabled]) => (
              <label key={v} className={`flex gap-3 p-4 ${disabled ? "opacity-45 cursor-not-allowed" : "cursor-pointer"} ${payment === v ? "shadow-[inset_0_0_0_var(--rule-width)_var(--ink)]" : "shadow-[inset_0_0_0_var(--hairline)_var(--ink)]"}`}>
                <input type="radio" className="check mt-0.5" name="payment" value={v} checked={payment === v} disabled={disabled} onChange={() => setPayment(v)} />
                <span>
                  <span className="strong block">{label}</span>
                  <span className="text-sm">{hint}</span>
                </span>
              </label>
            ))}
          </div>
          {errors.payment && <span id="co-payment-err" className="error-text">{errors.payment}</span>}
        </fieldset>

        <div className="grid gap-3">
          {notice && <p role="alert" className="strong text-danger">{notice}</p>}
          <button type="submit" className="btn btn-primary btn-lg btn-block" aria-busy={busy} disabled={busy}>
            {busy && <span className="spinner" aria-hidden="true" />}
            {busy ? "Placing your order…" : payLabel}
          </button>
          <p className="text-sm">
            By placing the order you agree to our <Link className="link" href="/support#returns">returns policy</Link>.
          </p>
        </div>
      </form>
    </div>
  );
}
