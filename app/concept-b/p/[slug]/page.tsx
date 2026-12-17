import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { bySlug, products } from "@/data/products";
import { ProductView } from "@/components/ProductView";
import { formatPrice } from "@/lib/store";

const BASE = "/concept-b";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = bySlug((await params).slug);
  if (!p) return {};
  const title = `${p.brand} ${p.name} (${p.model})`;
  const description = `${formatPrice(p.price)}. ${p.plate.map((x) => `${x.label} ${x.value}`).join(", ")}. ${p.warrantyMonths}-month warranty.`;
  return { title, description, openGraph: { title, description, type: "website" } };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const p = bySlug((await params).slug);
  if (!p) notFound();
  return <ProductView product={p} base={BASE} variant="b" />;
}
