"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { OrderDetail } from "@/components/OrderStatus";
import { ordersStore } from "@/lib/shop";

export function OrderLookup() {
  const params = useSearchParams();
  const id = params.get("id") ?? "";
  const orders = ordersStore.useValue();
  if (orders === undefined) return <div className="frame py-12" aria-busy="true"><div className="skeleton h-96" /></div>;
  const o = orders.find((x) => x.id === id);
  if (!o) {
    return (
      <div className="frame swiss gap-y-6 py-12">
        <h1 className="split-head text-2xl">We can’t find that order on this device</h1>
        <div className="split-body grid gap-4 justify-items-start">
          <p className="text-md max-w-measure">Orders placed on another phone or computer won’t show here yet. Use the order number and phone number to track it instead.</p>
          <Link className="btn btn-secondary" href="/track">Track an order</Link>
        </div>
      </div>
    );
  }
  return <OrderDetail order={o} isNew={params.get("new") === "1"} />;
}
