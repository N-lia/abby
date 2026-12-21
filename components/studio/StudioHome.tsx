import Image from "next/image";
import Link from "next/link";
import { IconArrowRight, IconMessageCircle, IconSettings, IconShieldCheck } from "@tabler/icons-react";
import { byId, categories, deals, inCategory, type CategoryId, type Product } from "@/data/products";
import { cutouts, type PhotoKey } from "@/data/photos";
import { formatPrice, waLink } from "@/lib/store";
import { ProductCard } from "../product-bits";
import { ProductPhoto } from "../ProductPhoto";

const fromPrice = (c: CategoryId) => Math.min(...inCategory(c).map((p) => p.price));
const pick = (...ids: string[]) => ids.map(byId).filter((p): p is Product => Boolean(p));

/** A category tile: name, round arrow, product cut-out. */
function Tile({
  category,
  photo = category,
  accent = false,
  className = "",
  sizes,
  label,
}: {
  category: CategoryId;
  photo?: PhotoKey;
  accent?: boolean;
  className?: string;
  sizes: string;
  label?: string;
}) {
  const c = categories.find((x) => x.id === category)!;
  return (
    <Link
      href={`/c/${c.id}`}
      className={`group relative overflow-hidden rounded-card p-4 sm:p-5 flex flex-col min-h-48 sm:min-h-56 lift ${accent ? "bg-brand text-on-brand" : "bg-mint text-ink"} ${className}`}
    >
      <span className="flex items-start justify-between gap-3 relative z-10">
        <span className="grid gap-1">
          <span className="text-base sm:text-lg font-semibold leading-tight">{label ?? c.name}</span>
          <span className={`num text-sm ${accent ? "text-on-brand-soft" : "soft"}`}>From {formatPrice(fromPrice(c.id))}</span>
        </span>
        <span className="round-btn shrink-0" aria-hidden="true"><IconArrowRight className="size-5" stroke={2} /></span>
      </span>
      <span className="relative flex-1 min-h-28 sm:min-h-40 mt-3">
        <ProductPhoto photo={photo} sizes={sizes} className="transition-transform duration-[var(--dur-slow)] group-hover:scale-[1.05]" />
      </span>
    </Link>
  );
}

