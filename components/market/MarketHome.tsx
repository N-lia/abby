import Link from "next/link";
import {
  IconCash,
  IconPhoneCall,
  IconRosetteDiscountCheck,
  IconShieldCheck,
  IconTruckDelivery,
} from "@tabler/icons-react";
import { categories, categoryGroups, deals, inCategory, products, type CategoryId, type Product } from "@/data/products";
import { photoKeyFor, type PhotoKey } from "@/data/photos";
import { formatPrice, store, waLink } from "@/lib/store";
import { ArrowIcon, CategoryIcon, WhatsAppIcon } from "../icons";
import { ProductPhoto } from "../ProductPhoto";
import { ProductCard, percentOff, productHref } from "../product-bits";
import { Rail } from "./Rail";
import { RecentlyViewed } from "./RecentlyViewed";

const first = (c: CategoryId) => inCategory(c).find((p) => p.stock > 0) ?? inCategory(c)[0];
const named = (c: CategoryId, word: string) => inCategory(c).find((p) => p.name.toLowerCase().includes(word)) ?? first(c);

/** Four themed groups of four products, each with a "see more" link. */
const quads: { title: string; href: string; more: string; items: Product[] }[] = [
  {
    title: "Beat the heat",
    href: "/c/air-conditioners",
    more: "See all air conditioners",
    items: [first("air-conditioners"), first("fans"), first("freezers"), first("fridges")],
  },
  {
    title: "Ready for power cuts",
    href: "/c/power",
    more: "See generators and inverters",
    items: [named("power", "generator"), named("power", "inverter"), named("power", "stabiliser"), first("accessories")],
  },
  {
    title: "Work and study",
    href: "/c/laptops",
    more: "See all laptops",
    items: [first("laptops"), first("tablets"), first("phones"), first("audio")],
  },
  {
    title: "Under ₦100,000",
    href: "/c/accessories",
    more: "See power banks and chargers",
    items: products.filter((p) => p.stock > 0 && p.price < 100_000).sort((a, b) => a.price - b.price).slice(0, 4),
  },
];

/** Department grid: two wide tiles per row group keep the grid full at four columns. */
const wide: CategoryId[] = ["phones", "tvs", "laptops"];

const trust = [
  { Icon: IconShieldCheck, title: "Written warranty", text: "Up to 24 months, from ABBY" },
  { Icon: IconTruckDelivery, title: "Delivery cost upfront", text: "Shown for your area before you pay" },
  { Icon: IconCash, title: "Pay on delivery", text: "In Lagos, by card or transfer [confirm]" },
  { Icon: IconRosetteDiscountCheck, title: "Checked before it leaves", text: "Opened and tested with you [confirm]" },
];

