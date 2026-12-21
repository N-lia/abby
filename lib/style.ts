/**
 * ABBY ships in three design styles. Each style is a full build of the same
 * store (same data, cart and checkout), picked at build time:
 *
 *   1. "warm"   – warm and helpful (default)
 *   2. "market" – marketplace layout: dense header, department rail, deal and
 *                 product rails, three-column product page with a buy box
 *   3. "studio" – quiet product studio: big headlines, cut-out products on
 *                 pale panels, bento category tiles, one accent colour
 *
 *   NEXT_PUBLIC_STYLE=market npm run dev
 */
export type StyleId = "warm" | "market" | "studio";

const asked = process.env.NEXT_PUBLIC_STYLE;
export const STYLE: StyleId = asked === "market" || asked === "studio" ? asked : "warm";
export const isMarket = STYLE === "market";
export const isStudio = STYLE === "studio";

export const styles: { id: StyleId; name: string; path: string }[] = [
  { id: "warm", name: "Style 1: Warm", path: "/" },
  { id: "market", name: "Style 2: Market", path: "/market/" },
  { id: "studio", name: "Style 3: Studio", path: "/studio/" },
];

/**
 * Root of the deployed site, without this style's own path. On GitHub Pages
 * style 1 lives at /abby/ and style 2 at /abby/market/.
 */
export function styleHref(id: StyleId) {
  const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  const root = base.replace(/\/(market|studio)$/, "");
  return `${root}${styles.find((s) => s.id === id)!.path}`;
}
