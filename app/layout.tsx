import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Nunito } from "next/font/google";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SwRegister } from "@/components/SwRegister";
import { Toaster } from "@/components/Toaster";
import { store } from "@/lib/store";
import "./globals.css";

// Bricolage Grotesque: headings and prices. Friendly ink-trap shapes, and it
// has both tabular figures and the ₦ sign. Its width axis tightens big headings.
// Nunito: body text. Rounded terminals read warm and stay clear at 16–17px on
// cheap phone screens. ₦ lives in the latin-ext subset, so both subsets load.
const bricolage = Bricolage_Grotesque({
  subsets: ["latin", "latin-ext"],
  axes: ["wdth"],
  variable: "--font-bricolage",
  display: "swap",
});
const nunito = Nunito({
  subsets: ["latin", "latin-ext"],
  variable: "--font-nunito",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(store.siteUrl),
  title: { default: "ABBY: home appliances and gadgets, delivered with a warranty", template: "%s | ABBY" },
  description:
    "Fridges, TVs, air conditioners, phones, laptops, tablets, earbuds and backup power. See the warranty and delivery cost to your area before you pay.",
  applicationName: "ABBY",
  openGraph: { siteName: "ABBY", type: "website", locale: "en_NG" },
  twitter: { card: "summary_large_image" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#f4f7f4",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-NG" className={`${bricolage.variable} ${nunito.variable}`}>
      <body className="min-h-dvh flex flex-col">
        <a href="#main" className="skip-link">Skip to content</a>
        <Header />
        <div id="main" className="flex-1" tabIndex={-1}>
          {children}
        </div>
        <Footer />
        <Toaster />
        <SwRegister />
      </body>
    </html>
  );
}
