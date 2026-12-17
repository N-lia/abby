# ABBY: household electronics store (concept stage)

Next.js (App Router) + TypeScript + Tailwind CSS v4. This stage contains **three homepage + product-page directions** for the client to choose from. The full store (listing, compare, cart, checkout with Paystack, account, support) gets built on the chosen direction.

| Route | What it is |
| - | - |
| `/` | Index of the three concepts, with a one-paragraph rationale for each |
| `/concept-a` | A. Rating Plate: closest to the Taste reference |
| `/concept-b` | B. Catalogue: built for price comparison |
| `/concept-c` | C. Showroom Floor: physical-shop trust |
| `/concept-x/p/[slug]` | Product page for each of the 30 mock products |

## Run it

```bash
npm install
npm run dev            # http://localhost:3000
npm run build && npm start
node scripts/contrast.mjs   # WCAG contrast report for every token pair (fails if any pair fails)
```

Static export (for a preview host such as GitHub Pages):

```bash
STATIC_EXPORT=1 BASE_PATH=/abby npm run build   # outputs ./out
```

Environment variables (`.env.local`):

| Name | Used for |
| - | - |
| `NEXT_PUBLIC_SITE_URL` | Absolute links in WhatsApp messages, Open Graph and JSON-LD |
| `NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY` / `PAYSTACK_SECRET_KEY` | Checkout, full build only. Use TEST keys; never commit them |

## Deploy

Any Node host works (Vercel, Render, a VPS running `npm start`). For a static preview, use the export above. Set `NEXT_PUBLIC_SITE_URL` to the real domain.

## Design system

- `design/system.json`: the Taste Engine extraction of **terms.world/products** (extraction `68636a8b-d7ed-43ea-9b8b-78bcce9e5843`), chosen from a Taste search for a clean, industrial showroom style.
- `styles/tokens.css`: every colour, size, radius, shadow and duration. The header comment maps each value back to the extraction. `.concept-a/b/c` override the colour, font and radius roles.
- `app/globals.css`: Tailwind theme entries that only alias the tokens, plus the shared components (buttons, fields, rating plate, photo frame). Components contain no raw values.

What came from the reference: black on white, a single grotesque typeface style, tabular figures, 2px black rules used only on tables and forms, square corners with pill-shaped buttons, an 8px product grid with flat photo backgrounds, uppercase product codes, a fixed header, and a huge logotype in the footer.
What was added for the brief: one accent colour per concept (used only for the main action and focus states), an AA-passing muted text colour, and stock/error colours.

## Taste verify

Live preview: https://n-lia.github.io/abby/ (GitHub Pages, deployed by `.github/workflows/pages.yml` on every push to `main`).
Reference: https://terms.world/products. Mode: `fast` (10 credits; reports findings by priority, P1 most serious, with no numeric score). Raw reports are in `design/verify/`.

| Round | Concept | Verdict | P1 | P2 | P3 |
| - | - | - | - | - | - |
| 1 | A. Rating Plate | off_brand | 3 | 2 | 0 |
| 1 | B. Catalogue | off_brand | 2 | 3 | 1 |
| 1 | C. Showroom Floor | off_brand | 2 | 4 | 0 |
| 2 | A. Rating Plate (grey text → black) | off_brand | 2 | 2 | 0 |

Round 1 → 2 fixed the only finding that didn't conflict with the brief: concept A's grey secondary text (#4D4D4D) is now black, as on the reference.
The result has plateaued. Every remaining finding is a deliberate choice:

- **Fonts are not NHG (Neue Haas Grotesk), P1.** NHG is a commercial typeface, and matching it exactly would make ABBY a copy of another brand. If the client wants to get closer, licensing Neue Haas Grotesk Display/Text is the route.
- **Accent colour (#FFD400 / #1747D6 / #0A7A3B), P2.** The brief requires one accent for the main action and focus. The reference has none.
- **Light-grey photo ground (#EBEBEB), P2.** It matches the grey backgrounds in the reference's product photography. Real product photos will replace it.
- **Navy/graphite instead of pure black (B, C), P2.** This is what makes those concepts different from A.
- **Body line-height 23px vs 19.8px (B), P3.** Kept looser for reading long spec tables on phones.

Credits: 1 search + 1 extraction (20) + 4 fast verifies (40) = 61 of the trial's 100.

## Placeholders to fill

See the list in the hand-off message, and search the code for `[` + `]` strings and `Brand A/B/C`. The whole catalogue in `data/products.ts` is mock data (`mock: true`).
