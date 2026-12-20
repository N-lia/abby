import Link from "next/link";
import { categories, type Product } from "@/data/products";
import { formatPrice, store, waLink } from "@/lib/store";
import { ApplianceArt } from "./ApplianceArt";

export const categoryName = (id: Product["category"]) => categories.find((c) => c.id === id)?.name ?? id;
export const productHref = (p: Product) => `/p/${p.slug}`;

/** Signature element: key figures set like an appliance rating plate. */
export function RatingPlate({ product, rows = 4, caption = true }: { product: Product; rows?: number; caption?: boolean }) {
  return (
    <table className="plate">
      <caption className={caption ? "" : "sr-only"}>Model {product.model}</caption>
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
  const cls = { xl: "text-2xl tracking-heading", lg: "text-xl tracking-heading", md: "text-md", sm: "text-base" }[size];
  return (
    <p className="num flex flex-wrap items-baseline gap-x-3 gap-y-1">
      <span className={`${cls} strong leading-snug`}>{formatPrice(product.price)}</span>
      {product.oldPrice && (
        <span className="text-sm">
          <s aria-label={`was ${formatPrice(product.oldPrice)}`}>{formatPrice(product.oldPrice)}</s>{" "}
          <span className="text-accent strong">save {formatPrice(product.oldPrice - product.price)}</span>
        </span>
      )}
    </p>
  );
}

export function StockLine({ product }: { product: Product }) {
  if (product.stock <= 0)
    return <p className="text-sm strong text-danger">Out of stock. Ask on WhatsApp when it’s due back.</p>;
  if (product.stock <= 5)
    return (
      <p className="text-sm strong text-warning">
        Only <span className="num">{product.stock}</span> left.
      </p>
    );
  return <p className="text-sm strong text-success">In stock</p>;
}

export function SpecTable({ product }: { product: Product }) {
  const d = product.dimensions;
  const rows: [string, string][] = [
    ["Brand", product.brand],
    ["Model", product.model],
    ...Object.entries(product.specs),
    ["Dimensions (W × D × H)", `${d.widthCm} × ${d.depthCm} × ${d.heightCm} cm`],
    ["Weight", `${product.weightKg} kg`],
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
            <td className="num strong">{v}</td>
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
    <div className="grid gap-3 max-w-measure">
      <p className="text-md">
        Leave a space at least <strong className="num">{d.widthCm + 5} cm</strong> wide and{" "}
        <strong className="num">{d.depthCm + 5} cm</strong> deep, so air can move around it.
        {tall && (
          <>
            {" "}Doorways on the way in must be wider than <strong className="num">{d.depthCm} cm</strong>.
          </>
        )}
      </p>
      <p className="text-sm num">
        Exact size {d.widthCm} × {d.depthCm} × {d.heightCm} cm (W × D × H), {product.weightKg} kg.
      </p>
    </div>
  );
}

export function WarrantyBlock({ product }: { product: Product }) {
  return (
    <div className="grid gap-3 max-w-measure">
      <p className="text-md">
        <strong className="num">{product.warrantyMonths} months</strong> from ABBY. {product.warrantyTerms}
      </p>
      <p className="text-sm">
        To claim, call or WhatsApp us with your order number. <Link className="link" href="/support#warranty">How warranty claims work</Link>.
        {" "}[Confirm terms with each brand.]
      </p>
    </div>
  );
}

export function WhatsAppLink({ product, className = "btn btn-outline btn-block" }: { product: Product; className?: string }) {
  const url = `${store.siteUrl}${productHref(product)}`;
  return (
    <a
      className={className}
      href={waLink(`Hello ABBY, I have a question about the ${product.brand} ${product.name} (${product.model}): ${url}`)}
      target="_blank"
      rel="noopener noreferrer"
    >
      Ask on WhatsApp
    </a>
  );
}

/** Product card for grids. `layout="list"` gives a horizontal row for list view. */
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
  return (
    <article className={list ? "grid grid-cols-[7rem_1fr] sm:grid-cols-[12rem_1fr_16rem] gap-x-4 gap-y-3 items-start" : "grid gap-3 content-start"}>
      <Link
        href={productHref(p)}
        className={`group block ${list ? "row-span-2 sm:row-span-1" : ""}`}
        aria-label={`${p.brand} ${p.name}, ${formatPrice(p.price)}`}
        prefetch={priority ? true : undefined}
      >
        <div className={`photo ${list ? "aspect-square" : ""}`}>
          <ApplianceArt category={p.category} label={!list} className="transition-transform duration-[var(--dur-base)] group-hover:scale-[1.04]" />
          {p.oldPrice && (
            <span className="absolute top-2 left-2 bg-accent text-on-accent num text-xs strong px-2 py-1">
              −{formatPrice(p.oldPrice - p.price)}
            </span>
          )}
        </div>
      </Link>
      <div className="grid gap-1 min-w-0">
        <p className="num text-xs uppercase tracking-[var(--ls-caps)]">
          {p.brand} / {p.model}
        </p>
        <h3 className="text-md leading-snug break-words">
          <Link href={productHref(p)} className="dim-hover">
            {p.name}
          </Link>
        </h3>
        <Price product={p} size="md" />
        <StockLine product={p} />
      </div>
      <div className={list ? "col-start-2 sm:col-start-3 grid gap-3" : "grid gap-3"}>
        <RatingPlate product={p} rows={3} caption={false} />
        {children}
      </div>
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

export function PageHead({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <header className="frame swiss pt-8 pb-10 sm:pt-12 sm:pb-14 gap-y-4">
      <h1 className="split-head text-2xl">{title}</h1>
      {children && <div className="split-body self-end max-w-measure text-md">{children}</div>}
    </header>
  );
}
