import type { Metadata } from "next";
import { Suspense } from "react";
import { SearchResults } from "./SearchResults";
import { ListingFallback } from "@/components/Listing";

export const metadata: Metadata = { title: "Search", robots: { index: false } };

export default function SearchPage() {
  return (
    <main>
      <Suspense fallback={<ListingFallback />}>
        <SearchResults />
      </Suspense>
    </main>
  );
}
