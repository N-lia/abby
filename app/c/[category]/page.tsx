import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import Link from "next/link";
import { categories, inCategory, type CategoryId } from "@/data/products";
import { Listing, ListingFallback } from "@/components/Listing";
import { PageHead } from "@/components/product-bits";

export function generateStaticParams() {
  return categories.map((c) => ({ category: c.id }));
}

const find = (id: string) => categories.find((c) => c.id === id);

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }): Promise<Metadata> {
  const c = find((await params).category);
  if (!c) return {};
  return {
    title: c.name,
    description: `${c.name} at ABBY. ${c.blurb} Compare sizes, warranty and delivery cost to your area.`,
    alternates: { canonical: `/c/${c.id}` },
  };
}

export default async function CategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const c = find((await params).category);
  if (!c) notFound();
  const items = inCategory(c.id as CategoryId);
  return (
    <main>
      <PageHead title={c.name} crumbs={[{ href: "/", label: "Home" }]}>
        <p>{c.blurb} Filter by size, brand and price, or tick up to four to compare side by side. Not sure? <Link className="link" href="/support#contact">Ask us</Link>.</p>
      </PageHead>
      <Suspense fallback={<ListingFallback />}>
        <Listing items={items} />
      </Suspense>
    </main>
  );
}
