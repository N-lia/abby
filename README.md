# ABBY: household electronics store

An online store for home appliances and gadgets (phones, laptops, tablets, audio, smartwatches, power banks) in Nigeria (₦, Paystack), in a **warm and helpful** style: soft rounded cards on a faintly green page, a calm deep green for trust, one sunny yellow for the main action, real photos, Tabler icons, and helper text that talks like a person (“Not sure? Ask us”).

Next.js (App Router) + TypeScript + Tailwind CSS v4. All products, brands and prices are **mock data** (`data/products.ts`, `mock: true`).

Live preview: https://n-lia.github.io/abby/ (a static export on GitHub Pages; card payments are off there, see below).

## Pages

| Route | Job |
| - | - |
| `/` | Search first, categories, real offers only, delivery and warranty promise, store contact |
| `/c/[category]` | Listing: price, brand, size, energy and stock filters (kept in the URL), sorting, grid/list, result count, empty state |
| `/p/[slug]` | Product: gallery, price and was-price, stock, rating plate, delivery estimate by area, add to cart, WhatsApp, wishlist, compare, specs, “Will it fit?”, warranty, related items, JSON-LD, share image |
| `/compare` | 2–4 products side by side, differences marked, “show only differences” |
| `/search?q=` | Typo-tolerant search, recent searches, suggestions, no-results help |
| `/cart` | Quantities, delivery by area, totals, save for later, empty state |
| `/checkout` | Guest checkout, delivery or collection, Paystack or pay on delivery, summary always visible, errors next to fields |
| `/order?id=` | Confirmation: order number, status timeline, what happens next, contact |
| `/track` | Look up an order by number and phone |
| `/account` | Orders (reorder), addresses, warranty registrations, wishlist |
| `/support` | Delivery, returns, warranty claims, questions, contact, privacy |
| `/about` | Placeholder for ABBY’s real story and shop photo |
| 404, `/offline`, error | Designed state pages; a service worker serves `/offline` when the network drops |

## Run it

```bash
npm install
cp .env.example .env.local   # then add your Paystack TEST keys
npm run dev                  # http://localhost:3000, style 1
NEXT_PUBLIC_STYLE=market npm run dev   # style 2
npm run build && npm start   # production, includes the Paystack verify API
node scripts/contrast.mjs    # WCAG report for every colour pair (exits 1 on any failure)
```

### Environment variables (`.env.local`)

| Name | Where it’s used |
| - | - |
| `NEXT_PUBLIC_STYLE` | Design style to build: unset for style 1 (warm), `market` for style 2 |
| `NEXT_PUBLIC_SITE_URL` | Absolute URLs: sitemap, Open Graph, JSON-LD, WhatsApp links |
| `NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY` | `pk_test_…`: opens the Paystack payment window in the browser |
| `PAYSTACK_SECRET_KEY` | `sk_test_…`: **server only**, used by `/api/paystack/verify` to confirm payments |
| `PAYSTACK_ALLOW_LIVE` | Leave unset. The verify route refuses `sk_live_` keys until this is `1` |

Without a public key, checkout offers only pay on delivery (Lagos) and collection, and says why.

## Deploy

- **Full store (recommended):** any Node host (Vercel, Render, Railway, a VPS with `npm run build && npm start`). Set the variables above in the host’s dashboard. This includes the Paystack verify route.
- **Static preview:** `STATIC_EXPORT=1 BASE_PATH=/abby npm run build` writes `./out`. `.github/workflows/pages.yml` does this on every push to `main`, twice: style 1 at `/abby/`, style 2 at `/abby/market/`. Server-only files (`*.server.ts`) are left out, so Paystack payments are marked “unverified” and must be checked in the Paystack dashboard.

## What still needs a backend

Orders, addresses, wishlist and warranty registrations are saved in the browser’s localStorage (wrapped in try/catch), so they live on one device only. The order status stays at “Order placed”. Connect a database or order system and replace `lib/shop.ts` stores and `data/products.ts` with API calls that return the same types.

## Design styles

ABBY is planned in three design styles over the same catalogue, cart and checkout. Each style is its own build, chosen with `NEXT_PUBLIC_STYLE` (`lib/style.ts`). The footer links between them, and the cart is shared because all builds sit on the same domain.

