// WCAG 2.2 contrast report for every text/background and UI pair the site uses.
// Reads styles/tokens.css so the report can't drift from the real values.
// Exit code 1 if any pair fails. `--json` prints machine-readable output.
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../styles/tokens.css", import.meta.url), "utf8");
const root = css.match(/:root\s*\{([\s\S]*?)\n\}/)[1];
const read = (block, into = {}) => {
  for (const [, k, v] of block.matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})\b/g)) into[k] = v;
  return into;
};
const base = read(root);
// Each design style overrides some tokens; check every pair under each.
const themes = { warm: base };
for (const [, id, block] of css.matchAll(/\[data-style="(\w+)"\]\s*\{([\s\S]*?)\n\}/g))
  themes[id] = read(block, { ...themes[id] ?? base });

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
  ["ink", "paper", 4.5, "Body and headings on cards"],
  ["ink", "canvas", 4.5, "Body on the page background"],
  ["ink", "mint", 4.5, "Text on soft panels and chips"],
  ["ink", "photo-ground", 4.5, "Text on photo frame"],
  ["ink-soft", "paper", 4.5, "Helper text on cards"],
  ["ink-soft", "canvas", 4.5, "Helper text on the page"],
  ["ink-soft", "mint", 4.5, "Helper text on soft panels"],
  ["brand", "paper", 4.5, "Links, outline buttons, focus ring"],
  ["brand", "canvas", 4.5, "Links on the page background"],
  ["brand", "mint", 4.5, "Links and active chips on soft panels"],
  ["on-brand", "brand", 4.5, "Text on green (footer, help strip, buttons)"],
  ["on-brand-soft", "brand", 4.5, "Helper text on green"],
  ["focus-on-brand", "brand", 3, "Focus ring on green (UI)"],
  ["sun", "brand-raised", 4.5, "Yellow figures on hero fact panels"],
  ["on-brand-soft", "brand-raised", 4.5, "Fact labels on hero fact panels"],
  ["on-sun", "sun", 4.5, "Main button label (Add to cart, Pay)"],
  ["ink", "sun-soft", 4.5, "Deal badge"],
  ["sun", "brand", 3, "Yellow details on green (UI)"],
  ["sun", "brand", 4.5, "Style 2: deals link and icons on the green header"],
  ["ink-soft", "sun-soft", 4.5, "Style 2: helper text on the delivery card"],
  ["on-brand", "brand-raised", 4.5, "Style 2: header second row and back to top"],
  ["field-border", "paper", 3, "Form field border (UI)"],
  ["field-border", "canvas", 3, "Form field border on page (UI)"],
  ["field-border", "mint", 3, "Style 3: search field and buttons on grey tiles (UI)"],
  ["success", "paper", 4.5, "In-stock text"],
  ["danger", "paper", 4.5, "Error text"],
  ["danger", "danger-soft", 4.5, "Error summary panel"],
  ["warning-ink", "paper", 4.5, "Low-stock text"],
  ["selection-ink", "selection-bg", 4.5, "::selection"],
];

const rows = Object.entries(themes).flatMap(([theme, t]) =>
  pairs.map(([f, b, min, use]) => {
    const r = ratio(t[f], t[b]);
    return { theme, use, fg: `${f} ${t[f]}`, bg: `${b} ${t[b]}`, ratio: +r.toFixed(2), min, pass: r >= min };
  }),
);

if (process.argv.includes("--json")) console.log(JSON.stringify(rows, null, 2));
else
  for (const r of rows)
    console.log(
      `${r.pass ? "PASS" : "FAIL"} ${r.theme.padEnd(7)} ${String(r.ratio).padStart(5)}:1 (≥${r.min}) ${r.use.padEnd(42)} ${r.fg} on ${r.bg}`,
    );
process.exitCode = rows.some((r) => !r.pass) ? 1 : 0;
