import type { Metadata } from "next";
import { Suspense } from "react";
import { OrderLookup } from "./OrderLookup";

export const metadata: Metadata = { title: "Your order", robots: { index: false } };

export default function OrderPage() {
  return (
    <main>
      <Suspense fallback={<div className="frame py-12"><div className="skeleton h-96" /></div>}>
        <OrderLookup />
      </Suspense>
    </main>
  );
}
