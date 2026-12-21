"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import {
  IconCategory,
  IconDiscount,
  IconHome,
  IconMapPin,
  IconMenu2,
  IconPhone,
  IconShoppingCart,
  IconUser,
  IconX,
} from "@tabler/icons-react";
import { categories, categoryGroups, inCategory, zones } from "@/data/products";
import { useCart, zoneStore } from "@/lib/shop";
import { store, waLink } from "@/lib/store";
import { CategoryIcon, WhatsAppIcon } from "../icons";
import { SearchBox } from "../client";

const quick = [
  { href: "/deals", label: "Today’s deals" },
  { href: "/c/phones", label: "Phones" },
  { href: "/c/laptops", label: "Laptops" },
  { href: "/c/fridges", label: "Fridges" },
  { href: "/c/air-conditioners", label: "Air conditioners" },
  { href: "/c/power", label: "Generators & inverters" },
  { href: "/c/tvs", label: "TVs" },
  { href: "/support", label: "Help" },
];

/* Cart with a count bubble, icon-first like a marketplace header */
function MarketCart({ compact = false }: { compact?: boolean }) {
  const { count, ready } = useCart();
  return (
    <Link
      href="/cart"
      className="relative tap gap-2 px-2 rounded-inner strong hover:bg-brand-raised transition-colors duration-[var(--dur-fast)]"
      aria-label={ready ? `Cart, ${count} ${count === 1 ? "item" : "items"}` : "Cart"}
    >
      <span className="relative">
        <IconShoppingCart aria-hidden="true" className="size-7" stroke={1.75} />
        <span className="num absolute -top-2 -right-2.5 grid place-items-center min-w-6 h-6 px-1 rounded-pill bg-sun text-on-sun text-xs">
          {ready ? count : "–"}
        </span>
      </span>
      {!compact && <span className="hidden lg:inline">Cart</span>}
    </Link>
  );
}

/* "Deliver to" picker: the zone is remembered and drives every delivery estimate */
function DeliverTo() {
  const id = useId();
  const zone = zoneStore.useValue();
  return (
    <div className="hidden xl:flex items-center gap-2 px-2 shrink-0">
      <IconMapPin aria-hidden="true" className="size-6 text-sun" stroke={1.75} />
      <div className="grid leading-tight">
        <label htmlFor={id} className="text-xs text-on-brand-soft">Deliver to</label>
        <select
          id={id}
          className="bg-transparent text-on-brand strong text-sm cursor-pointer -ml-1 rounded-inner [&>option]:text-ink"
          value={zone ?? "lagos-mainland"}
          disabled={zone === undefined}
          onChange={(e) => zoneStore.write(e.target.value as typeof zones[number]["id"])}
        >
          {zones.map((z) => (
            <option key={z.id} value={z.id}>{z.name}</option>
          ))}
        </select>
      </div>
    </div>
  );
}

