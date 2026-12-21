"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo } from "react";
import { categories } from "@/data/products";
import { Listing } from "@/components/Listing";
import { SearchBox } from "@/components/client";
import { CategoryIcon } from "@/components/icons";
import { recentStore, rememberSearch } from "@/lib/shop";
import { popularSearches, searchProducts } from "@/lib/search";

export function SearchResults() {
  const params = useSearchParams();
  const q = (params.get("q") ?? "").trim();
  const cat = categories.find((c) => c.id === params.get("cat"));
  const results = useMemo(() => {
    const r = searchProducts(q);
    return cat ? r.filter((p) => p.category === cat.id) : r;
  }, [q, cat]);
  const recent = recentStore.useValue();
  useEffect(() => {
    if (q) rememberSearch(q);
  }, [q]);

  return (
    <>
      <header className="frame pt-6 pb-8 sm:pt-8 grid gap-4">
        <h1 className="text-2xl break-words">{q ? <>Results for “{q}”{cat && <> in {cat.name}</>}</> : "What are you looking for?"}</h1>
        <div className="grid gap-3 max-w-2xl">
          <SearchBox size="lg" initial={q} key={q} autoFocus={!q} />
          {recent && recent.length > 0 && (
            <p className="text-sm flex flex-wrap gap-2 items-center">
              <span className="soft">You searched for:</span>
              {recent.map((r) => (
                <Link key={r} className="chip chip-soft min-h-9" href={`/search?q=${encodeURIComponent(r)}`}>{r}</Link>
              ))}
              <button type="button" className="btn btn-quiet text-sm" onClick={() => recentStore.write([])}>Clear</button>
            </p>
          )}
        </div>
      </header>

      {!q ? (
        <section className="frame" aria-labelledby="h-sugg">
          <h2 id="h-sugg" className="text-xl mb-4">Try searching for</h2>
          <ul className="flex flex-wrap gap-2">
            {popularSearches.map((s) => (
              <li key={s}><Link className="chip" href={`/search?q=${encodeURIComponent(s)}`}>{s}</Link></li>
            ))}
          </ul>
        </section>
      ) : results.length ? (
        <Listing items={results} />
      ) : (
        <section className="frame" aria-labelledby="h-none">
          <div className="card-soft grid gap-5">
            <div className="grid gap-2">
              <h2 id="h-none" className="text-xl">Nothing found for “{q}”</h2>
              <p className="soft">Check the spelling, try a product type such as “fridge”, or pick a category.</p>
            </div>
            <ul className="flex flex-wrap gap-2">
              {categories.map((c) => (
                <li key={c.id}>
                  <Link className="chip" href={`/c/${c.id}`}>
                    <span className="chip-icon"><CategoryIcon category={c.id} className="size-4" /></span>
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
            <p>
              Can’t see what you need? <Link className="link" href="/support#contact">Ask us on WhatsApp</Link> and we’ll check stock.
            </p>
          </div>
        </section>
      )}
    </>
  );
}
