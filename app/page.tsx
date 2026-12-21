import Link from "next/link";
import { byId, categories, categoryGroups, deals, inCategory, products, zones, type Product } from "@/data/products";
import { CategoryIcon } from "@/components/icons";
import { ProductPhoto } from "@/components/ProductPhoto";
import { photoKeyFor } from "@/data/photos";
import { AddToCart, SearchBox, CompareToggle } from "@/components/client";
import { ArrowIcon, BoltIcon, BoxIcon, PeopleIcon, RoomIcon, ShieldIcon, StoreIcon, TruckIcon } from "@/components/icons";
import { HelpStrip, JsonLd, Price, ProductCard, RatingPlate, StockLine, categoryName, productHref } from "@/components/product-bits";
import { VisitForm } from "@/components/VisitForm";
import { formatPrice, store } from "@/lib/store";
import { isMarket, isStudio } from "@/lib/style";
import { StudioHome } from "@/components/studio/StudioHome";
import { MarketHome } from "@/components/market/MarketHome";

// Rough sizing guides. General rules of thumb, flagged for ABBY to confirm.
const guides = [
  {
    id: "fridge",
    title: "Which fridge size?",
    icon: PeopleIcon,
    head: "Household",
    rows: [
      ["1–2 people", "Under 200 litres"],
      ["3–4 people", "200–350 litres"],
      ["5 or more", "350 litres and up"],
    ],
    href: "/c/fridges",
    cta: "See fridges",
  },
  {
    id: "ac",
    title: "Which AC power?",
    icon: RoomIcon,
    head: "Room",
    rows: [
      ["Small bedroom, up to 12 m²", "1HP"],
      ["Bedroom or office, 12–20 m²", "1.5HP"],
      ["Living room, 20–30 m²", "2HP"],
    ],
    href: "/c/air-conditioners",
    cta: "See air conditioners",
  },
  {
    id: "powerbank",
    title: "Which power bank?",
    icon: BoltIcon,
    head: "You need to charge",
    rows: [
      ["One phone, through the day", "10,000 mAh"],
      ["Phone and tablet, or long power cuts", "20,000 mAh"],
      ["A laptop too", "20,000 mAh, 65W USB-C"],
    ],
    href: "/c/accessories",
    cta: "See power banks",
  },
] as const;

const promises = [
  { icon: TruckIcon, title: "Delivery you can price up front", text: "Pick your area on any product to see the fee and arrival window. Our team carries big appliances inside and switches them on before leaving. [Confirm.]" },
  { icon: ShieldIcon, title: "A written warranty from ABBY", text: "Each product lists how long it’s covered and what’s included. Claim by phone or WhatsApp with your order number." },
  { icon: BoxIcon, title: "Damaged on arrival? Refuse it", text: "Say no at the door and we replace it." },
];

// Showcase: a few products presented large, with a plain reason to pick each.
const picks: { id: string; why: string }[] = [
  { id: "ab-rf345", why: "Room for a family of three or four. The inverter compressor slows down instead of switching on and off, so it runs quieter and uses less power." },
  { id: "ab-ph128", why: "A big 6.7\" screen, 128GB of storage and a 5,000 mAh battery that lasts the day. 5G and dual SIM." },
  { id: "ab-ac15i", why: "Right for a bedroom or small office up to about 20 m². The inverter holds the temperature without loud starts." },
  { id: "ab-lt14", why: "Light enough to carry every day at 1.4 kg, with a fast SSD. Good for school, office work and video calls." },
];

