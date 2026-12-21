import Link from "next/link";
import { categories, type Product } from "@/data/products";
import { formatPrice, store, waLink } from "@/lib/store";
import { ProductPhoto } from "./ProductPhoto";
import { photoKeyFor } from "@/data/photos";
import { isMarket, isStudio } from "@/lib/style";
import { AddToCart, QuickAdd } from "./client";

export const categoryName = (id: Product["category"]) => categories.find((c) => c.id === id)?.name ?? id;
export const productHref = (p: Product) => `/p/${p.slug}`;

/** Signature element: "Quick facts", the key figures set like an appliance rating plate. */
export function RatingPlate({ product, rows = 4, compact = false }: { product: Product; rows?: number; compact?: boolean }) {
  return (
    <table className={`facts ${compact ? "facts-compact" : ""}`}>
      <caption className={compact ? "sr-only" : ""}>
        <span>Quick facts</span>
        <span className="num">{product.model}</span>
      </caption>
      <tbody>
        {product.plate.slice(0, rows).map((r) => (
          <tr key={r.label}>
            <th scope="row">{r.label}</th>
            <td>{r.value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function Price({ product, size = "lg" }: { product: Product; size?: "xl" | "lg" | "md" | "sm" }) {
  const cls = { xl: "text-2xl tracking-heading", lg: "text-xl tracking-heading", md: "text-lg", sm: "text-base" }[size];
  return (
    <p className="num flex flex-wrap items-center gap-x-3 gap-y-1">
      <span className={`${cls} font-extrabold leading-snug`}>{formatPrice(product.price)}</span>
      {product.oldPrice && (
        <span className="text-sm flex flex-wrap items-center gap-2">
          <s className="soft" aria-label={`was ${formatPrice(product.oldPrice)}`}>{formatPrice(product.oldPrice)}</s>
          <span className="badge">Save {formatPrice(product.oldPrice - product.price)}</span>
        </span>
      )}
    </p>
  );
}

export function StockLine({ product }: { product: Product }) {
  if (product.stock <= 0)
    return <p className="dot text-sm strong text-danger">Out of stock. Ask us when it’s due back.</p>;
  if (product.stock <= 5)
    return (
      <p className="dot text-sm strong text-warning">
        Only <span className="num">{product.stock}</span> left
      </p>
    );
  return <p className="dot text-sm strong text-success">In stock, ready to deliver</p>;
}

export function SpecTable({ product }: { product: Product }) {
  const d = product.dimensions;
  const rows: [string, string][] = [
    ["Brand", product.brand],
    ["Model", product.model],
    ...Object.entries(product.specs),
    ["Dimensions (W × D × H)", `${d.widthCm} × ${d.depthCm} × ${d.heightCm} cm`],
    ["Weight", product.weightKg < 1 ? `${Math.round(product.weightKg * 1000)} g` : `${product.weightKg} kg`],
    ...(product.energyRating ? ([["Energy rating", product.energyRating]] as [string, string][]) : []),
    ["Warranty", `${product.warrantyMonths} months`],
  ];
  return (
    <table className="data">
      <caption className="sr-only">Full specifications</caption>
      <tbody>
        {rows.map(([k, v]) => (
          <tr key={k}>
            <th scope="row" className="w-1/2">{k}</th>
            <td className="num strong text-base">{v}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function FitCheck({ product }: { product: Product }) {
  const d = product.dimensions;
  const tall = d.heightCm > 120;
  return (
    <div className="grid gap-3">
      <p className="text-md">
        Leave a space at least <strong className="num">{d.widthCm + 5} cm</strong> wide and{" "}
        <strong className="num">{d.depthCm + 5} cm</strong> deep, so air can move around it.
        {tall && (
          <>
            {" "}Doorways on the way in must be wider than <strong className="num">{d.depthCm} cm</strong>.
          </>
        )}
      </p>
      <p className="text-sm soft num">
        Exact size {d.widthCm} × {d.depthCm} × {d.heightCm} cm (W × D × H), {product.weightKg} kg.
      </p>
    </div>
  );
}

export function WarrantyBlock({ product }: { product: Product }) {
  return (
    <div className="grid gap-3">
      <p className="text-md">
        <strong className="num">{product.warrantyMonths} months</strong> from ABBY. {product.warrantyTerms}
      </p>
      <p className="text-sm soft">
        To claim, call or WhatsApp us with your order number. <Link className="link" href="/support#warranty">How warranty claims work</Link>.
        {" "}[Confirm terms with each brand.]
      </p>
    </div>
  );
}

export function WhatsAppLink({ product, className = "btn btn-outline btn-block gap-2" }: { product: Product; className?: string }) {
  const url = `${store.siteUrl}${productHref(product)}`;
  return (
    <a
      className={className}
      href={waLink(`Hello ABBY, I have a question about the ${product.brand} ${product.name} (${product.model}): ${url}`)}
      target="_blank"
      rel="noopener noreferrer"
    >
      <WhatsAppIcon />
      Ask about this on WhatsApp
    </a>
  );
}

import { WhatsAppIcon } from "./icons";
export { WhatsAppIcon };

/** Rounded product card. `layout="list"` gives a horizontal row for list view. */
export function ProductCard({
  product: p,
  layout = "grid",
  priority = false,
  children,
}: {
  product: Product;
  layout?: "grid" | "list";
  priority?: boolean;
  children?: React.ReactNode;
}) {
  const list = layout === "list";
  if (isMarket && !list) return <MarketCard product={p} priority={priority}>{children}</MarketCard>;
  if (isStudio && !list) return <StudioCard product={p} priority={priority}>{children}</StudioCard>;
  return (
    <article
      className={`group relative bg-paper rounded-card shadow-card lift p-3 h-full ${
        list ? "grid grid-cols-[7rem_1fr] sm:grid-cols-[11rem_1fr_17rem] gap-x-4 gap-y-3 items-start" : "grid gap-3 content-start"
      }`}
    >
      <Link
        href={productHref(p)}
        className={`block ${list ? "row-span-2 sm:row-span-1" : ""}`}
        aria-label={`${p.brand} ${p.name}, ${formatPrice(p.price)}`}
        prefetch={priority ? true : undefined}
      >
        <div className="photo">
          <ProductPhoto photo={photoKeyFor(p)} sizes={list ? "(min-width: 640px) 11rem, 7rem" : "(min-width: 1024px) 22vw, (min-width: 640px) 45vw, 90vw"} label={!list} priority={priority} className="transition-transform duration-[var(--dur-slow)] group-hover:scale-[1.05]" />
          {p.oldPrice && <span className="badge badge-sun absolute top-3 left-3">On offer</span>}
        </div>
      </Link>
      <div className={`grid gap-1 min-w-0 ${list ? "pt-1" : "px-2"}`}>
        <p className="num text-xs soft">
          {p.brand}, {p.model}
        </p>
        <h3 className="text-md leading-snug break-words">
          <Link href={productHref(p)} className="hover:text-brand transition-colors duration-[var(--dur-fast)]">
            {p.name}
          </Link>
        </h3>
        <Price product={p} size="md" />
        <StockLine product={p} />
      </div>
      <div className={list ? "col-start-2 sm:col-start-3 grid gap-2" : "grid gap-2 px-2 pb-1 mt-auto"}>
        <RatingPlate product={p} rows={3} compact />
        {children}
      </div>
    </article>
  );
}

/** Percentage off, from the real old and new price. */
export const percentOff = (p: Product) => (p.oldPrice ? Math.round(((p.oldPrice - p.price) / p.oldPrice) * 100) : 0);

/** Style 2: dense marketplace card. Photo, name, price with % off, stock, and the cart button on the card. */
function MarketCard({ product: p, priority, children }: { product: Product; priority: boolean; children?: React.ReactNode }) {
  const off = percentOff(p);
  return (
    <article className="group relative bg-paper rounded-card shadow-card lift p-2.5 h-full grid gap-2 content-start">
      <Link href={productHref(p)} className="block" aria-label={`${p.brand} ${p.name}, ${formatPrice(p.price)}`} prefetch={priority ? true : undefined}>
        <div className="photo">
          <ProductPhoto
            photo={photoKeyFor(p)}
            sizes="(min-width: 1280px) 15vw, (min-width: 1024px) 20vw, (min-width: 640px) 30vw, 46vw"
            priority={priority}
            className="transition-transform duration-[var(--dur-slow)] group-hover:scale-[1.05]"
          />
          {off > 0 && <span className="badge badge-sun num absolute top-2 left-2">−{off}%</span>}
          <span className="badge bg-paper absolute bottom-2 left-2 text-xs whitespace-nowrap">[sample photo]</span>
        </div>
      </Link>
      <div className="grid gap-1 min-w-0 px-1">
        <h3 className="text-base leading-snug font-body font-semibold line-clamp-2 min-h-[2lh]">
          <Link href={productHref(p)} className="hover:text-brand hover:underline underline-offset-2">
            {p.name}
          </Link>
        </h3>
        <p className="num text-xs soft truncate">{p.brand}, {p.model}</p>
        <p className="num flex flex-wrap items-baseline gap-x-2">
          <span className="text-lg font-extrabold">{formatPrice(p.price)}</span>
          {p.oldPrice && <s className="text-sm soft" aria-label={`was ${formatPrice(p.oldPrice)}`}>{formatPrice(p.oldPrice)}</s>}
        </p>
        <StockLine product={p} />
      </div>
      <div className="grid gap-1 px-1 pb-1 mt-auto">
        <AddToCart product={p} size="sm" />
        {children}
      </div>
    </article>
  );
}

/** Style 3: quiet grey tile. Name and a round "+" on top, the cut-out product, price underneath. */
function StudioCard({ product: p, priority, children }: { product: Product; priority: boolean; children?: React.ReactNode }) {
  const off = percentOff(p);
  return (
    <article className="group relative bg-mint rounded-card p-3 sm:p-4 h-full grid gap-2 content-start lift">
      <div className="flex items-start justify-between gap-2 sm:gap-3">
        <h3 className="text-sm sm:text-md leading-snug line-clamp-2 min-h-[2lh]">
          <Link href={productHref(p)} className="hover:underline underline-offset-4" prefetch={priority ? true : undefined}>
            {p.name}
          </Link>
        </h3>
        <QuickAdd product={p} />
      </div>
      <Link href={productHref(p)} tabIndex={-1} aria-hidden="true" className="photo !bg-transparent">
        <ProductPhoto
          photo={photoKeyFor(p)}
          sizes="(min-width: 1024px) 22vw, 45vw"
          priority={priority}
          className="transition-transform duration-[var(--dur-slow)] group-hover:scale-[1.04]"
        />
        {off > 0 && <span className="badge badge-sun num absolute top-1 left-1">−{off}%</span>}
        <span className="badge bg-paper absolute bottom-1 left-1 text-xs whitespace-nowrap">[sample]</span>
      </Link>
      <div className="grid justify-items-center gap-0.5 text-center">
        <p className="num">
          <span className="text-md sm:text-lg font-semibold">{formatPrice(p.price)}</span>
          {p.oldPrice && <s className="ml-2 text-xs sm:text-sm soft" aria-label={`was ${formatPrice(p.oldPrice)}`}>{formatPrice(p.oldPrice)}</s>}
        </p>
        <p className="num text-xs soft">{p.brand}, {p.model}{p.stock <= 0 ? ", out of stock" : p.stock <= 5 ? `, ${p.stock} left` : ""}</p>
      </div>
      {children && <div className="grid gap-1">{children}</div>}
    </article>
  );
}

export function productJsonLd(product: Product) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${product.brand} ${product.name}`,
    sku: product.model,
    mpn: product.model,
    brand: { "@type": "Brand", name: product.brand },
    category: categoryName(product.category),
    description: `${product.name}. ${product.plate.map((p) => `${p.label}: ${p.value}`).join(", ")}. ${product.warrantyMonths}-month warranty.`,
    weight: { "@type": "QuantitativeValue", value: product.weightKg, unitCode: "KGM" },
    offers: {
      "@type": "Offer",
      priceCurrency: "NGN",
      price: product.price,
      itemCondition: "https://schema.org/NewCondition",
      availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: `${store.siteUrl}${productHref(product)}`,
      seller: { "@type": "Organization", name: store.name },
    },
  };
}

export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

export function PageHead({ title, children, crumbs }: { title: string; children?: React.ReactNode; crumbs?: { href: string; label: string }[] }) {
  return (
    <header className="frame pt-6 pb-8 sm:pt-8 sm:pb-10 grid gap-3">
      {crumbs && <Breadcrumbs items={crumbs} current={title} />}
      <h1 className="text-2xl">{title}</h1>
      {children && <div className="max-w-measure text-md soft">{children}</div>}
    </header>
  );
}

export function Breadcrumbs({ items, current }: { items: { href: string; label: string }[]; current: string }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {items.map((c) => (
          <li key={c.href} className="flex items-center gap-2">
            <Link className="link font-semibold" href={c.href}>{c.label}</Link>
            <span aria-hidden="true" className="soft">›</span>
          </li>
        ))}
        <li aria-current="page" className="soft">{current}</li>
      </ol>
    </nav>
  );
}

/** Big green help strip: the "Not sure? Ask us" moment. */
export function HelpStrip({
  title = "Not sure which one? Ask us.",
  text = "Send a photo of your space and tell us what you need. A real person will tell you what fits, what your wiring can carry, and what it costs to deliver.",
  message = "Hello ABBY, I need help choosing.",
}: {
  title?: string;
  text?: string;
  message?: string;
}) {
  return (
    <section className="frame section" aria-label="Help from a person">
      <div className="card-brand grid gap-6 md:grid-cols-[1fr_auto] md:items-center relative overflow-hidden">
        <div className="grid gap-3 max-w-measure relative">
          <h2 className="text-2xl">{title}</h2>
          <p className="text-md soft">{text}</p>
        </div>
        <div className="grid gap-3 sm:flex sm:flex-wrap md:grid relative">
          <a className="btn btn-primary btn-lg gap-2" href={waLink(message)} target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon />
            Chat on WhatsApp
          </a>
          <a className="btn btn-outline btn-lg" href={store.phoneHref}>Call {store.phone}</a>
        </div>
      </div>
    </section>
  );
}
