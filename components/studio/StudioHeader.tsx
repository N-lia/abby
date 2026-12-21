"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { IconMenu2, IconSearch, IconShoppingBag, IconX } from "@tabler/icons-react";
import { categories, categoryGroups } from "@/data/products";
import { useCart } from "@/lib/shop";
import { CategoryIcon } from "../icons";
import { SearchBox } from "../client";

const nav = [
  { href: "/deals", label: "Deals" },
  { href: "/support#delivery", label: "Delivery" },
  { href: "/support", label: "Help" },
];

const round =
  "relative grid place-items-center size-11 rounded-pill bg-mint hover:bg-photo transition-colors duration-[var(--dur-fast)] aria-expanded:bg-ink aria-expanded:text-paper";

export function StudioHeader() {
  const path = usePathname();
  const [panel, setPanel] = useState<"none" | "catalogue" | "search">("none");
  const { count, ready } = useCart();
  const box = useRef<HTMLDivElement>(null);

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setPanel("none"), [path]);
  useEffect(() => {
    if (panel === "none") return;
    if (panel === "catalogue") box.current?.querySelector<HTMLElement>("a")?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setPanel("none");
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [panel]);

  const toggle = (p: "catalogue" | "search") => setPanel((cur) => (cur === p ? "none" : p));
  const current = (href: string) => (path === href || path.startsWith(`${href}/`) ? "page" : undefined);

  return (
    <header className="sticky top-0 z-40 bg-paper">
      <div className="frame grid grid-cols-[1fr_auto] lg:grid-cols-[1fr_auto_1fr] items-center gap-4 min-h-[var(--header-h)]">
        <Link href="/" className="logo tap justify-self-start text-ink" aria-label="abby, home">
          abby
        </Link>
        <nav aria-label="Main" className="hidden lg:flex items-center gap-1">
          <button
            type="button"
            aria-expanded={panel === "catalogue"}
            aria-controls="studio-panel"
            onClick={() => toggle("catalogue")}
            className="tap px-4 rounded-pill text-sm font-semibold text-brand hover:bg-mint aria-expanded:bg-mint"
          >
            Catalogue
          </button>
          {nav.map((l) => (
            <Link key={l.href} href={l.href} aria-current={current(l.href)} className="tap px-4 rounded-pill text-sm hover:bg-mint aria-[current=page]:bg-mint">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2 justify-self-end">
          <button type="button" className={round} aria-label="Search" aria-expanded={panel === "search"} aria-controls="studio-panel" onClick={() => toggle("search")}>
            {panel === "search" ? <IconX aria-hidden="true" className="size-5" stroke={1.75} /> : <IconSearch aria-hidden="true" className="size-5" stroke={1.75} />}
          </button>
          <Link href="/cart" className={round} aria-label={ready ? `Cart, ${count} ${count === 1 ? "item" : "items"}` : "Cart"}>
            <IconShoppingBag aria-hidden="true" className="size-5" stroke={1.75} />
            {ready && count > 0 && (
              <span className="num absolute -top-1 -right-1 grid place-items-center min-w-5 h-5 px-1 rounded-pill bg-brand text-on-brand text-[length:var(--fs-xs)] leading-none">
                {count}
              </span>
            )}
          </Link>
          <button type="button" className={`${round} lg:hidden`} aria-label="Menu" aria-expanded={panel === "catalogue"} aria-controls="studio-panel" onClick={() => toggle("catalogue")}>
            {panel === "catalogue" ? <IconX aria-hidden="true" className="size-5" stroke={1.75} /> : <IconMenu2 aria-hidden="true" className="size-5" stroke={1.75} />}
          </button>
        </div>
      </div>

      {panel !== "none" && (
        <div id="studio-panel" ref={box} className="absolute inset-x-0 top-full bg-paper shadow-float fade-in max-h-[calc(100dvh-var(--header-h))] overflow-y-auto">
          <div className="frame py-6">
            {panel === "search" ? (
              <div className="max-w-2xl mx-auto">
                <SearchBox size="lg" autoFocus />
              </div>
            ) : (
              <div className="grid gap-6 lg:grid-cols-2">
                {categoryGroups.map((g) => (
                  <nav key={g.id} aria-label={g.name} className="grid gap-2 content-start">
                    <h2 className="text-sm soft font-semibold">{g.name}</h2>
                    <ul className="grid grid-cols-2 gap-2">
                      {categories.filter((c) => c.group === g.id).map((c) => (
                        <li key={c.id}>
                          <Link href={`/c/${c.id}`} aria-current={current(`/c/${c.id}`)} className="flex items-center gap-3 min-h-12 px-3 rounded-inner bg-mint hover:bg-photo text-sm font-semibold aria-[current=page]:text-brand">
                            <CategoryIcon category={c.id} className="size-5 shrink-0" />
                            {c.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </nav>
                ))}
                <nav aria-label="More" className="lg:hidden grid gap-1">
                  {[...nav, { href: "/track", label: "Track an order" }, { href: "/account", label: "Account" }].map((l) => (
                    <Link key={l.href} href={l.href} className="tap px-3 rounded-inner hover:bg-mint text-md">{l.label}</Link>
                  ))}
                </nav>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