export function MarketHome() {
  const offers = deals();
  return (
    <main>
      {/* Hero row: departments | banner | order help */}
      <div className="frame pt-4 grid grid-cols-1 gap-4 lg:grid-cols-[14.5rem_minmax(0,1fr)] xl:grid-cols-[14.5rem_minmax(0,1fr)_17rem]">
        <nav aria-label="Departments" className="hidden lg:block card !p-3 self-start">
          <ul className="grid">
            {categories.map((c) => (
              <li key={c.id}>
                <Link href={`/c/${c.id}`} className="flex items-center gap-3 min-h-10 px-2 rounded-inner text-sm strong hover:bg-mint hover:text-brand">
                  <CategoryIcon category={c.id} className="size-5 text-brand" />
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <section aria-labelledby="h-hero" className="card-brand on-brand grid grid-cols-1 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] gap-6 items-center !p-6 sm:!p-8 overflow-hidden">
          <div className="grid gap-5 content-center min-w-0">
            <h1 id="h-hero" className="display text-2xl">Appliances and gadgets, with the warranty in writing.</h1>
            <p className="text-md text-on-brand-soft max-w-measure">
              {products.length} products in {categories.length} departments. See the delivery cost to your area on every product, before you pay.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link className="btn btn-primary btn-lg gap-2" href="/deals">
                Shop today’s deals <ArrowIcon />
              </Link>
              <Link className="btn btn-lg text-on-brand shadow-[inset_0_0_0_var(--field-width)_var(--on-brand)]" href="#departments">
                Browse departments
              </Link>
            </div>
          </div>
          <div aria-hidden="true" className="hidden md:grid grid-cols-2 gap-3">
            <div className="photo row-span-2 aspect-auto"><ProductPhoto photo="fridges" sizes="20vw" priority /></div>
            <div className="photo"><ProductPhoto photo="phones" sizes="12vw" priority /></div>
            <div className="photo"><ProductPhoto photo="air-conditioners" sizes="12vw" priority /></div>
          </div>
        </section>

        <aside aria-label="Order help" className="hidden xl:grid gap-3 content-start">
          <a href={store.phoneHref} className="card !p-4 flex items-center gap-3 lift hover:text-brand">
            <span className="chip-icon size-11 shrink-0"><IconPhoneCall aria-hidden="true" className="size-5" stroke={1.75} /></span>
            <span className="grid">
              <strong>Call to order</strong>
              <span className="text-sm soft">{store.phone}</span>
            </span>
          </a>
          <a href={waLink("Hello ABBY, I’d like to order.")} target="_blank" rel="noopener noreferrer" className="card !p-4 flex items-center gap-3 lift hover:text-brand">
            <span className="chip-icon size-11 shrink-0"><WhatsAppIcon className="size-5" /></span>
            <span className="grid">
              <strong>Order on WhatsApp</strong>
              <span className="text-sm soft">Send a photo, get a quote</span>
            </span>
          </a>
          <div className="card !p-4 grid gap-2 bg-sun-soft">
            <strong>Delivery from {formatPrice(1500)} in Lagos</strong>
            <p className="text-sm soft">Fees and days for every area are on each product. [Confirm rates.]</p>
            <Link href="/support#delivery" className="btn btn-sm btn-outline justify-self-start">See delivery areas</Link>
          </div>
        </aside>
      </div>

      {/* Trust strip */}
      <section aria-label="Why buy from ABBY" className="frame mt-4">
        <ul className="card !p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {trust.map(({ Icon, title, text }) => (
            <li key={title} className="flex items-center gap-3">
              <Icon aria-hidden="true" className="size-8 shrink-0 text-brand" stroke={1.5} />
              <span className="grid leading-snug">
                <strong className="text-sm">{title}</strong>
                <span className="text-sm soft">{text}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* Deals rail */}
      <section className="frame section" aria-labelledby="h-deals">
        <div className="card !p-4 sm:!p-5 grid grid-cols-1 gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="h-deals" className="text-xl">Today’s deals</h2>
            <Link href="/deals" className="btn btn-soft btn-sm gap-2">See all {offers.length} deals <ArrowIcon /></Link>
          </div>
          <Rail label="Today’s deals">
            {offers.map((p, i) => <ProductCard key={p.id} product={p} priority={i < 2} />)}
          </Rail>
        </div>
      </section>

      {/* Themed groups of four */}
      <section className="frame section" aria-label="Shop by need">
        <ul className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {quads.map((q) => (
            <li key={q.title} className="card !p-4 grid gap-3 content-start">
              <h2 className="text-lg">{q.title}</h2>
              <ul className="grid grid-cols-2 gap-3">
                {q.items.map((p) => (
                  <li key={p.id}>
                    <Link href={productHref(p)} className="group grid gap-1">
                      <span className="photo">
                        <ProductPhoto photo={photoKeyFor(p)} sizes="(min-width: 1280px) 9vw, (min-width: 640px) 20vw, 42vw" className="transition-transform duration-[var(--dur-slow)] group-hover:scale-[1.05]" />
                        {percentOff(p) > 0 && <span className="badge badge-sun num absolute top-1.5 left-1.5 text-xs">−{percentOff(p)}%</span>}
                      </span>
                      <span className="text-sm leading-snug line-clamp-2 group-hover:text-brand group-hover:underline">{p.name}</span>
                      <span className="num text-sm strong">{formatPrice(p.price)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Link href={q.href} className="link text-sm strong justify-self-start mt-auto">{q.more}</Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Department grid: photo tiles with a button each */}
      <section id="departments" className="frame section scroll-mt-32" aria-labelledby="h-depts">
        <div className="section-head !mb-4">
          <h2 id="h-depts" className="text-2xl">Shop by department</h2>
          <p className="soft">Home appliances for the house, gadgets for everything else.</p>
        </div>
        <ul className="grid grid-cols-2 md:grid-cols-4 auto-rows-[13rem] md:auto-rows-[15rem] grid-flow-dense gap-3 md:gap-4">
          {categories.map((c) => {
            const big = c.id === "fridges";
            const span = big ? "col-span-2 row-span-2" : c.id === "phones" ? "col-span-2" : wide.includes(c.id) ? "md:col-span-2" : "";
            return (
              <li key={c.id} className={span}>
                <Link href={`/c/${c.id}`} className="group photo !aspect-auto h-full rounded-card block shadow-card">
                  <ProductPhoto
                    photo={c.id as PhotoKey}
                    sizes={big ? "(min-width: 768px) 50vw, 100vw" : "(min-width: 768px) 25vw, 50vw"}
                    className="transition-transform duration-[var(--dur-slow)] group-hover:scale-[1.04]"
                  />
                  <span className="absolute inset-x-2 bottom-2 bg-paper rounded-inner p-2.5 md:p-3 grid grid-cols-[1fr_auto] items-center gap-x-3 shadow-card">
                    <span className="min-w-0">
                      <span className={`block font-display strong leading-tight ${big ? "text-xl" : "text-base md:text-md"}`}>{c.name}</span>
                      <span className="block text-sm soft num whitespace-nowrap">{inCategory(c.id).length} products</span>
                    </span>
                    <span className="btn btn-primary btn-sm !px-3 gap-1" aria-hidden="true">
                      <span className="hidden sm:inline">Shop now</span>
                      <ArrowIcon />
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {/* One rail per group */}
      {categoryGroups.map((g) => {
        const items = products.filter((p) => categories.find((c) => c.id === p.category)?.group === g.id && p.stock > 0);
        const firstCat = categories.find((c) => c.group === g.id)!;
        return (
          <section key={g.id} className="frame section" aria-labelledby={`h-rail-${g.id}`}>
            <div className="section-head !mb-3">
              <h2 id={`h-rail-${g.id}`} className="text-xl">{g.name}</h2>
              <Link href={`/c/${firstCat.id}`} className="btn btn-soft btn-sm gap-2">Browse {g.name.toLowerCase()} <ArrowIcon /></Link>
            </div>
            <Rail label={g.name}>
              {items.map((p) => <ProductCard key={p.id} product={p} />)}
            </Rail>
          </section>
        );
      })}

      <RecentlyViewed />

      {/* Order by phone banner */}
      <section className="frame section" aria-labelledby="h-order">
        <div className="card-brand on-brand grid gap-5 md:grid-cols-[1fr_auto] md:items-center">
          <div className="grid gap-2 max-w-measure">
            <h2 id="h-order" className="text-2xl">Rather order by phone?</h2>
            <p className="text-md text-on-brand-soft">Tell us what you need and where you live. We’ll confirm the price, delivery cost and day, then send a payment link or take payment on delivery.</p>
          </div>
          <div className="grid gap-3 sm:flex sm:flex-wrap md:grid">
            <a className="btn btn-primary btn-lg gap-2" href={waLink("Hello ABBY, I’d like to order.")} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon />
              Order on WhatsApp
            </a>
            <a className="btn btn-lg text-on-brand shadow-[inset_0_0_0_var(--field-width)_var(--on-brand)]" href={store.phoneHref}>Call {store.phone}</a>
          </div>
        </div>
      </section>
    </main>
  );
}
