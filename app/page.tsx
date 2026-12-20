import Link from "next/link";
import { categories, categoryGroups, deals, inCategory, products, zones } from "@/data/products";
import { ApplianceArt, CategoryIcon } from "@/components/ApplianceArt";
import { SearchBox, CompareToggle } from "@/components/client";
import { ArrowIcon, BoltIcon, BoxIcon, PeopleIcon, RoomIcon, ShieldIcon, StoreIcon, TruckIcon } from "@/components/icons";
import { HelpStrip, JsonLd, ProductCard } from "@/components/product-bits";
import { popularSearches } from "@/lib/search";
import { formatPrice, store } from "@/lib/store";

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

export default function Home() {
  const offers = deals().slice(0, 6);
  const asked = ["ab-rf345", "ab-ph128", "ab-ac15i", "ab-lt14", "ab-tv55u", "ab-pb20", "ab-sv1000", "ab-eb30"]
    .map((id) => products.find((p) => p.id === id)!)
    .filter(Boolean);
  const fees = zones.map((z) => {
    const all = products.map((p) => p.deliveryEstimateByZone[z.id]);
    return {
      ...z,
      from: Math.min(...all.map((e) => e.fee)),
      days: [Math.min(...all.map((e) => e.days[0])), Math.max(...all.map((e) => e.days[1]))],
    };
  });

  return (
    <main>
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

      {/* 1. Greeting + search */}
      <section className="frame pt-3" aria-labelledby="h-hero">
        <div className="card-soft grid grid-cols-1 gap-8 lg:grid-cols-[1.25fr_1fr] lg:items-center lg:p-12">
          <div className="grid grid-cols-1 gap-5 min-w-0">
            <h1 id="h-hero" className="display max-w-[14ch]">
              Hi! What do you need today?
            </h1>
            <p className="text-md soft max-w-measure">
              Fridges, ACs, TVs, phones, laptops and backup power. Every product shows the warranty and what delivery costs to your area, before you pay.
            </p>
            <SearchBox size="lg" />
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm soft mr-1">People often search:</span>
              {popularSearches.slice(0, 5).map((s) => (
                <Link key={s} className="chip min-h-10" href={`/search?q=${encodeURIComponent(s)}`}>
                  {s}
                </Link>
              ))}
            </div>
          </div>
          {/* Friendly illustration cluster (decorative) */}
          <div aria-hidden="true" className="hidden md:grid grid-cols-2 gap-4 max-w-md lg:max-w-none justify-self-center w-full">
            <div className="photo bg-paper rounded-card shadow-card row-span-2 aspect-auto">
              <ApplianceArt category="fridges" label={false} className="w-3/4" />
            </div>
            <div className="photo bg-paper rounded-card shadow-card aspect-[4/3]">
              <ApplianceArt category="laptops" label={false} className="w-3/4" />
            </div>
            <div className="photo bg-sun rounded-card aspect-[4/3]">
              <ApplianceArt category="phones" label={false} className="w-3/4 [&_circle:first-child]:hidden" />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Shop by category */}
      <section className="frame section" aria-labelledby="h-cats">
        <div className="section-head">
          <h2 id="h-cats" className="text-xl">What are you shopping for?</h2>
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

      {/* 3. Help me choose */}
      <section className="frame section" aria-labelledby="h-guide">
        <div className="section-head">
          <div className="grid gap-1">
            <h2 id="h-guide" className="text-xl">Not sure what size you need?</h2>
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

      {/* 4. Current deals (only products with a genuine old price) */}
      {offers.length > 0 && (
        <section className="frame section" aria-labelledby="h-deals">
          <div className="section-head">
            <div className="grid gap-1">
              <h2 id="h-deals" className="text-xl">On offer this week</h2>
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

      <section className="frame section" aria-labelledby="h-asked">
        <div className="section-head">
          <h2 id="h-asked" className="text-xl">People ask us about these most</h2>
        </div>
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {asked.map((p) => (
            <li key={p.id}><ProductCard product={p}><CompareToggle product={p} /></ProductCard></li>
          ))}
        </ul>
      </section>

      {/* 5. What every order comes with */}
      <section className="frame section" aria-labelledby="h-promise">
        <div className="section-head">
          <h2 id="h-promise" className="text-xl">What every order comes with</h2>
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <ul className="grid gap-4">
            {promises.map((t) => (
              <li key={t.title} className="card flex gap-4 items-start">
                <span className="grid place-items-center size-12 shrink-0 rounded-pill bg-mint text-brand"><t.icon /></span>
                <span className="grid gap-1">
                  <strong className="font-display text-md">{t.title}</strong>
                  <span className="soft">{t.text}</span>
                </span>
              </li>
            ))}
            <li className="text-sm px-2"><Link className="link" href="/support#returns">Read the returns policy</Link></li>
          </ul>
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
          </div>
        </div>
      </section>

      {/* 6. Ask a person */}
      <HelpStrip />

      {/* 7. Visit */}
      <section className="frame section" aria-labelledby="h-visit">
        <div className="card grid gap-5 md:grid-cols-[auto_1fr_auto] md:items-center">
          <span className="grid place-items-center size-14 rounded-pill bg-sun text-on-sun"><StoreIcon className="size-7" /></span>
          <div className="grid gap-1">
            <h2 id="h-visit" className="text-lg">Come and see it working</h2>
            <p className="soft">Every fridge and AC listed here can be seen at the shop. [Confirm.] {store.address}. {store.hours}.</p>
          </div>
          <Link className="btn btn-soft justify-self-start" href="/about">About the shop</Link>
        </div>
      </section>
    </main>
  );
}
