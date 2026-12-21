import Link from "next/link";
import { categories, type CategoryId } from "@/data/products";
import { CategoryIcon } from "./icons";
import { ProductPhoto } from "./ProductPhoto";

/** Shared layout for 404 / offline / error: same care as the home page. */
export function StatePage({
  code,
  title,
  children,
  actions,
  art = "fans",
}: {
  code?: string;
  title: string;
  children: React.ReactNode;
  actions?: React.ReactNode;
  art?: CategoryId;
}) {
  return (
    <main className="frame pt-6">
      <div className="card grid grid-cols-1 gap-8 md:grid-cols-[minmax(0,1fr)_16rem] md:items-center lg:p-12">
        <div className="grid grid-cols-1 gap-5 content-start min-w-0">
          {code && <p className="badge justify-self-start num">Error {code}</p>}
          <h1 className="text-2xl">{title}</h1>
          <div className="text-md grid grid-cols-1 gap-3 max-w-measure">{children}</div>
          {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
        </div>
        <div aria-hidden="true" className="photo hidden md:grid bg-mint rounded-card">
          <ProductPhoto photo={art} sizes="16rem" />
        </div>
      </div>
      <nav aria-label="Categories" className="mt-8">
        <h2 className="text-lg mb-3">Or pick a category</h2>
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
      </nav>
    </main>
  );
}