1. **Warm** (default, `/abby/`): statement hero, showcase rows, visit form. Described under Design system below.
2. **Market** (`/abby/market/`): the layout shoppers know from big marketplaces such as Amazon, Jumia and AliExpress, in ABBY’s colours and house rules. Built from the VESTA reference page (photo department tiles, buttons on every tile), with VESTA’s copied marketplace colours replaced by ABBY’s green and sun yellow.
   - **Header:** green bar with logo, “Deliver to” area picker (drives every delivery estimate), search with a department picker, account, track order, and cart with a count. A second row has “All categories” (side drawer) and quick links, starting with Today’s deals, plus “Call to order”.
   - **Phones:** an app-style tab bar (Home, Categories, Deals, Account, Cart).
   - **Home:** department list, hero and order-help cards in one row. Then a trust strip, a Today’s deals rail with % off, four themed groups of four products, a photo grid of departments with “Shop now” buttons, one rail per product group, Recently viewed, and an order-by-phone banner.
   - **Product cards:** % off badge, two-line name, price and old price, stock, and Add to cart on the card.
   - **Product page:** gallery, details (“About this item”, Quick facts) and a buy box with delivery to your area, Add to cart, Buy now (straight to checkout), and who sells it. Then “Buy it with”, which ticks related items and adds them together, followed by specifications, fit and warranty, a related rail and Recently viewed.
   - **Footer:** Back to top bar, columns, order by phone.
   - **Tokens:** same colours and fonts as style 1, with tighter radii under `[data-style="market"]` in `styles/tokens.css`.
   - **What it leaves out on purpose:** no countdown timers, “bestseller” tags, star ratings or “frequently bought together” claims, because there is no real data for them.
3. **Studio** (`/abby/studio/`, `NEXT_PUBLIC_STYLE=studio`): a calm, gallery-like layout in the manner of premium single-brand resellers. White page, big light-grey rounded panels and products shown as cut-outs.
   - **Header:** white, logo, centred links (Catalogue opens a category panel; Deals, Delivery, Help), and round search and cart buttons. Search opens in a panel under the header. Escape closes it.
   - **Home:** a big grey hero with a very large headline and floating product cut-outs; a “Find yours” bento of category tiles (the first one in ABBY green), each with a round arrow button; rows of grey product tiles; and a “Good appliances. A calm purchase.” panel with three promises and a “Help me choose” WhatsApp button.
   - **Product cards:** grey tile with the name and a round “+” (adds to cart) on top, the cut-out in the middle and the price centred underneath. Two columns on phones.
   - **Colour:** ABBY green as the single accent, where the reference used blue. Change `--brand` under `[data-style="studio"]` to swap it.
   - **Type:** Golos Text, a plain neo-grotesk with tabular figures. It has no ₦ glyph, so the font stack falls back to Bricolage Grotesque for that one sign.
   - **Cut-outs:** `assets/cutouts/*.webp` are background-removed copies of the Commons photos (made with rembg). Categories whose photo did not cut cleanly (fridges, freezers, fans, TVs) fall back to the normal photo.
   - **Placeholders:** the team photo and the delivery and setup promises are marked `[confirm]` until ABBY supplies them.

New in all styles: `/deals` lists everything on offer.

## Design system

Direction: a friendly neighbourhood appliance shop. The page greets you (“Hi! What do you need today?”), puts search and category chips first, helps you choose a size, and offers a person on WhatsApp at every step where people hesitate.

- `styles/tokens.css`: every colour, size, radius, shadow and duration. Components use only these, through the Tailwind aliases in `app/globals.css`.
- **Signature elements:**
  - The **Quick facts** card: a rounded rating-plate panel with a green header band (model on the right), set in tabular figures. It appears on product cards, the product page, order summaries and share images.
  - The **green WhatsApp help strip**: “Not sure which one? Ask us.”, with a yellow “Chat on WhatsApp” button and a call button.
- **Shape and motion:**
  - 24px cards, 16px photo frames, and pill-shaped buttons, chips and search.
  - Surfaces are separated by background colour and soft green-tinted shadows. Borders appear only on form fields and table rows.
  - Hover lifts cards by 3px (220ms, transform only). Reduced-motion turns all motion off.
- **Layouts:**
  - Main column plus a 24rem side column (`.cols`) for the product, cart, checkout and order pages.
  - A filter sidebar on listings.
  - Rows that scroll sideways on phones (category chips, deals).
