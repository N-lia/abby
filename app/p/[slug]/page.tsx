import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { byId, bySlug, categories, products, type Product } from "@/data/products";
import { AddToCart, CompareToggle, DeliveryEstimate, Gallery, WishlistToggle } from "@/components/client";
import { ShieldIcon, TruckIcon } from "@/components/icons";
import {
  Breadcrumbs,
  FitCheck,
  HelpStrip,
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
import { isMarket, isStudio } from "@/lib/style";
import { MarketProduct } from "@/components/market/MarketProduct";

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
  const cold = p.category === "fridges" || p.category === "freezers";
  const gadget = categories.find((c) => c.id === p.category)?.group === "gadgets";
  if (isMarket) return <MarketProduct product={p} related={related} />;

  return (
    <main>
      <JsonLd data={productJsonLd(p)} />
      <div className="frame pt-4">
        <Breadcrumbs items={[{ href: "/", label: "Home" }, { href: `/c/${p.category}`, label: categoryName(p.category) }]} current={p.model} />
      </div>

      <div className="frame cols pt-5">
        <div className="grid gap-5 min-w-0">
          <Gallery product={p} />
          {/* Quick reassurance under the photos */}
          <ul className="hidden lg:grid sm:grid-cols-2 gap-3">
            <li className="card-soft !p-4 flex gap-3 items-center">
              <span className="grid place-items-center size-10 shrink-0 rounded-pill bg-paper text-brand"><ShieldIcon className="size-5" /></span>
              <span><strong className="num">{p.warrantyMonths}-month</strong> warranty from ABBY</span>
            </li>
            <li className="card-soft !p-4 flex gap-3 items-center">
              <span className="grid place-items-center size-10 shrink-0 rounded-pill bg-paper text-brand"><TruckIcon className="size-5" /></span>
              <span>{gadget ? "Sealed box, opened and checked with you on delivery [confirm]" : "Carried in and switched on for you [confirm]"}</span>
            </li>
          </ul>
        </div>

        <aside className="card grid gap-5 content-start sticky-aside" aria-label="Buy this product">
          <div className="grid gap-2">
            <p className="num text-sm soft">{p.brand}, {p.model}</p>
            <h1 className="text-2xl">{p.name}</h1>
          </div>
          <div className="grid gap-2">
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
          <div className="card-soft !p-4">
            <DeliveryEstimate product={p} />
          </div>
        </aside>
      </div>

      <div className="frame section grid gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] items-start">
        <section className="card" aria-labelledby="h-specs">
          <h2 id="h-specs" className="text-xl mb-4">Specifications</h2>
          <SpecTable product={p} />
        </section>
        <div className="grid gap-4">
          <section className="card grid gap-4" aria-labelledby="h-fit">
            <h2 id="h-fit" className="text-xl">{gadget ? "Size and weight" : "Will it fit?"}</h2>
            {gadget ? (
              <p className="text-md num">
                {p.dimensions.widthCm} × {p.dimensions.heightCm} × {p.dimensions.depthCm} cm (W × H × D),{" "}
                {p.weightKg < 1 ? `${Math.round(p.weightKg * 1000)} g` : `${p.weightKg} kg`}.
              </p>
            ) : (
              <FitCheck product={p} />
            )}
          </section>
          <section className="card grid gap-4" aria-labelledby="h-warranty">
            <h2 id="h-warranty" className="text-xl">Warranty</h2>
            <WarrantyBlock product={p} />
          </section>
        </div>
      </div>

      {related.length > 0 && (
        <section className="frame section" aria-labelledby="h-related">
          <div className="section-head">
            <div className="grid gap-1">
              <h2 id="h-related" className="text-xl">{cold ? "Protect it from power surges" : "Goes well with"}</h2>
              {cold && (
                <p className="soft max-w-measure">A stabiliser holds the voltage steady. Without one, surge damage isn’t covered by the warranty.</p>
              )}
            </div>
          </div>
          <ul className={`grid ${isStudio ? "grid-cols-2 gap-3 sm:gap-4" : "grid-cols-1 sm:grid-cols-2 gap-4"} lg:grid-cols-4`}>
            {related.map((r) => (
              <li key={r.id}><ProductCard product={r} /></li>
            ))}
          </ul>
        </section>
      )}

      <HelpStrip
        title="Still deciding? Ask us."
        text={
          gadget
            ? "Tell us what you’ll use it for and your budget. We’ll compare a few options with you and tell you the delivery cost to your door."
            : `Send us a photo of where the ${p.name.toLowerCase()} will go. We’ll check it fits and tell you the delivery cost to your door.`
        }
        message={`Hello ABBY, I have a question about the ${p.brand} ${p.name} (${p.model}).`}
      />
    </main>
  );
}