export default function Home() {
  const offers = deals().slice(0, 6);
  const showcase = picks.map((x) => ({ ...x, p: byId(x.id) })).filter((x): x is { id: string; why: string; p: Product } => Boolean(x.p));
  const fees = zones.map((z) => {
    const all = products.map((p) => p.deliveryEstimateByZone[z.id]);
    return {
      ...z,
      from: Math.min(...all.map((e) => e.fee)),
      days: [Math.min(...all.map((e) => e.days[0])), Math.max(...all.map((e) => e.days[1]))],
    };
  });
  const facts = [
    { value: `${products.length}`, label: `products in ${categories.length} categories` },
    { value: `${Math.max(...products.map((p) => p.warrantyMonths))} months`, label: "longest warranty, written by ABBY" },
    { value: formatPrice(fees[0].from), label: "lowest delivery fee in Lagos [confirm]" },
    { value: "On delivery", label: "pay in Lagos by card or transfer [confirm]" },
  ];

  const storeLd = (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "ElectronicsStore",
        name: store.name,
        url: store.siteUrl,
        telephone: store.phone,
        address: store.address,
        openingHours: store.hours,
        currenciesAccepted: "NGN",
      }}
    />
  );
  if (isMarket) return <>{storeLd}<MarketHome /></>;
  if (isStudio) return <>{storeLd}<StudioHome /></>;
  return (
    <main>
      {storeLd}

      {/* 1. Statement hero: greeting, search, two buttons, facts strip */}
      <section className="frame pt-3" aria-labelledby="h-hero">
        <div className="card-brand grid grid-cols-1 gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-center lg:!p-14">
          <div className="grid grid-cols-1 gap-6 min-w-0">
            <h1 id="h-hero" className="display text-hero max-w-[12ch]">
              Hi! What do you need today?
            </h1>
            <p className="text-md soft max-w-measure">
              Fridges, ACs, TVs, phones, laptops and backup power. Every product shows the warranty and what delivery costs to your area, before you pay.
            </p>
            <SearchBox size="lg" />
            <div className="flex flex-wrap gap-3">
              <Link className="btn btn-primary btn-lg gap-2" href="#shop">
                Shop by category <ArrowIcon />
              </Link>
              <Link className="btn btn-outline btn-lg" href="#visit">Book a shop visit</Link>
            </div>
          </div>
          {/* Photo cluster (decorative): sample photos, credited on /credits */}
          <div aria-hidden="true" className="hidden md:grid grid-cols-2 gap-4 max-w-md lg:max-w-none justify-self-center w-full">
            <div className="photo rounded-card row-span-2 aspect-auto">
              <ProductPhoto photo="fridges" sizes="(min-width: 1024px) 18vw, 30vw" priority />
            </div>
            <div className="photo rounded-card aspect-[4/3]">
              <ProductPhoto photo="laptops" sizes="(min-width: 1024px) 18vw, 30vw" priority />
            </div>
            <div className="photo rounded-card aspect-[4/3]">
              <ProductPhoto photo="tvs" sizes="(min-width: 1024px) 18vw, 30vw" priority />
            </div>
          </div>
          <dl className="lg:col-span-2 grid grid-cols-2 lg:grid-cols-4 gap-3">
            {facts.map((f) => (
              <div key={f.label} className="rounded-inner bg-brand-raised p-4 grid gap-1 content-start">
                <dt className="sr-only">{f.label}</dt>
                <dd className="num text-xl font-extrabold text-sun leading-tight">{f.value}</dd>
                <dd className="text-sm soft">{f.label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* 2. Shop by category */}
      <section id="shop" className="frame section" aria-labelledby="h-cats">
        <div className="section-head">
          <h2 id="h-cats" className="text-2xl">What are you shopping for?</h2>
        </div>
        <div className="grid gap-8">
          {categoryGroups.map((g) => (
            <div key={g.id} className="grid gap-3">
              <h3 className="text-lg">{g.name}</h3>
              <ul className={`grid grid-cols-2 gap-3 sm:gap-4 ${g.id === "home" ? "md:grid-cols-4" : "md:grid-cols-3 lg:grid-cols-6"}`}>
                {categories.filter((c) => c.group === g.id).map((c) => (
                  <li key={c.id}>
                    <Link href={`/c/${c.id}`} className="card lift grid gap-3 content-start h-full p-4 sm:p-5">
                      <span className="grid place-items-center size-14 rounded-pill bg-mint text-brand">
                        <CategoryIcon category={c.id} className="size-7" />
                      </span>
                      <span className="grid gap-1">
                        <span className="text-md font-display strong leading-snug">{c.name}</span>
                        <span className="text-sm soft hidden sm:block">{c.blurb}</span>
                        <span className="text-sm text-brand strong num">{inCategory(c.id).length} products</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Showcase: big alternating rows with buttons */}
      <section className="frame section" aria-labelledby="h-picks">
        <div className="grid gap-4 lg:grid-cols-2 lg:items-end mb-6">
          <h2 id="h-picks" className="text-2xl max-w-[16ch]">A few we’d pick ourselves</h2>
          <div className="grid gap-3">
            <p className="soft max-w-measure">Good value, easy to live with, and asked about most in the shop. Jump straight to one:</p>
            <ul className="flex flex-wrap gap-2">
              {showcase.map(({ p }) => (
                <li key={p.id}>
                  <a className="chip" href={`#pick-${p.id}`}>
                    <span className="chip-icon"><CategoryIcon category={p.category} className="size-4" /></span>
                    {categoryName(p.category)}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="grid gap-5">
          {showcase.map(({ p, why }, i) => (
            <article key={p.id} id={`pick-${p.id}`} className="card grid gap-6 lg:grid-cols-2 lg:items-center lg:gap-12 lg:!p-10 scroll-mt-24">
              <Link href={productHref(p)} className={`photo aspect-[4/3] bg-mint rounded-card group ${i % 2 ? "lg:order-last" : ""}`} aria-label={`${p.brand} ${p.name}`}>
                <ProductPhoto photo={photoKeyFor(p)} sizes="(min-width: 1024px) 38vw, 92vw" label className="transition-transform duration-[var(--dur-slow)] group-hover:scale-[1.05]" />
                {p.oldPrice && <span className="badge badge-sun absolute top-4 left-4">On offer</span>}
              </Link>
              <div className="grid gap-4 content-start min-w-0">
                <p className="num text-sm soft">{categoryName(p.category)}, {p.brand}, {p.model}</p>
                <h3 className="text-2xl">{p.name}</h3>
                <p className="text-md soft max-w-measure">{why}</p>
                <RatingPlate product={p} rows={3} />
                <div className="grid gap-1">
                  <Price product={p} size="lg" />
                  <StockLine product={p} />
                </div>
                <div className="grid sm:grid-cols-2 gap-3 items-start">
                  <AddToCart product={p} size="md" />
                  <Link className="btn btn-outline btn-block" href={productHref(p)}>See full details</Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 4. Help me choose */}
      <section className="frame section" aria-labelledby="h-guide">
        <div className="section-head">
          <div className="grid gap-1">
            <h2 id="h-guide" className="text-2xl">Not sure what size you need?</h2>
            <p className="soft">A quick guide to start with. We’re happy to check your space too.</p>
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {guides.map((g) => (
            <article key={g.id} className="card grid gap-4 content-start">
              <div className="flex items-center gap-3">
                <span className="grid place-items-center size-12 rounded-pill bg-sun text-on-sun"><g.icon /></span>
                <h3 className="text-lg">{g.title}</h3>
              </div>
              <table className="data">
                <caption className="sr-only">{g.title}</caption>
                <thead>
                  <tr><th scope="col">{g.head}</th><th scope="col" className="text-right">Go for</th></tr>
                </thead>
                <tbody>
                  {g.rows.map(([a, b]) => (
                    <tr key={a}>
                      <th scope="row">{a}</th>
                      <td className="num strong text-right text-base">{b}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="text-sm soft">Rough guide. [Confirm with ABBY.]</p>
              <Link href={g.href} className="btn btn-soft justify-self-start gap-2">
                {g.cta} <ArrowIcon />
              </Link>
            </article>
          ))}
        </div>
      </section>

      {/* 5. Current deals (only products with a genuine old price) */}
      {offers.length > 0 && (
        <section className="frame section" aria-labelledby="h-deals">
          <div className="section-head">
            <div className="grid gap-1">
              <h2 id="h-deals" className="text-2xl">On offer this week</h2>
              <p className="soft">The crossed-out price is what we charged before the offer.</p>
            </div>
          </div>
          <ul className="scroll-row lg:grid lg:grid-cols-3 lg:overflow-visible lg:mx-0 lg:px-0 gap-4">
            {offers.map((p) => (
              <li key={p.id} className="w-[82%] sm:w-[46%] lg:w-auto">
                <ProductCard product={p}><CompareToggle product={p} /></ProductCard>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* 6. After you buy */}
      <section className="frame section" aria-labelledby="h-promise">
        <div className="grid gap-3 mb-6">
          <h2 id="h-promise" className="text-2xl max-w-[22ch]">Buying is the easy part. We look after the rest.</h2>
        </div>
        <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
          <div className="card grid gap-6">
            {promises.map((t) => (
              <div key={t.title} className="grid grid-cols-[auto_1fr] gap-4 items-start">
                <span className="grid place-items-center size-12 shrink-0 rounded-pill bg-mint text-brand"><t.icon /></span>
                <div className="grid gap-1">
                  <h3 className="text-lg">{t.title}</h3>
                  <p className="soft">{t.text}</p>
                </div>
              </div>
            ))}
            <div className="flex flex-wrap gap-3">
              <Link className="btn btn-soft" href="/support#returns">Read the returns policy</Link>
              <Link className="btn btn-soft" href="/support#warranty">How warranty claims work</Link>
            </div>
          </div>
          <div className="card self-start grid gap-4">
            <h3 className="text-lg">Delivery from the shop</h3>
            <table className="data">
              <caption className="sr-only">Delivery times and starting fees by area</caption>
              <thead>
                <tr>
                  <th scope="col">Area</th>
                  <th scope="col">Arrives in</th>
                  <th scope="col" className="text-right">From</th>
                </tr>
              </thead>
              <tbody>
                {fees.map((z) => (
                  <tr key={z.id}>
                    <th scope="row">{z.name}</th>
                    <td className="num">{z.days[0]}–{z.days[1]} days</td>
                    <td className="num strong text-right">{formatPrice(z.from)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="text-sm soft">Working days. The exact fee for your order shows in the cart. [Confirm rates.]</p>
            <Link className="btn btn-soft justify-self-start" href="/support#delivery">See all delivery details</Link>
          </div>
        </div>
      </section>

      {/* 7. Ask a person */}
      <HelpStrip />

      {/* 8. See it in person */}
      <section id="visit" className="frame section scroll-mt-24" aria-labelledby="h-visit">
        <div className="grid gap-5 lg:grid-cols-2 lg:items-start">
          <div className="grid gap-5 content-start">
            <h2 id="h-visit" className="text-2xl max-w-[14ch]">See it working before you buy</h2>
            <p className="text-md soft max-w-measure">
              Hear how quiet the fridge is, feel the laptop keyboard, try the phone camera. Book a time and we’ll have it switched on and ready for you. [Confirm.]
            </p>
            <div className="card-soft grid gap-4 grid-cols-[auto_1fr] items-start">
              <span className="grid place-items-center size-12 rounded-pill bg-sun text-on-sun"><StoreIcon /></span>
              <div className="grid gap-1">
                <h3 className="text-lg">The shop</h3>
                <p>{store.address}</p>
                <p className="soft">{store.hours}</p>
              </div>
            </div>
          </div>
          <VisitForm />
        </div>
      </section>
    </main>
  );
}
