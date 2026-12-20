import Link from "next/link";
import { categories } from "@/data/products";

/** Shared layout for 404 / offline / error: same care as the home page. */
export function StatePage({
  code,
  title,
  children,
  actions,
}: {
  code?: string;
  title: string;
  children: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <main className="frame swiss gap-y-10 pt-10 pb-6 sm:pt-16">
      {code && (
        <p aria-hidden="true" className="col-span-4 lg:col-span-12 display text-mega leading-[0.8] num">
          {code}
          <span className="text-accent">.</span>
        </p>
      )}
      <h1 className="split-head text-2xl">{title}</h1>
      <div className="split-body grid gap-6 content-start">
        <div className="text-md max-w-measure grid gap-3">{children}</div>
        {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
        <nav aria-label="Categories">
          <ul className="flex flex-wrap gap-x-6">
            {categories.map((c) => (
              <li key={c.id}><Link className="link tap" href={`/c/${c.id}`}>{c.name}</Link></li>
            ))}
          </ul>
        </nav>
      </div>
    </main>
  );
}
