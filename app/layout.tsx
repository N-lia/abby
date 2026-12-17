import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://abby.example"),
  title: { default: "ABBY — household electronics", template: "%s — ABBY" },
  description: "Fridges, freezers, TVs, washing machines, ACs and backup power, with delivery and warranty spelled out.",
  openGraph: { siteName: "ABBY", type: "website", locale: "en_NG" },
};

export const viewport: Viewport = {
  themeColor: "#000000",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-NG">
      <body>{children}</body>
    </html>
  );
}