- **Photos:** one sample photo per category from Wikimedia Commons (`assets/photos/`, registered with author and licence in `data/photos.ts`, shown by `components/ProductPhoto.tsx`). Every slot is labelled “[sample photo]” because it shows the kind of item, not the exact model. `/credits` lists each photo's author, licence and source, as CC BY-SA requires. To use the client's own photos, replace the files or point `photoKeyFor` at per-product images.
- **Icons:** [Tabler Icons](https://tabler.io/icons) (`@tabler/icons-react`, MIT), wrapped in `components/icons.tsx`.
- **Image rule for this project:** never draw or generate art. Use real photos found online under a licence that allows commercial use (CC0, public domain, CC BY, CC BY-SA, or the Unsplash licence), credit them on `/credits`, and take icons from a well-known free icon set (Tabler).

- **Home page structure** (layout ideas taken from a premium appliance store the client shared, with buttons in place of its underlined text links):
  - A statement hero with search, two buttons and a strip of facts worked out from the catalogue.
  - Large alternating showcase rows for four picks, each with Add to cart and See full details buttons.
  - An "after you buy" section.
  - A "See it working before you buy" visit form that opens WhatsApp with the booking written out.
  - Adding to the cart shows one confirmation pop-up with "View cart" and "Keep shopping" buttons (`components/Toaster.tsx`).

This round was designed by hand. There was no Taste search, extract or verify, as asked. `design/system.json` and `design/verify/` are kept from the earlier neo-Swiss rounds.

### Type

- **Bricolage Grotesque** for headings, prices and every number:
  - Friendly, slightly quirky shapes that feel local rather than corporate.
  - A width axis (headings use `wdth 92`).
  - Real tabular figures, so prices and specs line up.
  - It has the ₦ glyph.
- **Nunito** for body text: rounded terminals read warm, and its open shapes stay clear at 16–17px on low-end phone screens. It has ₦ but no tabular figures, so numbers (`.num`) switch to Bricolage.
- Both load the `latin` and `latin-ext` subsets, because ₦ (U+20A6) lives in `latin-ext`.
- Neither font is on the brief’s banned list.

### Colour (WCAG 2.2, from `node scripts/contrast.mjs`, 28 pairs, all pass)

| Pair | Ratio | Needs |
| - | - | - |
| Ink `#12261C` on paper `#FFFFFF` / canvas `#F4F7F4` / mint `#E2F0E7` | 15.91 / 14.74 / 13.53:1 | 4.5 |
| Helper text `#3E5348` on paper / canvas / mint | 8.28 / 7.67 / 7.04:1 | 4.5 |
| Brand green `#0E5A3A` (links, outline buttons, focus ring) on paper / canvas / mint | 8.26 / 7.65 / 7.02:1 | 4.5 |
| White on brand green (footer, help strip, secondary buttons) | 8.26:1 | 4.5 |
| Soft text `#CDE5D7` on brand green | 6.21:1 | 4.5 |
| Ink on sun yellow `#FFC629` (Add to cart, Pay) | 10.12:1 | 4.5 |
| Ink on deal badge `#FFF1C2` | 14.1:1 | 4.5 |
| Yellow focus ring on green | 5.26:1 | 3 |
| Field border `#6B7F74` on paper / canvas | 4.27 / 3.96:1 | 3 |
| Success `#17703F` / danger `#B3261E` / low-stock `#7A4A00` on paper | 6.13 / 6.54 / 7.48:1 | 4.5 |
| Danger on error panel `#FDECEA` | 5.72:1 | 4.5 |

Screenshots: `design/previews/warm-*.png` (`-d` is 1440px desktop, `-m` is 390px phone).

## Earlier rounds (neo-Swiss, Taste verify)

The previous neo-Swiss version was checked against https://terms.world/products with Taste verify. The best result was “off_brand” with 1 P1, 3 P2 and 0 P3 findings; raw reports are in `design/verify/`. The trial account has 8 credits left, which is less than one fast check (10). The warm redesign was not verified with Taste.

## Placeholders to fill

Search the code for `[` … `]`. In short:

- **Catalogue:** real products, brands, prices, stock, specs and photos (`data/products.ts`; photos now are Commons samples in `assets/photos/`).
  - 48 mock products in 14 categories, in two groups:
    - **Home appliances:** fridges, freezers, TVs, washing machines, ACs, fans, kitchen, and generators and inverters.
    - **Phones & gadgets:** phones, laptops, tablets, headphones and speakers, smartwatches, and power banks and chargers.
  - Gadget warranty terms (including the 6-month battery cover) are placeholders.
- **Store facts:** legal name, phone, WhatsApp number, email, address and hours (`lib/store.ts`).
- **Delivery:** fees and day ranges per area, and the one-delivery-per-order fee rule.
- **Policies:** returns windows, warranty terms per brand, AC installation, trade-in, privacy policy, “VAT included”, and pay on delivery in Lagos.
- **Content:** the About story and shop photo; claims such as “carried inside and switched on” and “every fridge on show”.
- **Sizing guides on the home page:** fridge litres by household size, AC horsepower by room size and power bank capacity are general rules of thumb, marked “[Confirm with ABBY.]”.
