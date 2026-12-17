// Computes WCAG 2.2 contrast ratios for every text/background pair each concept uses.
// Reads styles/tokens.css so the report can't drift from the real values.
import { readFileSync } from "node:fs";
const css = readFileSync(new URL("../styles/tokens.css", import.meta.url), "utf8");
function block(sel) {
  const m = css.match(new RegExp(sel.replace(".", "\\.") + "\\s*\\{([\\s\\S]*?)\\n\\}"));
  const vars = {};
  for (const [, k, v] of m[1].matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6}|var\(--[\w-]+\))/g)) vars[k] = v;
  return vars;
}
const root = block(":root");
const lum = (hex) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const pairs = [
  ["ink", "paper", 4.5, "body text"], ["ink-muted", "paper", 4.5, "secondary text"],
  ["ink", "surface", 4.5, "text on quiet section"], ["ink-muted", "surface", 4.5, "secondary on quiet section"],
  ["ink", "photo-ground", 4.5, "caption on photo ground"], ["ink-muted", "photo-ground", 4.5, "muted on photo ground"],
  ["on-accent", "accent", 4.5, "main button label"], ["accent-ink", "paper", 4.5, "accent text/link"],
  ["field-border", "paper", 3, "input border (UI)"], ["focus", "paper", 3, "focus ring (UI)"],
  ["on-inverse", "inverse", 4.5, "plate / footer text"], ["on-inverse-muted", "inverse", 4.5, "plate labels"],
  ["success", "paper", 4.5, "in-stock text"], ["danger", "paper", 4.5, "error text"], ["warning-ink", "paper", 4.5, "low-stock text"],
  ["selection-ink", "selection-bg", 4.5, "::selection"],
];
const out = {};
for (const [name, sel] of [["A Rating Plate", ":root"], ["B Catalogue", ".concept-b"], ["C Showroom Floor", ".concept-c"]]) {
  const t = { ...root, ...(sel === ":root" ? {} : block(sel)) };
  for (const k in t) { let v = t[k]; while (v && v.startsWith("var(")) v = t[v.slice(6, -1)]; if (v) t[k] = v; else delete t[k]; }
  out[name] = pairs.map(([f, b, min, use]) => {
    const r = ratio(t[f], t[b]);
    return { use, fg: `${f} ${t[f]}`, bg: `${b} ${t[b]}`, ratio: +r.toFixed(2), min, pass: r >= min };
  });
}
if (process.argv.includes("--json")) console.log(JSON.stringify(out, null, 2));
else for (const [k, rows] of Object.entries(out)) {
  console.log(`\n${k}`);
  for (const r of rows) console.log(`${r.pass ? "PASS" : "FAIL"} ${String(r.ratio).padStart(5)}:1 (≥${r.min}) ${r.use.padEnd(26)} ${r.fg} on ${r.bg}`);
}
process.exitCode = Object.values(out).flat().some((r) => !r.pass) ? 1 : 0;
