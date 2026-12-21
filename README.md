# ABBY: household electronics store

An online store for home appliances and gadgets in Nigeria (₦, Paystack), plus three standalone concept stores. Next.js (App Router), TypeScript and Tailwind CSS v4. All products, brands and prices are **mock data** (`data/products.ts`).

## Live

Each version has its own address on GitHub Pages:

| Version | Address | Source |
| - | - | - |
| Style 1: Warm | https://n-lia.github.io/abby/ | Next.js build (default) |
| Style 2: Market | https://n-lia.github.io/abby/market/ | Next.js build, `NEXT_PUBLIC_STYLE=market` |
| Style 3: Studio | https://n-lia.github.io/abby/studio/ | Next.js build, `NEXT_PUBLIC_STYLE=studio` |
| Ask ABBY | https://n-lia.github.io/abby/ask-abby/ | `concepts/ask-abby/` (plain HTML) |
| Minna | https://n-lia.github.io/abby/minna/ | `concepts/minna/` (plain HTML) |
| Axiom | https://n-lia.github.io/abby/axiom/ | `concepts/axiom/` (plain HTML) |

- **The three styles** share one catalogue, cart and checkout. The cart carries over between them because they sit on the same domain.
  - **Warm:** soft green cards and a search-first home page.
  - **Market:** a marketplace layout with a dense header, department rail and buy box.
  - **Studio:** a white gallery look with cut-out products and bento category tiles.
- **The concept stores** are self-contained demos with their own catalogue and cart.
  - **Ask ABBY:** a milk-white store with a shopping helper.
  - **Minna:** dark green with a yellow welcome.
  - **Axiom:** a dark gallery with one red accent.
  - Their checkouts charge nothing and never ask for card details. The AI helper answers live only inside Claude. Elsewhere it uses its built-in scripted answers.
- **Switching:** the footer of each style links to every other version.

## Run it

```bash
npm install
cp .env.example .env.local              # add Paystack TEST keys
npm run dev                             # style 1 at http://localhost:3000
NEXT_PUBLIC_STYLE=market npm run dev    # or studio
node scripts/contrast.mjs               # WCAG check of every colour pair, all styles
```

To view a concept store locally, open `concepts/<name>/index.html` in a browser.

| Variable | Use |
| - | - |
| `NEXT_PUBLIC_STYLE` | Unset (warm), `market` or `studio` |
| `NEXT_PUBLIC_SITE_URL` | Absolute URLs for the sitemap, Open Graph and WhatsApp links |
| `NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY` | `pk_test_…`, opens the Paystack window |
| `PAYSTACK_SECRET_KEY` | `sk_test_…`, server only, used by `/api/paystack/verify` |
| `PAYSTACK_ALLOW_LIVE` | Leave unset. Live keys are refused until this is `1` |

Keys come only from environment variables. Without a public key, checkout offers pay on delivery and collection only.

## Deploy

- **Full store:** any Node host (`npm run build && npm start`), with the variables above. This includes Paystack verification.
- **GitHub Pages:** `.github/workflows/pages.yml` runs on every push to `main`. It makes three static exports (`STATIC_EXPORT=1`, one per style) and copies the `concepts/` folders next to them. A static export has no server, so Paystack payments show as "unverified" and must be checked in the Paystack dashboard.

## Design rules

- Every colour, size, radius and shadow lives in `styles/tokens.css`. Each style overrides tokens under `[data-style="…"]`, and components use only tokens.
- WCAG AA contrast and mobile first.
- **Fonts:**
  - Bricolage Grotesque for headings and numbers, and Nunito for body text.
  - Studio uses Golos Text, falling back to Bricolage for the ₦ sign.
- No gradients, glass or emoji icons. Borders only on forms and tables. Buttons are verbs.
- Never invent reviews, ratings, customer counts or prices.
- **Images:**
  - Real, licensed photos only, never generated. The store's samples come from Wikimedia Commons and are credited on `/credits`.
  - Icons are from Tabler (MIT).
  - Studio uses background-removed copies (`assets/cutouts/`).
- Screenshots are in `design/previews/`.

## Still to fill

Orders, addresses and wishlists live in the browser's localStorage, so they stay on one device. Connect a backend by replacing the stores in `lib/shop.ts` and `data/products.ts`.

Placeholders are marked `[ … ]` in the code:

- real products, prices and photos;
- store contact details (`lib/store.ts`);
- delivery fees by area;
- returns and warranty terms;
- the About story;
- claims such as setup on delivery, marked `[confirm]`.
