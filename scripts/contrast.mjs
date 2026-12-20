// WCAG 2.2 contrast report for every text/background and UI pair the site uses.
// Reads styles/tokens.css so the report can't drift from the real values.
// Exit code 1 if any pair fails. `--json` prints machine-readable output.
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../styles/tokens.css", import.meta.url), "utf8");
const root = css.match(/:root\s*\{([\s\S]*?)\n\}/)[1];
const t = {};
for (const [, k, v] of root.matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})\b/g)) t[k] = v;

const lum = (hex) => {
  const c = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

const pairs = [
  ["ink", "paper", 4.5, "Body and headings"],
  ["ink", "surface", 4.5, "Text on quiet sections"],
  ["ink", "photo-ground", 4.5, "Text on photo ground"],
  ["on-accent", "accent", 4.5, "Main button label (Add to cart, Pay)"],
  ["accent", "paper", 3, "Focus ring, active filter, red marks (UI)"],
  ["field-border", "paper", 3, "Form field border (UI)"],
  ["on-inverse", "inverse", 4.5, "Footer and inverse blocks"],
  ["success", "paper", 4.5, "In-stock text"],
  ["danger", "paper", 4.5, "Error text"],
  ["warning-ink", "paper", 4.5, "Low-stock text"],
  ["selection-ink", "selection-bg", 4.5, "::selection"],
];

const rows = pairs.map(([f, b, min, use]) => {
  const r = ratio(t[f], t[b]);
  return { use, fg: `${f} ${t[f]}`, bg: `${b} ${t[b]}`, ratio: +r.toFixed(2), min, pass: r >= min };
});

if (process.argv.includes("--json")) console.log(JSON.stringify(rows, null, 2));
else
  for (const r of rows)
    console.log(
      `${r.pass ? "PASS" : "FAIL"} ${String(r.ratio).padStart(5)}:1 (≥${r.min}) ${r.use.padEnd(42)} ${r.fg} on ${r.bg}`,
    );
process.exitCode = rows.some((r) => !r.pass) ? 1 : 0;
