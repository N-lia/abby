import { ImageResponse } from "next/og";
import { bySlug, products } from "@/data/products";
import { formatPrice } from "@/lib/store";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamic = "force-static";
export const alt = "ABBY product";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

// Share image: the rating plate, set large. Colours mirror styles/tokens.css
// (ImageResponse can't read CSS variables).
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const p = bySlug((await params).slug)!;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#ffffff", color: "#000000", padding: 64, fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 36, fontWeight: 700 }}>
          <span style={{ display: "flex" }}>ABBY<span style={{ color: "#e60000" }}>.</span></span>
          <span style={{ fontSize: 28, fontWeight: 400 }}>{`${p.brand} / ${p.model}`}</span>
        </div>
        <div style={{ fontSize: 72, fontWeight: 700, letterSpacing: -3, lineHeight: 1 }}>{p.name}</div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          <div style={{ display: "flex", flexDirection: "column", border: "4px solid #000", width: 560 }}>
            {p.plate.map((r, i) => (
              <div key={r.label} style={{ display: "flex", justifyContent: "space-between", padding: "8px 16px", fontSize: 28, borderTop: i ? "2px solid #000" : "none" }}>
                <span>{r.label}</span>
                <span style={{ fontWeight: 700 }}>{r.value}</span>
              </div>
            ))}
          </div>
          <div style={{ fontSize: 64, fontWeight: 700 }}>{formatPrice(p.price).replace("₦", "NGN ")}</div>
        </div>
      </div>
    ),
    size,
  );
}
