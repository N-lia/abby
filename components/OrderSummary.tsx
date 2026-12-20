"use client";

import { byId, type Product, type ZoneId } from "@/data/products";
import { deliveryFor, type CartLine } from "@/lib/shop";
import { formatPrice } from "@/lib/store";

export function useTotals(lines: CartLine[], zone: ZoneId, pickup = false) {
  const items = lines
    .map((l) => ({ product: byId(l.id), qty: l.qty }))
    .filter((x): x is { product: Product; qty: number } => Boolean(x.product));
  const subtotal = items.reduce((n, x) => n + x.product.price * x.qty, 0);
  const d = deliveryFor(items, zone);
  const fee = pickup ? 0 : d.fee;
  return { items, subtotal, fee, days: d.days, total: subtotal + fee };
}

export function SummaryTable({
  items,
  subtotal,
  fee,
  total,
  days,
  pickup,
}: ReturnType<typeof useTotals> & { pickup?: boolean }) {
  return (
    <table className="plate">
      <caption>Order summary</caption>
      <tbody>
        {items.map(({ product: p, qty }) => (
          <tr key={p.id}>
            <th scope="row" className="!whitespace-normal">
              {p.brand} {p.name} <span className="num">× {qty}</span>
            </th>
            <td className="whitespace-nowrap">{formatPrice(p.price * qty)}</td>
          </tr>
        ))}
        <tr>
          <th scope="row">Subtotal</th>
          <td>{formatPrice(subtotal)}</td>
        </tr>
        <tr>
          <th scope="row" className="!whitespace-normal">
            {pickup ? "Collect from the shop" : <>Delivery, <span className="num">{days[0]}–{days[1]}</span> working days</>}
          </th>
          <td>{fee === 0 ? "Free" : formatPrice(fee)}</td>
        </tr>
        <tr>
          <th scope="row" className="strong text-md">Total</th>
          <td className="text-md">{formatPrice(total)}</td>
        </tr>
      </tbody>
    </table>
  );
}
