import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamic = "force-static";
export const alt = "ABBY: household electronics, delivered with a warranty";

// Colours mirror styles/tokens.css (ImageResponse can't read CSS variables).
export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#ffffff", color: "#000000", padding: 64, fontFamily: "sans-serif" }}>
        <div style={{ fontSize: 84, fontWeight: 700, letterSpacing: -4, lineHeight: 0.95, maxWidth: 900 }}>
          Fridges, TVs and ACs, delivered and guaranteed.
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
          <div style={{ display: "flex", fontSize: 200, fontWeight: 700, letterSpacing: -12, lineHeight: 0.8 }}>
            ABBY<span style={{ color: "#e60000" }}>.</span>
          </div>
          <div style={{ fontSize: 28 }}>Warranty and delivery cost shown before you pay</div>
        </div>
      </div>
    ),
    size,
  );
}