export function MarketHeader() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panel.current?.querySelector<HTMLElement>("button,a")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      opener.current?.focus();
    };
  }, [open]);

  const openMenu = (e: React.MouseEvent<HTMLElement>) => {
    opener.current = e.currentTarget;
    setOpen(true);
  };
  const current = (href: string) => (path === href || path.startsWith(`${href}/`) ? "page" : undefined);

  return (
    <>
      <header className="sticky top-0 z-40 bg-brand text-on-brand on-brand [--focus:var(--focus-on-brand)]">
        <div className="frame flex items-center gap-2 sm:gap-4 min-h-[var(--header-h)]">
          <button
            type="button"
            className="lg:hidden tap px-2 -ml-2 rounded-inner hover:bg-brand-raised"
            aria-label="All categories"
            aria-expanded={open}
            aria-controls="market-menu"
            onClick={openMenu}
          >
            <IconMenu2 aria-hidden="true" className="size-7" stroke={1.75} />
          </button>
          <Link href="/" className="logo tap shrink-0" aria-label="abby, home">
            abby
          </Link>
          <DeliverTo />
          <div className="hidden lg:block flex-1">
            <SearchBox departments />
          </div>
          <nav aria-label="Account" className="ml-auto lg:ml-0 flex items-center gap-1">
            <Link
              href="/account"
              aria-current={current("/account")}
              className="hidden md:grid tap px-2 rounded-inner leading-tight hover:bg-brand-raised transition-colors duration-[var(--dur-fast)]"
            >
              <span className="text-xs text-on-brand-soft">Your account</span>
              <span className="strong text-sm">Orders and saved</span>
            </Link>
            <Link
              href="/track"
              aria-current={current("/track")}
              className="hidden md:grid tap px-2 rounded-inner leading-tight hover:bg-brand-raised transition-colors duration-[var(--dur-fast)]"
            >
              <span className="text-xs text-on-brand-soft">Delivery</span>
              <span className="strong text-sm">Track order</span>
            </Link>
            <MarketCart />
          </nav>
        </div>
        <div className="lg:hidden frame pb-3">
          <SearchBox />
        </div>
        {/* Second row: all categories + quick links */}
        <div className="bg-brand-raised">
          <div className="frame flex items-center gap-2 min-h-12">
            <button
              type="button"
              className="hidden lg:inline-flex btn btn-sm gap-2 bg-brand text-on-brand hover:bg-brand"
              aria-expanded={open}
              aria-controls="market-menu"
              onClick={openMenu}
            >
              <IconMenu2 aria-hidden="true" className="size-5" stroke={2} />
              All categories
            </button>
            <nav aria-label="Quick links" className="min-w-0 flex-1">
              <ul className="scroll-row !gap-1 !py-1">
                {quick.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      aria-current={current(l.href)}
                      className={`tap min-h-10 px-3 rounded-pill text-sm strong whitespace-nowrap hover:bg-brand transition-colors duration-[var(--dur-fast)] aria-[current=page]:bg-sun aria-[current=page]:text-on-sun ${
                        l.href === "/deals" ? "text-sun" : ""
                      }`}
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <a href={store.phoneHref} className="hidden xl:inline-flex tap gap-2 px-3 text-sm strong shrink-0 rounded-pill hover:bg-brand">
              <IconPhone aria-hidden="true" className="size-5 text-sun" stroke={1.75} />
              Call to order {store.phone}
            </a>
          </div>
        </div>
      </header>

      {open && (
        <div className="fixed inset-0 z-50 flex" role="presentation">
          <button type="button" className="absolute inset-0 bg-scrim cursor-default" aria-label="Close categories" tabIndex={-1} onClick={() => setOpen(false)} />
          <div
            id="market-menu"
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-label="All categories"
            className="relative w-[min(22rem,88vw)] h-full bg-paper overflow-y-auto shadow-float slide-in"
          >
            <div className="flex items-center justify-between gap-3 px-5 min-h-[var(--header-h)] bg-brand text-on-brand on-brand [--focus:var(--focus-on-brand)]">
              <p className="logo">abby</p>
              <button type="button" className="tap px-2 rounded-inner hover:bg-brand-raised" aria-label="Close categories" onClick={() => setOpen(false)}>
                <IconX aria-hidden="true" className="size-6" stroke={2} />
              </button>
            </div>
            <nav aria-label="Categories" className="grid gap-6 p-5">
              {categoryGroups.map((g) => (
                <div key={g.id} className="grid gap-1">
                  <h2 className="text-md mb-1">{g.name}</h2>
                  <ul className="grid">
                    {categories.filter((c) => c.group === g.id).map((c) => (
                      <li key={c.id}>
                        <Link
                          href={`/c/${c.id}`}
                          aria-current={current(`/c/${c.id}`)}
                          className="tap w-full gap-3 px-2 -mx-2 rounded-inner hover:bg-mint aria-[current=page]:bg-mint aria-[current=page]:text-brand"
                        >
                          <span className="chip-icon"><CategoryIcon category={c.id} className="size-4" /></span>
                          <span className="flex-1">{c.name}</span>
                          <span className="num text-sm soft">{inCategory(c.id).length}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
              <div className="grid gap-2">
                <h2 className="text-md mb-1">Help and settings</h2>
                {[
                  { href: "/deals", label: "Today’s deals" },
                  { href: "/track", label: "Track an order" },
                  { href: "/account", label: "Your account" },
                  { href: "/compare", label: "Compare products" },
                  { href: "/support", label: "Delivery, returns and warranty" },
                ].map((l) => (
                  <Link key={l.href} href={l.href} className="tap px-2 -mx-2 rounded-inner hover:bg-mint">{l.label}</Link>
                ))}
              </div>
              <div className="card-brand grid gap-3">
                <p className="text-lg font-display strong">Order by phone or WhatsApp</p>
                <a className="btn btn-primary gap-2" href={waLink("Hello ABBY, I’d like to order.")} target="_blank" rel="noopener noreferrer">
                  <WhatsAppIcon />
                  Chat on WhatsApp
                </a>
                <a className="btn btn-outline" href={store.phoneHref}>Call {store.phone}</a>
              </div>
            </nav>
          </div>
        </div>
      )}

      <TabBar onCategories={openMenu} current={current} />
    </>
  );
}

/* Phones: app-style tab bar, as on marketplace apps */
function TabBar({ onCategories, current }: { onCategories: (e: React.MouseEvent<HTMLElement>) => void; current: (h: string) => "page" | undefined }) {
  const { count, ready } = useCart();
  const path = usePathname();
  const cls =
    "grid justify-items-center content-center gap-0.5 min-h-[var(--tabbar-h)] text-xs strong text-soft aria-[current=page]:text-brand";
  return (
    <nav aria-label="Shortcuts" className="lg:hidden fixed inset-x-0 bottom-0 z-40 bg-paper shadow-float pb-[env(safe-area-inset-bottom)]">
      <ul className="grid grid-cols-5">
        <li><Link href="/" aria-current={path === "/" ? "page" : undefined} className={cls}><IconHome aria-hidden="true" className="size-6" stroke={1.75} />Home</Link></li>
        <li>
          <button type="button" onClick={onCategories} className={`${cls} w-full`}>
            <IconCategory aria-hidden="true" className="size-6" stroke={1.75} />Categories
          </button>
        </li>
        <li><Link href="/deals" aria-current={current("/deals")} className={cls}><IconDiscount aria-hidden="true" className="size-6" stroke={1.75} />Deals</Link></li>
        <li><Link href="/account" aria-current={current("/account")} className={cls}><IconUser aria-hidden="true" className="size-6" stroke={1.75} />Account</Link></li>
        <li>
          <Link href="/cart" aria-current={current("/cart")} className={cls} aria-label={ready ? `Cart, ${count} ${count === 1 ? "item" : "items"}` : "Cart"}>
            <span className="relative">
              <IconShoppingCart aria-hidden="true" className="size-6" stroke={1.75} />
              <span className="num absolute -top-1.5 -right-3 grid place-items-center min-w-5 h-5 px-1 rounded-pill bg-sun text-on-sun text-[length:var(--fs-xs)] leading-none">
                {ready ? count : "–"}
              </span>
            </span>
            Cart
          </Link>
        </li>
      </ul>
    </nav>
  );
}
