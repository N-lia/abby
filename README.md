# ABBY: household electronics store

An online store for household electronics in Nigeria (₦, Paystack), in a **neo-Swiss** style: one grotesque typeface, a strict 12-column grid, flush-left asymmetric layouts, black on white, and Swiss red used only for the main action.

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
npm run dev                  # http://localhost:3000
npm run build && npm start   # production, includes the Paystack verify API
node scripts/contrast.mjs    # WCAG report for every colour pair (exits 1 on any failure)
```

### Environment variables (`.env.local`)

| Name | Where it’s used |
| - | - |
| `NEXT_PUBLIC_SITE_URL` | Absolute URLs: sitemap, Open Graph, JSON-LD, WhatsApp links |
| `NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY` | `pk_test_…`: opens the Paystack payment window in the browser |
| `PAYSTACK_SECRET_KEY` | `sk_test_…`: **server only**, used by `/api/paystack/verify` to confirm payments |
| `PAYSTACK_ALLOW_LIVE` | Leave unset. The verify route refuses `sk_live_` keys until this is `1` |

Without a public key, checkout offers only pay on delivery (Lagos) and collection, and says why.

## Deploy

- **Full store (recommended):** any Node host (Vercel, Render, Railway, a VPS with `npm run build && npm start`). Set the variables above in the host’s dashboard. This includes the Paystack verify route.
- **Static preview:** `STATIC_EXPORT=1 BASE_PATH=/abby npm run build` writes `./out`. `.github/workflows/pages.yml` does this on every push to `main`. Server-only files (`*.server.ts`) are left out, so Paystack payments are marked “unverified” and must be checked in the Paystack dashboard.

## What still needs a backend

Orders, addresses, wishlist and warranty registrations are saved in the browser’s localStorage (wrapped in try/catch), so they live on one device only. The order status stays at “Order placed”. Connect a database or order system and replace `lib/shop.ts` stores and `data/products.ts` with API calls that return the same types.

## Design system

- `design/system.json`: Taste Engine extraction of terms.world/products. A later Taste search for “neo-Swiss e-commerce” returned terms.world as the strongest Swiss match, so it stayed the reference.
- `styles/tokens.css`: every colour, size, radius, line, shadow and duration, each mapped back to the extraction in the header comment. Components use only these, via the Tailwind aliases in `app/globals.css`.
- Signature element: the **rating plate**, a black-ruled table of model, capacity, wattage, warranty and size, styled like the metal label on the back of an appliance. It appears on every product card, product page, order summary and share image.

### Type

**Archivo**, one family throughout, which is the neo-Swiss way:
- Display: semi-condensed (`wdth 88`), weight 650, tight negative tracking. It reads like stamped label type.
- Body: normal width. Open shapes keep it legible on low-end phone screens.
- Numbers: Archivo’s own tabular figures, so prices and specs line up in columns. It is also the only candidate checked that has the ₦ glyph (in the `latin-ext` subset, which is loaded).

### Colour (WCAG 2.2, from `node scripts/contrast.mjs`)

| Pair | Ratio | Needs |
| - | - | - |
| Ink `#000000` on paper `#FFFFFF` | 21:1 | 4.5 |
| Ink on surface `#F2F2F2` | 18.76:1 | 4.5 |
| Ink on photo ground `#EBEBEB` | 17.62:1 | 4.5 |
| White on Swiss red `#E60000` (main button) | 4.81:1 | 4.5 |
| Red `#E60000` focus ring / active filter on paper | 4.81:1 | 3 |
| Field border `#000000` on paper | 21:1 | 3 |
| White on black (footer) | 21:1 | 4.5 |
| Success `#0A6B2F` / danger `#B3261E` / low-stock `#7A4A00` on paper | 6.65 / 6.54 / 7.48:1 | 4.5 |

There is no grey text anywhere. Hierarchy comes from size and weight.

## Taste verify

Reference: https://terms.world/products, fast mode, 10 credits per check. Raw reports are in `design/verify/`.

Concept stage:

| Round | Page | Verdict | P1 | P2 | P3 |
| - | - | - | - | - | - |
| 1 | Concept A | off_brand | 3 | 2 | 0 |
| 1 | Concept B | off_brand | 2 | 3 | 1 |
| 1 | Concept C | off_brand | 2 | 4 | 0 |
| 2 | Concept A, grey text → black | off_brand | 2 | 2 | 0 |

Neo-Swiss store (live GitHub Pages URLs):

| Round | Page | Verdict | P1 | P2 | P3 |
| - | - | - | - | - | - |
| 1 | Home | off_brand | 1 | 3 | 1 |
| 1 | Product (AB-RF345) | off_brand | 1 | 3 | 1 |
| 2 | Home, body 1.2rem and small text 16px | off_brand | 1 | 3 | 0 |

Round 1 → 2: body text raised to the reference’s 1.2rem (19.2px), which cleared the line-height finding. The P2 “paragraph size 16px vs 19.2px” finding remains because most paragraphs on the page are 16px card text (stock lines, blurbs). Making those 19.2px would crowd product cards on 360px phones, so they stay at 16px.
Verify was stopped there: the trial account has 8 credits left, and a check costs 10.

The remaining findings are deliberate: the fonts aren’t NHG (Neue Haas Grotesk, a commercial typeface; copying it would make ABBY a lookalike), the brief requires one accent colour, and the grey photo ground matches the reference’s photography.

## Placeholders to fill

Search the code for `[` … `]`. In short:

- **Catalogue:** real products, brands, prices, stock, specs and photos (`data/products.ts`, `public/`).
- **Store facts:** legal name, phone, WhatsApp number, email, address and hours (`lib/store.ts`).
- **Delivery:** fees and day ranges per area, and the one-delivery-per-order fee rule.
- **Policies:** returns windows, warranty terms per brand, AC installation, trade-in, privacy policy, “VAT included”, and pay on delivery in Lagos.
- **Content:** the About story and shop photo; claims such as “carried inside and switched on” and “every fridge on show”.
