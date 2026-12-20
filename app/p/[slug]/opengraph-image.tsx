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

// Share image: the Quick facts card, set large. Colours mirror styles/tokens.css
// (ImageResponse can't read CSS variables).
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const p = bySlug((await params).slug)!;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#f4f7f4", color: "#12261c", padding: 64, fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 44, fontWeight: 800, color: "#0e5a3a" }}>
          <span style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <span style={{ width: 30, height: 30, borderRadius: 999, background: "#ffc629", border: "5px solid #0e5a3a" }} />
            abby
          </span>
          <span style={{ fontSize: 28, fontWeight: 400, color: "#3e5348" }}>{`${p.brand}, ${p.model}`}</span>
        </div>
        <div style={{ fontSize: 68, fontWeight: 700, letterSpacing: -2, lineHeight: 1.05 }}>{p.name}</div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          <div style={{ display: "flex", flexDirection: "column", width: 580, borderRadius: 28, overflow: "hidden", background: "#e2f0e7" }}>
            <div style={{ display: "flex", background: "#0e5a3a", color: "#ffffff", padding: "12px 24px", fontSize: 28, fontWeight: 700 }}>Quick facts</div>
            {p.plate.map((r, i) => (
              <div key={r.label} style={{ display: "flex", justifyContent: "space-between", padding: "10px 24px", fontSize: 28, borderTop: i ? "2px solid #ffffff" : "none" }}>
                <span style={{ color: "#3e5348" }}>{r.label}</span>
                <span style={{ fontWeight: 700 }}>{r.value}</span>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", fontSize: 60, fontWeight: 800, background: "#ffc629", borderRadius: 999, padding: "12px 36px" }}>
            {formatPrice(p.price).replace("₦", "NGN ")}
          </div>
        </div>
      </div>
    ),
    size,
  );
}
