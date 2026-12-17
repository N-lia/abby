import Link from "next/link";
import { byId, type Product } from "@/data/products";
import { ApplianceArt } from "./ApplianceArt";
import { AddToCart, DeliveryEstimate, Gallery } from "./interactive";
import {
  FitCheck,
  Price,
  RatingPlate,
  SpecTable,
  StockLine,
  WarrantyBlock,
  WhatsAppButton,
  categoryName,
  productJsonLd,
} from "./product-bits";

type Variant = "a" | "b" | "c";

/**
 * One product page structure, three concepts. The concept's tokens do most of
 * the work; `variant` only changes where the rating plate sits and how it looks.
 */
export function ProductView({ product: p, base, variant }: { product: Product; base: string; variant: Variant }) {
  const related = p.relatedIds.map(byId).filter((x): x is Product => Boolean(x));
  const heading =
    variant === "a" ? "uppercase tracking-tight leading-tight" : variant === "c" ? "leading-tight" : "leading-snug";

  return (
    <main className="frame pt-6 pb-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd(p, base)) }}
      />
      <nav aria-label="Breadcrumb" className="text-sm mb-6">
        <ol className="flex flex-wrap gap-x-2 text-ink-muted">
          <li>
            <Link href={base} className="link">Home</Link> /
          </li>
          <li>
            <Link href={`${base}#c-${p.category}`} className="link">{categoryName(p.category)}</Link> /
          </li>
          <li aria-current="page" className="text-ink num">{p.model}</li>
        </ol>
      </nav>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16">
        <Gallery product={p} />

        <div className="grid gap-6 content-start lg:sticky lg:top-20">
          <div>
            <p className="num text-sm text-ink-muted">
              {p.brand} / {p.model}
            </p>
            <h1 className={`text-2xl mt-1 ${heading}`}>{p.name}</h1>
          </div>
          <div className="grid gap-1">
            <Price product={p} />
            <StockLine product={p} />
          </div>

          {variant === "c" ? (
            <RatingPlate product={p} inverse rivets />
          ) : (
            <RatingPlate product={p} />
          )}

          <div className="grid gap-3">
            <AddToCart product={p} block />
            <WhatsAppButton product={p} base={base} />
          </div>

          <div className={variant === "a" ? "" : "bg-surface rounded-card p-4"}>
            <DeliveryEstimate product={p} />
          </div>
        </div>
      </div>

      <div className="mt-20 grid gap-16 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16">
        <section aria-labelledby="h-specs">
          <h2 id="h-specs" className={`text-lg mb-4 ${variant === "a" ? "uppercase" : ""}`}>Specifications</h2>
          <SpecTable product={p} />
        </section>
        <div className="grid gap-12 content-start">
          <section aria-labelledby="h-fit">
            <h2 id="h-fit" className={`text-lg mb-4 ${variant === "a" ? "uppercase" : ""}`}>Will it fit?</h2>
            <FitCheck product={p} />
          </section>
          <section aria-labelledby="h-warranty">
            <h2 id="h-warranty" className={`text-lg mb-4 ${variant === "a" ? "uppercase" : ""}`}>Warranty</h2>
            <WarrantyBlock product={p} />
          </section>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-20" aria-labelledby="h-related">
          <h2 id="h-related" className={`text-lg mb-4 ${variant === "a" ? "uppercase" : ""}`}>
            {p.category === "fridges" || p.category === "freezers" ? "Protect it from power surges" : "Goes well with"}
          </h2>
          <ul className="grid grid-cols-2 lg:grid-cols-4 gap-[var(--grid-gap)]">
            {related.map((r) => (
              <li key={r.id}>
                <Link href={`${base}/p/${r.slug}`} className="group block">
                  <div className="photo aspect-square">
                    <ApplianceArt category={r.category} label={false} className="w-2/5 transition-transform duration-[var(--dur-base)] group-hover:scale-[1.04]" />
                  </div>
                  <p className="mt-2 text-sm">
                    <span className="num text-ink-muted">{r.model}</span>
                    <br />
                    <span className="font-bold">{r.brand} {r.name}</span>
                  </p>
                  <Price product={r} size="sm" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
