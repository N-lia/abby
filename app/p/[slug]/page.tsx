import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { byId, bySlug, products, type Product } from "@/data/products";
import { AddToCart, CompareToggle, DeliveryEstimate, Gallery, WishlistToggle } from "@/components/client";
import {
  FitCheck,
  JsonLd,
  Price,
  ProductCard,
  RatingPlate,
  SpecTable,
  StockLine,
  WarrantyBlock,
  WhatsAppLink,
  categoryName,
  productJsonLd,
} from "@/components/product-bits";
import { formatPrice } from "@/lib/store";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = bySlug((await params).slug);
  if (!p) return {};
  const title = `${p.brand} ${p.name}`;
  const description = `${formatPrice(p.price)}. ${p.plate.map((x) => `${x.label} ${x.value}`).join(", ")}. ${p.warrantyMonths}-month warranty, delivery across Nigeria.`;
  return {
    title,
    description,
    alternates: { canonical: `/p/${p.slug}` },
    openGraph: { title, description, type: "website" },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const p = bySlug((await params).slug);
  if (!p) notFound();
  const related = p.relatedIds.map(byId).filter((x): x is Product => Boolean(x));

  return (
    <main>
      <JsonLd data={productJsonLd(p)} />
      <nav aria-label="Breadcrumb" className="frame pt-6 text-sm">
        <ol className="flex flex-wrap gap-2">
          <li><Link className="link" href="/">Home</Link> /</li>
          <li><Link className="link" href={`/c/${p.category}`}>{categoryName(p.category)}</Link> /</li>
          <li aria-current="page" className="num">{p.model}</li>
        </ol>
      </nav>

      <div className="frame swiss gap-y-10 pt-6">
        <div className="col-span-4 lg:col-span-7">
          <Gallery product={p} />
        </div>

        <div className="col-span-4 lg:col-start-9 lg:col-span-4 grid gap-6 content-start lg:sticky lg:top-28 self-start">
          <div className="grid gap-2">
            <p className="num text-sm uppercase tracking-[var(--ls-caps)]">{p.brand} / {p.model}</p>
            <h1 className="text-2xl">{p.name}</h1>
          </div>
          <div className="grid gap-1">
            <Price product={p} size="xl" />
            <StockLine product={p} />
          </div>
          <RatingPlate product={p} />
          <div className="grid gap-2">
            <AddToCart product={p} />
            <WhatsAppLink product={p} />
            <div className="flex flex-wrap items-center justify-between gap-x-4">
              <WishlistToggle product={p} />
              <div className="min-w-40"><CompareToggle product={p} /></div>
            </div>
          </div>
          <div className="bg-surface p-4">
            <DeliveryEstimate product={p} />
          </div>
        </div>
      </div>

      <section className="frame swiss gap-y-6 mt-24" aria-labelledby="h-specs">
        <h2 id="h-specs" className="split-head text-xl">Specifications</h2>
        <div className="split-body"><SpecTable product={p} /></div>
      </section>

      <section className="frame swiss gap-y-6 mt-20" aria-labelledby="h-fit">
        <h2 id="h-fit" className="split-head text-xl">Will it fit?</h2>
        <div className="split-body"><FitCheck product={p} /></div>
      </section>

      <section className="frame swiss gap-y-6 mt-20" aria-labelledby="h-warranty">
        <h2 id="h-warranty" className="split-head text-xl">Warranty</h2>
        <div className="split-body"><WarrantyBlock product={p} /></div>
      </section>

      {related.length > 0 && (
        <section className="frame swiss gap-y-6 mt-24" aria-labelledby="h-related">
          <div className="split-head grid gap-2 content-start">
            <h2 id="h-related" className="text-xl">
              {p.category === "fridges" || p.category === "freezers" ? "Protect it from power surges" : "Goes well with"}
            </h2>
            {(p.category === "fridges" || p.category === "freezers") && (
              <p className="text-sm max-w-[30ch]">A stabiliser holds the voltage steady. Without one, surge damage isn’t covered by the warranty.</p>
            )}
          </div>
          <ul className="split-body grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-[var(--grid-gap)] gap-y-10">
            {related.map((r) => (
              <li key={r.id}><ProductCard product={r} /></li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
