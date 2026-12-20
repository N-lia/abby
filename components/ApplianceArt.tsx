import type { CategoryId } from "@/data/products";

/**
 * Line drawings per category, used as icons and as placeholder product art
 * until the client supplies real photos on a flat light background.
 */
const paths: Record<CategoryId, React.ReactNode> = {
  fridges: (
    <>
      <rect x="28" y="10" width="44" height="100" rx="2" />
      <line x1="28" y1="44" x2="72" y2="44" />
      <line x1="34" y1="22" x2="34" y2="36" />
      <line x1="34" y1="52" x2="34" y2="72" />
      <line x1="32" y1="110" x2="32" y2="114" />
      <line x1="68" y1="110" x2="68" y2="114" />
    </>
  ),
  freezers: (
    <>
      <rect x="14" y="50" width="72" height="50" rx="2" />
      <line x1="14" y1="62" x2="86" y2="62" />
      <line x1="40" y1="56" x2="60" y2="56" />
      <line x1="18" y1="100" x2="18" y2="104" />
      <line x1="82" y1="100" x2="82" y2="104" />
    </>
  ),
  tvs: (
    <>
      <rect x="10" y="30" width="80" height="48" rx="1" />
      <line x1="50" y1="78" x2="50" y2="90" />
      <line x1="34" y1="90" x2="66" y2="90" />
    </>
  ),
  "washing-machines": (
    <>
      <rect x="22" y="22" width="56" height="78" rx="2" />
      <line x1="22" y1="36" x2="78" y2="36" />
      <circle cx="50" cy="66" r="20" />
      <circle cx="50" cy="66" r="13" />
      <circle cx="68" cy="29" r="2.5" />
    </>
  ),
  "air-conditioners": (
    <>
      <rect x="10" y="40" width="80" height="28" rx="4" />
      <line x1="16" y1="60" x2="84" y2="60" />
      <line x1="30" y1="76" x2="26" y2="86" />
      <line x1="50" y1="76" x2="50" y2="88" />
      <line x1="70" y1="76" x2="74" y2="86" />
    </>
  ),
  fans: (
    <>
      <circle cx="50" cy="40" r="26" />
      <circle cx="50" cy="40" r="4" />
      <path d="M50 36 C 44 26, 46 18, 52 16 M54 42 C 64 40, 70 46, 68 52 M46 42 C 40 50, 32 50, 30 44" />
      <line x1="50" y1="66" x2="50" y2="104" />
      <line x1="36" y1="106" x2="64" y2="106" />
    </>
  ),
  "small-kitchen": (
    <>
      <path d="M36 22 h28 l-4 52 h-20 z" />
      <rect x="34" y="74" width="32" height="26" rx="2" />
      <circle cx="50" cy="87" r="4" />
      <line x1="44" y1="16" x2="56" y2="16" />
    </>
  ),
  power: (
    <>
      <rect x="18" y="44" width="64" height="44" rx="3" />
      <rect x="26" y="52" width="22" height="14" />
      <circle cx="66" cy="59" r="6" />
      <line x1="14" y1="40" x2="14" y2="92" />
      <line x1="86" y1="40" x2="86" y2="92" />
      <line x1="14" y1="40" x2="86" y2="40" />
    </>
  ),
};

/** Small line icon for category chips and cards (inherits text colour). */
export function CategoryIcon({ category, className = "size-5" }: { category: CategoryId; className?: string }) {
  return (
    <svg
      viewBox="0 6 100 112"
      fill="none"
      stroke="currentColor"
      strokeWidth="7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {paths[category]}
    </svg>
  );
}

/**
 * Friendly placeholder illustration: the line drawing sits on a soft sunny
 * circle. Holds the photo slot until real product photos arrive.
 */
export function ApplianceArt({
  category,
  label = true,
  className = "",
}: {
  category: CategoryId;
  label?: boolean;
  className?: string;
}) {
  return (
    <>
      <svg
        viewBox="0 0 100 120"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className={`w-3/5 h-auto ${className}`}
      >
        <circle cx="50" cy="64" r="44" stroke="none" style={{ fill: "var(--sun-soft)" }} />
        {paths[category]}
      </svg>
      {label && <span className="absolute bottom-3 left-3 text-xs soft">[product photo]</span>}
    </>
  );
}
