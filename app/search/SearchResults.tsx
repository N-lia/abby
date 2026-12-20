"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo } from "react";
import { categories } from "@/data/products";
import { Listing } from "@/components/Listing";
import { SearchBox } from "@/components/client";
import { recentStore, rememberSearch } from "@/lib/shop";
import { popularSearches, searchProducts } from "@/lib/search";

export function SearchResults() {
  const params = useSearchParams();
  const q = (params.get("q") ?? "").trim();
  const results = useMemo(() => searchProducts(q), [q]);
  const recent = recentStore.useValue();
  useEffect(() => {
    if (q) rememberSearch(q);
  }, [q]);

  return (
    <>
      <header className="frame swiss gap-y-6 pt-8 pb-10 sm:pt-12">
        <h1 className="split-head text-2xl break-words">{q ? <>Results for “{q}”</> : "Search"}</h1>
        <div className="split-body grid gap-4 self-end max-w-2xl">
          <SearchBox size="lg" initial={q} key={q} autoFocus={!q} />
          {recent && recent.length > 0 && (
            <p className="text-sm flex flex-wrap gap-x-4 items-center">
              <span>Recent:</span>
              {recent.map((r) => (
                <Link key={r} className="link tap" href={`/search?q=${encodeURIComponent(r)}`}>{r}</Link>
              ))}
              <button type="button" className="btn btn-quiet text-sm" onClick={() => recentStore.write([])}>Clear</button>
            </p>
          )}
        </div>
      </header>

      {!q ? (
        <section className="frame swiss gap-y-6" aria-labelledby="h-sugg">
          <h2 id="h-sugg" className="split-head text-xl">Try searching for</h2>
          <ul className="split-body grid sm:grid-cols-2 gap-x-6 text-md">
            {popularSearches.map((s) => (
              <li key={s}><Link className="link tap" href={`/search?q=${encodeURIComponent(s)}`}>{s}</Link></li>
            ))}
          </ul>
        </section>
      ) : results.length ? (
        <Listing items={results} />
      ) : (
        <section className="frame swiss gap-y-6" aria-labelledby="h-none">
          <div className="split-head grid gap-3 content-start">
            <h2 id="h-none" className="text-xl">Nothing found for “{q}”</h2>
            <p>Check the spelling, try a product type such as “fridge”, or browse a category.</p>
          </div>
          <div className="split-body grid gap-6">
            <ul className="grid sm:grid-cols-2 gap-x-6 text-md">
              {categories.map((c) => (
                <li key={c.id}><Link className="link tap" href={`/c/${c.id}`}>{c.name}</Link></li>
              ))}
            </ul>
            <p>
              Can’t see what you need? <Link className="link strong" href="/support#contact">Ask us on WhatsApp</Link> and we’ll check stock.
            </p>
          </div>
        </section>
      )}
    </>
  );
}
