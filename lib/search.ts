import { categories, products, type Product } from "@/data/products";

/** Typo-tolerant product search: substring match first, then trigram overlap. */
export const norm = (s: string) =>
  s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9. ]/g, " ").replace(/\s+/g, " ").trim();

function grams(s: string) {
  const t = ` ${s} `;
  const g = new Set<string>();
  for (let i = 0; i < t.length - 2; i++) g.add(t.slice(i, i + 3));
  return g;
}

const ALIASES: Record<string, string> = {
  fridge: "fridges",
  refrigerator: "fridges",
  freezer: "freezers",
  tv: "tvs",
  television: "tvs",
  ac: "air conditioners",
  aircon: "air conditioners",
  gen: "generator",
  washer: "washing machine",
  stabilizer: "stabiliser",
  microwave: "microwaves",
  phone: "smartphone",
  phones: "smartphone",
  mobile: "smartphone",
  handset: "smartphone",
  laptop: "laptops",
  notebook: "laptops",
  computer: "laptops",
  pc: "laptops",
  tablet: "tablets",
  tab: "tablets",
  ipad: "tablets",
  earbuds: "earbuds",
  earpiece: "earbuds",
  airpods: "earbuds",
  headphone: "headphones",
  headset: "headphones",
  speaker: "speaker",
  watch: "smartwatch",
  powerbank: "power bank",
  charger: "charger",
};

const index = products.map((p) => ({
  p,
  hay: norm(`${p.name} ${p.brand} ${p.model} ${categories.find((c) => c.id === p.category)?.name ?? ""}`),
}));

function editDistance(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 2) return 3;
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cur = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
  }
  return row[b.length];
}
const tolerance = (w: string) => (w.length >= 8 ? 2 : w.length >= 4 ? 1 : 0);

/** Map a typed word to a known alias even when misspelt ("refrigirator" -> fridges). */
function canonical(w: string) {
  if (ALIASES[w]) return ALIASES[w];
  for (const k of Object.keys(ALIASES)) if (k.length >= 4 && editDistance(w, k) <= tolerance(k)) return ALIASES[k];
  return w;
}

export function searchProducts(q: string, limit = 50): Product[] {
  const n = norm(q);
  if (n.length < 2) return [];
  const words = n.split(" ").map(canonical);
  const query = words.join(" ");
  return index
    .map(({ p, hay }) => {
      if (hay.includes(query)) return { p, s: 3 };
      const hayWords = hay.split(" ");
      let total = 0;
      for (const w of words) {
        if (hay.includes(w)) { total += 2; continue; }
        // typo tolerance: close to any single word, or enough shared trigrams
        if (tolerance(w) && hayWords.some((h) => editDistance(w, h) <= tolerance(w))) { total += 1.5; continue; }
        const a = grams(w);
        const b = grams(hay);
        let hit = 0;
        a.forEach((x) => b.has(x) && hit++);
        const s = hit / a.size;
        if (s < 0.45) return { p, s: 0 };
        total += s;
      }
      return { p, s: total / words.length };
    })
    .filter((r) => r.s > 0)
    .sort((x, y) => y.s - x.s)
    .slice(0, limit)
    .map((r) => r.p);
}

export const popularSearches = ["Double-door fridge", "Phone", "1.5HP inverter AC", "Laptop", "Power bank", "55 inch TV", "Chest freezer", "Stabiliser", "Earbuds", "Generator"];
