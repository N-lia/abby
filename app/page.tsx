import Link from "next/link";

const concepts = [
  {
    href: "/concept-a",
    name: "A. Rating Plate",
    fonts: "Archivo (expanded, uppercase) / Atkinson Hyperlegible Next / IBM Plex Mono",
    colour: "Pure black on white, signal yellow #FFD400 for the main action only",
    text: "The closest to the Taste reference (terms.world). Black type on white, square corners, a tight 8px product grid with flat photo grounds, and a huge ABBY logotype at the foot of every page. The rating plate is a black-ruled table of model code, capacity, wattage, warranty and size, under every product. It feels like a well-kept stockroom catalogue: serious, exact and hard to mistake for a template. Risk: on a busy page the stark style can feel cold, so the copy has to be warm.",
  },
  {
    href: "/concept-b",
    name: "B. Catalogue",
    fonts: "Schibsted Grotesk / Source Sans 3 / JetBrains Mono",
    colour: "Navy ink #0F1A24 on white and cool grey, cobalt #1747D6 for the main action",
    text: "Built for the price-checker. Search sits in the header on every page, this week's offers appear as a table beside the main search, and product cards carry a 3-figure plate strip and a Compare tick-box. It keeps the reference's restraint (one accent, no decoration) but trades the brutal black for softer navy and 6px corners so long comparison sessions are easier on the eye. The most practical of the three; less memorable as a brand.",
  },
  {
    href: "/concept-c",
    name: "C. Showroom Floor",
    fonts: "Barlow Semi Condensed / Public Sans / Red Hat Mono",
    colour: "Graphite #23272A plates on light grey, signal green #0A7A3B for the main action",
    text: "Leans on ABBY being a real shop. A graphite header and search wall, products on white floor tiles, and the rating plate rendered as a dark riveted metal label, like the one on the back of a fridge. Signage-style condensed headings and warmer, rounder shapes make it the friendliest of the three and the strongest signal of a physical, trustworthy store. Further from the reference's look; needs real store photos to deliver on its promise.",
  },
];

export default function Index() {
  return (
    <main className="frame py-12 max-w-4xl">
      <h1 className="text-2xl leading-tight">ABBY: three homepage and product-page directions</h1>
      <p className="mt-4 text-ink-muted max-w-measure">
        All three take their base tokens from the Taste extraction of terms.world (design/system.json) and follow the house rules.
        Each opens on its homepage; click any product to see its product page.
      </p>
      <ol className="mt-10 grid gap-10">
        {concepts.map((c) => (
          <li key={c.href} className="grid gap-2">
            <h2 className="text-xl">
              <Link className="link" href={c.href}>{c.name}</Link>
            </h2>
            <p className="text-sm num text-ink-muted">{c.fonts}</p>
            <p className="text-sm text-ink-muted">{c.colour}</p>
            <p className="max-w-measure">{c.text}</p>
          </li>
        ))}
      </ol>
    </main>
  );
}
