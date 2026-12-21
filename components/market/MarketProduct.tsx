import Link from "next/link";
import { IconArrowBackUp, IconBuildingStore, IconCreditCard, IconShieldCheck } from "@tabler/icons-react";
import { categories, type Product } from "@/data/products";
import { formatPrice, store } from "@/lib/store";
import { AddToCart, CompareToggle, DeliveryEstimate, Gallery, WishlistToggle } from "../client";
import {
  Breadcrumbs,
  FitCheck,
  JsonLd,
  ProductCard,
  RatingPlate,
  SpecTable,
  StockLine,
  WarrantyBlock,
  WhatsAppLink,
  categoryName,
  percentOff,
  productJsonLd,
} from "../product-bits";
import { BuyNow, Bundle } from "./buy";
import { Rail } from "./Rail";
import { RecentlyViewed, RecordView } from "./RecentlyViewed";

/** Style 2 product page: gallery | details | buy box, like a marketplace listing. */
export function MarketProduct({ product: p, related }: { product: Product; related: Product[] }) {
  const gadget = categories.find((c) => c.id === p.category)?.group === "gadgets";
  const off = percentOff(p);
  const about = Object.entries(p.specs).slice(0, 6);
  const sameCategory = categories.find((c) => c.id === p.category)!;

  return (
    <main>
      <JsonLd data={productJsonLd(p)} />
      <RecordView id={p.id} />
      <div className="frame pt-4">
        <Breadcrumbs items={[{ href: "/", label: "Home" }, { href: `/c/${p.category}`, label: categoryName(p.category) }]} current={p.model} />
      </div>

      <div className="frame pt-4 grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_20rem] items-start">
        <div className="min-w-0 lg:sticky lg:top-[calc(var(--header-h)+4.5rem)]">
          <Gallery product={p} />
        </div>

        {/* Details */}
        <div className="grid gap-5 min-w-0">
          <div className="grid gap-2">
            <Link href={`/c/${p.category}`} className="link text-sm strong justify-self-start">More {sameCategory.name.toLowerCase()}</Link>
            <h1 className="text-2xl">{p.brand} {p.name}</h1>
            <p className="num text-sm soft">Model {p.model}</p>
          </div>
          <div className="grid gap-1">
            <p className="num flex flex-wrap items-baseline gap-x-3 gap-y-1">
              {off > 0 && <span className="badge badge-sun text-md">−{off}%</span>}
              <span className="text-3xl font-extrabold tracking-heading">{formatPrice(p.price)}</span>
            </p>
            {p.oldPrice && (
              <p className="num text-sm soft">
                Was <s>{formatPrice(p.oldPrice)}</s>. You save {formatPrice(p.oldPrice - p.price)}.
              </p>
            )}
            <p className="text-sm soft">Price includes VAT [confirm]. Delivery cost for your area is in the box on this page.</p>
          </div>
          <RatingPlate product={p} />
          <section aria-labelledby="h-about" className="grid gap-2">
            <h2 id="h-about" className="text-lg">About this item</h2>
            <ul className="grid gap-1.5 list-disc pl-5 marker:text-brand">
              {about.map(([k, v]) => (
                <li key={k}><span className="strong">{k}:</span> {v}</li>
              ))}
              <li><span className="strong">Warranty:</span> {p.warrantyMonths} months from ABBY</li>
            </ul>
            <a href="#h-specs" className="link text-sm strong justify-self-start">See all specifications</a>
          </section>
          <div className="flex flex-wrap items-center gap-x-6">
            <WishlistToggle product={p} />
            <div className="min-w-40"><CompareToggle product={p} /></div>
          </div>
        </div>

        {/* Buy box */}
        <aside aria-label="Buy this product" className="card grid gap-4 content-start lg:col-span-2 xl:col-span-1 xl:sticky xl:top-[calc(var(--header-h)+4.5rem)]">
          <p className="num text-2xl font-extrabold">{formatPrice(p.price)}</p>
          <StockLine product={p} />
          <div className="card-soft !p-4">
            <DeliveryEstimate product={p} />
          </div>
          <div className="grid gap-2">
            <AddToCart product={p} />
            <BuyNow product={p} />
            <WhatsAppLink product={p} />
          </div>
          <table className="data text-sm">
            <caption className="sr-only">Who sells it and what’s included</caption>
            <tbody>
              <tr>
                <th scope="row"><span className="flex items-center gap-2"><IconBuildingStore aria-hidden="true" className="size-5 shrink-0 text-brand" stroke={1.75} />Sold by</span></th>
                <td>{store.name}</td>
              </tr>
              <tr>
                <th scope="row"><span className="flex items-center gap-2"><IconShieldCheck aria-hidden="true" className="size-5 shrink-0 text-brand" stroke={1.75} />Warranty</span></th>
                <td className="num">{p.warrantyMonths} months</td>
              </tr>
              <tr>
                <th scope="row"><span className="flex items-center gap-2"><IconArrowBackUp aria-hidden="true" className="size-5 shrink-0 text-brand" stroke={1.75} />Returns</span></th>
                <td><Link className="link" href="/support#returns">See returns [confirm]</Link></td>
              </tr>
              <tr>
                <th scope="row"><span className="flex items-center gap-2"><IconCreditCard aria-hidden="true" className="size-5 shrink-0 text-brand" stroke={1.75} />Payment</span></th>
                <td>Card, transfer or USSD by Paystack</td>
              </tr>
            </tbody>
          </table>
        </aside>
      </div>

      {related.length > 0 && (
        <div className="frame section">
          <Bundle product={p} extras={related.slice(0, 2)} />
        </div>
      )}

      <div className="frame section grid gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] items-start">
        <section className="card" aria-labelledby="h-specs">
          <h2 id="h-specs" className="text-xl mb-4 scroll-mt-40">Specifications</h2>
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
          <div className="section-head !mb-3">
            <h2 id="h-related" className="text-xl">Goes well with</h2>
          </div>
          <Rail label="Goes well with">
            {related.map((r) => <ProductCard key={r.id} product={r} />)}
          </Rail>
        </section>
      )}

      <RecentlyViewed exclude={p.id} />
    </main>
  );
}
