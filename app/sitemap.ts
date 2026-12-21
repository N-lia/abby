import type { MetadataRoute } from "next";
import { categories, products } from "@/data/products";
import { store } from "@/lib/store";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = store.siteUrl.replace(/\/$/, "");
  const page = (p: string) => `${base}${p}`;
  return [
    { url: page("/"), changeFrequency: "daily", priority: 1 },
    ...categories.map((c) => ({ url: page(`/c/${c.id}/`), changeFrequency: "daily" as const, priority: 0.8 })),
    ...products.map((p) => ({ url: page(`/p/${p.slug}/`), changeFrequency: "weekly" as const, priority: 0.7 })),
    ...["/support/", "/about/", "/track/", "/credits/", "/deals/"].map((p) => ({ url: page(p), changeFrequency: "monthly" as const, priority: 0.4 })),
  ];
}
