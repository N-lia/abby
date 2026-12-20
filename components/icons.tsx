/** Simple line icons (inherit text colour). Decorative: always aria-hidden. */
type P = { className?: string };
const base = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

export const TruckIcon = ({ className = "size-6" }: P) => (
  <svg {...base} className={className}>
    <path d="M3 6h11v10H3zM14 10h4l3 3v3h-7" />
    <circle cx="7" cy="17.5" r="1.8" />
    <circle cx="17.5" cy="17.5" r="1.8" />
  </svg>
);

export const ShieldIcon = ({ className = "size-6" }: P) => (
  <svg {...base} className={className}>
    <path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3z" />
    <path d="M9 12l2 2 4-4" />
  </svg>
);

export const BoxIcon = ({ className = "size-6" }: P) => (
  <svg {...base} className={className}>
    <path d="M3 7l9-4 9 4-9 4-9-4zM3 7v10l9 4 9-4V7M12 11v10" />
  </svg>
);

export const StoreIcon = ({ className = "size-6" }: P) => (
  <svg {...base} className={className}>
    <path d="M4 10v10h16V10M3 10l2-6h14l2 6H3zM10 20v-5h4v5" />
  </svg>
);

export const PeopleIcon = ({ className = "size-6" }: P) => (
  <svg {...base} className={className}>
    <circle cx="9" cy="8" r="3" />
    <path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" />
    <circle cx="17" cy="9" r="2.5" />
    <path d="M16 14.2c2.8.4 5 2.8 5 5.8" />
  </svg>
);

export const RoomIcon = ({ className = "size-6" }: P) => (
  <svg {...base} className={className}>
    <path d="M3 21V9l9-6 9 6v12z" />
    <path d="M8 21v-6h8v6" />
  </svg>
);

export const ArrowIcon = ({ className = "size-5" }: P) => (
  <svg {...base} className={className}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

export const BoltIcon = ({ className = "size-6" }: P) => (
  <svg {...base} className={className}>
    <path d="M13 3L5 14h6l-1 7 8-11h-6l1-7z" />
  </svg>
);
