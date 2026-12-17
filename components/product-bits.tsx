import { categories, type Product } from "@/data/products";
import { formatPrice, store, waLink } from "@/lib/store";

/** The signature element: spec figures set like an appliance rating plate. */
export function RatingPlate({
  product,
  inverse = false,
  compact = false,
  rivets = false,
}: {
  product: Product;
  inverse?: boolean;
  compact?: boolean;
  rivets?: boolean;
}) {
  const rows = compact ? product.plate.slice(0, 3) : product.plate;
  return (
    <div className={`relative ${rivets ? "plate-rivets" : ""}`}>
      <table className={`plate ${inverse ? "plate-inverse" : ""}`}>
        <caption className={compact || rivets ? "sr-only" : ""}>
          Model {product.model}
        </caption>
        <tbody>
          {rivets && !compact && (
            <tr>
              <th scope="row">Model</th>
              <td>{product.model}</td>
            </tr>
          )}
          {rows.map((r) => (
            <tr key={r.label}>
              <th scope="row">{r.label}</th>
              <td>{r.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Price({ product, size = "lg" }: { product: Product; size?: "lg" | "md" | "sm" }) {
  const cls = size === "lg" ? "text-xl" : size === "md" ? "text-md" : "text-sm";
  return (
    <p className="num flex flex-wrap items-baseline gap-x-3">
      <span className={`${cls} font-bold`}>{formatPrice(product.price)}</span>
      {product.oldPrice && (
        <>
          <s className="text-sm text-ink-muted" aria-label={`was ${formatPrice(product.oldPrice)}`}>
            {formatPrice(product.oldPrice)}
          </s>
          <span className="text-sm">save {formatPrice(product.oldPrice - product.price)}</span>
        </>
      )}
    </p>
  );
}

export function StockLine({ product }: { product: Product }) {
  if (product.stock <= 0)
    return <p className="text-sm font-bold text-danger">Out of stock. Ask on WhatsApp for the next delivery date.</p>;
  if (product.stock <= 5)
    return (
      <p className="text-sm font-bold text-warning">
        Only <span className="num">{product.stock}</span> left in stock.
      </p>
    );
  return <p className="text-sm font-bold text-success">In stock, ready to deliver.</p>;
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
    <table className="w-full text-sm border-collapse">
      <caption className="sr-only">Full specifications</caption>
      <tbody>
        {rows.map(([k, v]) => (
          <tr key={k} className="border-b border-rule">
            <th scope="row" className="py-3 pr-4 text-left font-normal text-ink-muted align-top w-1/2">
              {k}
            </th>
            <td className="py-3 text-left num">{v}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function FitCheck({ product }: { product: Product }) {
  const d = product.dimensions;
  const isTall = d.heightCm > 120;
  return (
    <div className="grid gap-3">
      <p>
        You need a space at least <strong className="num">{d.widthCm + 5} cm</strong> wide and{" "}
        <strong className="num">{d.depthCm + 5} cm</strong> deep. That leaves 5 cm around it for air to flow
        {isTall && (
          <>
            , and the doorway it comes through must be wider than <strong className="num">{d.depthCm} cm</strong>
          </>
        )}
        .
      </p>
      <p className="text-sm text-ink-muted">
        Exact size: <span className="num">{d.widthCm} × {d.depthCm} × {d.heightCm} cm</span> (W × D × H),{" "}
        <span className="num">{product.weightKg} kg</span>.
      </p>
    </div>
  );
}

export function WarrantyBlock({ product }: { product: Product }) {
  return (
    <div className="grid gap-2">
      <p>
        <strong className="num">{product.warrantyMonths}-month</strong> warranty from ABBY.{" "}
        {product.warrantyTerms}
      </p>
      <p className="text-sm text-ink-muted">To claim, call us or send your order number on WhatsApp. [Confirm warranty terms with each brand.]</p>
    </div>
  );
}

export function WhatsAppButton({ product, base }: { product: Product; base: string }) {
  const url = `${store.siteUrl}${base}/p/${product.slug}`;
  return (
    <a
      className="btn btn-quiet"
      href={waLink(`Hello ABBY, I have a question about the ${product.brand} ${product.name} (${product.model}): ${url}`)}
      target="_blank"
      rel="noopener noreferrer"
    >
      Ask about this on WhatsApp
    </a>
  );
}

export const categoryName = (id: Product["category"]) => categories.find((c) => c.id === id)?.name ?? id;

export function productJsonLd(product: Product, base: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${product.brand} ${product.name}`,
    sku: product.model,
    brand: { "@type": "Brand", name: product.brand },
    description: `${product.name}. ${product.plate.map((p) => `${p.label}: ${p.value}`).join(", ")}.`,
    offers: {
      "@type": "Offer",
      priceCurrency: "NGN",
      price: product.price,
      availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: `${store.siteUrl}${base}/p/${product.slug}`,
    },
  };
}

export function MockNotice() {
  return (
    <p className="bg-surface text-ink text-xs py-2 text-center px-4">
      Concept preview. Products, brands, prices and contact details are placeholders.
    </p>
  );
}
