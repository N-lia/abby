import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SwRegister } from "@/components/SwRegister";
import { store } from "@/lib/store";
import "./globals.css";

// Archivo: one neo-grotesque family for everything (neo-Swiss). Its width axis
// gives semi-condensed display type; it has tabular figures and the ₦ sign
// (which lives in the latin-ext subset, so both subsets are loaded).
const archivo = Archivo({
  subsets: ["latin", "latin-ext"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(store.siteUrl),
  title: { default: "ABBY: household electronics, delivered with a warranty", template: "%s | ABBY" },
  description:
    "Fridges, freezers, TVs, washing machines, air conditioners and backup power. See the warranty and delivery cost to your area before you pay.",
  applicationName: "ABBY",
  openGraph: { siteName: "ABBY", type: "website", locale: "en_NG" },
  twitter: { card: "summary_large_image" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-NG" className={archivo.variable}>
      <body className="min-h-dvh flex flex-col">
        <a href="#main" className="skip-link">Skip to content</a>
        <Header />
        <div id="main" className="flex-1" tabIndex={-1}>
          {children}
        </div>
        <Footer />
        <SwRegister />
      </body>
    </html>
  );
}
