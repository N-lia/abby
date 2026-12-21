import type { Metadata } from "next";
import { Suspense } from "react";
import { deals } from "@/data/products";
import { Listing, ListingFallback } from "@/components/Listing";
import { PageHead } from "@/components/product-bits";

export const metadata: Metadata = {
  title: "Today’s deals",
  description: "Appliances and gadgets on offer at ABBY. The old and new price on every item, with warranty and delivery cost shown before you pay.",
  alternates: { canonical: "/deals" },
};

export default function DealsPage() {
  const items = deals();
  return (
    <main>
      <PageHead title="Today’s deals" crumbs={[{ href: "/", label: "Home" }]}>
        <p>Everything on offer right now, with the old price next to the new one. Offers last while stock does. [Confirm offer end dates.]</p>
      </PageHead>
      <Suspense fallback={<ListingFallback />}>
        <Listing items={items} />
      </Suspense>
    </main>
  );
}
