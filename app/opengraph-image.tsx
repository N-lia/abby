import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamic = "force-static";
export const alt = "ABBY: home appliances and gadgets, delivered with a warranty";

// Colours mirror styles/tokens.css (ImageResponse can't read CSS variables).
export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#e2f0e7", color: "#12261c", padding: 72, fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 64, fontWeight: 800, color: "#0e5a3a" }}>
          <span style={{ width: 44, height: 44, borderRadius: 999, background: "#ffc629", border: "7px solid #0e5a3a" }} />
          abby
        </div>
        <div style={{ fontSize: 92, fontWeight: 800, letterSpacing: -3, lineHeight: 1, maxWidth: 900 }}>Hi! What do you need today?</div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ fontSize: 30, color: "#3e5348" }}>Warranty and delivery cost shown before you pay</div>
          <div style={{ display: "flex", fontSize: 30, fontWeight: 700, background: "#0e5a3a", color: "#ffffff", borderRadius: 999, padding: "14px 30px" }}>Ask us on WhatsApp</div>
        </div>
      </div>
    ),
    size,
  );
}
