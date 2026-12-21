# ABBY: household electronics stores

Three demo online stores for ABBY, a home electronics shop in Minna, Niger State. Each store is plain HTML, CSS and JavaScript with no build step, and each has its own look, catalogue, cart and shopping helper.

## Live

| Store | Address | Folder |
| - | - | - |
| Landing page | https://n-lia.github.io/abby/ | `site/index.html` |
| Ask ABBY | https://n-lia.github.io/abby/ask-abby/ | `site/ask-abby/` |
| Minna | https://n-lia.github.io/abby/minna/ | `site/minna/` |
| Axiom | https://n-lia.github.io/abby/axiom/ | `site/axiom/` |

- **Ask ABBY:** a milk-white store. Its helper suggests gifts, works out inverter loads and fills the cart.
- **Minna:** deep green with a yellow welcome, and order tracking in a demo account.
- **Axiom:** a dark gallery showroom with one red accent and add-on suggestions at checkout.

Every push to `main` publishes `site/` to GitHub Pages (`.github/workflows/pages.yml`). To view locally, open any `index.html`, or run `python3 -m http.server -d site` and go to http://localhost:8000.

## Shopping helper (Gemma)

The helper gives live answers in two ways:

- **Inside Claude:** it uses Claude directly.
- **Everywhere else:** it calls **Gemma 4 31B** (`google/gemma-4-31b-it:free`, free on OpenRouter) through a small Cloudflare Worker.

A web page can't keep an API key secret, so the key lives only in the Worker. If the Worker isn't set up or fails, the helper falls back to its own scripted answers.

To switch it on:

```bash
cd workers/ask-abby
npx wrangler deploy                              # prints the Worker URL
npx wrangler secret put OPENROUTER_API_KEY       # paste a key from openrouter.ai/settings/keys
```

Then put the Worker URL in `ENDPOINT` at the top of `site/shared/ai.js` and push.

The Worker:

- answers only the sites listed in `ALLOWED_ORIGINS` (`wrangler.toml`);
- always uses Gemma, whatever model a request asks for;
- caps message size and reply length;
- passes OpenRouter's rate limits through, and the helper then switches to scripted answers.

## Rules

- **Demo only:** checkouts charge nothing and never ask for card details.
- **No invented content:** no invented reviews, ratings, customer counts or prices. Store reviews start empty and stay in the visitor's browser.
- **Samples:** products, prices, stock and contact details are samples. Product photos come from ABBY's own concept file.
- **Never commit keys:** keys go in Worker secrets only.