export function StudioHome() {
  const picks = pick("ab-ph128", "ab-lt14", "ab-eb30", "ab-sw7");
  const home = pick("ab-rf345", "ab-ac15i", "ab-wf8", "ab-gn35");
  const offers = deals().slice(0, 4);
  const hero = byId("ab-ph128");

  return (
    <main>
      {/* Hero: big headline, floating cut-outs */}
      <section aria-labelledby="h-hero" className="frame pt-2">
        <div className="relative bg-mint rounded-card overflow-hidden grid grid-cols-1 lg:grid-cols-[1.05fr_1fr] min-h-[34rem]">
          <div className="relative z-10 grid gap-5 sm:gap-6 content-center p-6 sm:p-12 lg:pr-0">
            <h1 id="h-hero" className="display text-hero leading-[0.95]">Tech for every day at home.</h1>
            <p className="text-md soft max-w-[28ch]">Phones, laptops, fridges and backup power. Written warranty, delivery cost shown before you pay.</p>
            <div className="flex flex-wrap items-center gap-3">
              <Link href="#find" className="btn btn-primary btn-lg">Choose your device</Link>
              <Link href="/deals" className="btn btn-quiet">See today’s deals</Link>
            </div>
          </div>
          <div aria-hidden="true" className="relative min-h-64 sm:min-h-80 lg:min-h-0">
            {/* Solid sun dot, echoes the logo */}
            <span className="absolute left-[12%] bottom-[16%] size-14 sm:size-20 rounded-pill bg-sun" />
            {cutouts.phones && (
              <Image src={cutouts.phones} alt="" priority sizes="(min-width: 1024px) 22vw, 50vw"
                className="absolute left-1/2 top-1/2 h-[74%] w-auto -translate-x-1/2 -translate-y-1/2 rotate-[14deg] drop-shadow-[0_30px_40px_rgb(17_22_19/0.22)]" />
            )}
            {cutouts.audio && (
              <Image src={cutouts.audio} alt="" sizes="14vw"
                className="absolute left-[4%] top-[8%] w-[30%] h-auto -rotate-12 drop-shadow-[0_20px_24px_rgb(17_22_19/0.18)]" />
            )}
            {cutouts.wearables && (
              <Image src={cutouts.wearables} alt="" sizes="16vw"
                className="absolute right-[2%] bottom-[6%] w-[38%] h-auto rotate-6 drop-shadow-[0_20px_24px_rgb(17_22_19/0.18)]" />
            )}
            {hero && (
              <p className="hidden sm:flex absolute right-[5%] top-[7%] items-center gap-3 text-sm soft">
                <span className="w-12 h-px bg-current" />
                <span className="num">{hero.brand} {hero.model}, {formatPrice(hero.price)}</span>
              </p>
            )}
          </div>
          <span className="badge bg-paper absolute bottom-4 right-4 text-xs">[sample photos]</span>
        </div>
      </section>

      {/* Find yours: bento */}
      <section id="find" aria-labelledby="h-find" className="frame section scroll-mt-24">
        <h2 id="h-find" className="text-2xl mb-6">Find yours</h2>
        <div className="grid grid-cols-2 lg:grid-cols-[1fr_1.25fr_1fr] lg:grid-rows-[15rem_15rem] gap-3 sm:gap-4">
          <Tile category="phones" accent className="col-span-2 lg:col-span-1 lg:row-span-2 min-h-72" sizes="(min-width: 1024px) 28vw, 90vw" label="Smartphones" />
          <Tile category="laptops" className="col-span-2 lg:col-span-1 lg:row-span-2 min-h-72" sizes="(min-width: 1024px) 34vw, 90vw" />
          <Tile category="audio" sizes="(min-width: 1024px) 26vw, 90vw" label="Headphones and speakers" />
          <Tile category="accessories" sizes="(min-width: 1024px) 26vw, 90vw" label="Power banks and chargers" />
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mt-3 sm:mt-4">
          <Tile category="air-conditioners" sizes="(min-width: 1024px) 22vw, 90vw" />
          <Tile category="washing-machines" sizes="(min-width: 1024px) 22vw, 90vw" />
          <Tile category="power" photo="power-station" sizes="(min-width: 1024px) 22vw, 90vw" />
          <Tile category="small-kitchen" sizes="(min-width: 1024px) 22vw, 90vw" />
        </div>
        <nav aria-label="All categories" className="mt-5 -mx-4 sm:mx-0">
          <ul className="flex gap-2 overflow-x-auto px-4 pb-1 sm:px-0 sm:flex-wrap">
            {categories.map((c) => (
              <li key={c.id} className="shrink-0"><Link href={`/c/${c.id}`} className="chip">{c.name}</Link></li>
            ))}
          </ul>
        </nav>
      </section>

      {/* Picks */}
      <section aria-labelledby="h-picks" className="frame section">
        <div className="section-head">
          <h2 id="h-picks" className="text-2xl">Our picks for every day</h2>
          <Link href="/c/phones" className="btn btn-quiet gap-2">All gadgets <IconArrowRight aria-hidden="true" className="size-5" stroke={2} /></Link>
        </div>
        <ul className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {picks.map((p, i) => <li key={p.id}><ProductCard product={p} priority={i < 2} /></li>)}
        </ul>
      </section>

      <section aria-labelledby="h-home" className="frame section">
        <div className="section-head">
          <h2 id="h-home" className="text-2xl">For the home</h2>
          <Link href="/c/fridges" className="btn btn-quiet gap-2">All appliances <IconArrowRight aria-hidden="true" className="size-5" stroke={2} /></Link>
        </div>
        <ul className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {home.map((p) => <li key={p.id}><ProductCard product={p} /></li>)}
        </ul>
      </section>

      {offers.length > 0 && (
        <section aria-labelledby="h-offers" className="frame section">
          <div className="section-head">
            <h2 id="h-offers" className="text-2xl">On offer now</h2>
            <Link href="/deals" className="btn btn-quiet gap-2">All deals <IconArrowRight aria-hidden="true" className="size-5" stroke={2} /></Link>
          </div>
          <ul className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {offers.map((p) => <li key={p.id}><ProductCard product={p} /></li>)}
          </ul>
        </section>
      )}

      {/* Calm purchase panel */}
      <section aria-labelledby="h-calm" className="frame section">
        <div className="bg-mint rounded-card p-7 sm:p-10 grid gap-8 lg:grid-cols-[1fr_auto]">
          <div className="grid gap-8">
            <h2 id="h-calm" className="text-3xl leading-[1.05] tracking-display">Good appliances.<br />A calm purchase.</h2>
            <ul className="grid gap-6 sm:grid-cols-3">
              {[
                { Icon: IconShieldCheck, title: "Checked when it arrives", text: "Open it and test it with the driver before you sign. [Confirm.]" },
                { Icon: IconSettings, title: "Set up for you", text: "We connect it, switch it on and move your data on phones. [Confirm.]" },
                { Icon: IconMessageCircle, title: "Help after you buy", text: "Call or WhatsApp us with a question at any time in the warranty." },
              ].map(({ Icon, title, text }) => (
                <li key={title} className="grid grid-cols-[auto_1fr] gap-3 items-start">
                  <span className="grid place-items-center size-12 rounded-pill bg-paper text-brand"><Icon aria-hidden="true" className="size-6" stroke={1.5} /></span>
                  <span className="grid gap-1">
                    <strong className="font-semibold">{title}</strong>
                    <span className="text-sm soft">{text}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div className="grid gap-4 content-between justify-items-start lg:justify-items-end lg:max-w-xs">
            <a className="btn btn-primary btn-lg" href={waLink("Hello ABBY, can you help me choose?")} target="_blank" rel="noopener noreferrer">Help me choose</a>
            <div className="flex items-center gap-4">
              <p className="text-sm soft max-w-[22ch] lg:text-right">A person at ABBY will suggest what fits your home and budget.</p>
              <span className="grid place-items-center size-20 shrink-0 rounded-pill bg-paper text-xs soft text-center p-2">[Team photo]</span>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
