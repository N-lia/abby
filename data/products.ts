/**
 * MOCK CATALOGUE — every brand, name, price, spec and stock figure here is a
 * placeholder with a realistic shape. Replace with the client's real catalogue
 * (or a CMS / backend adapter returning the same `Product` type) before launch.
 */

export type CategoryId =
  | "fridges"
  | "freezers"
  | "tvs"
  | "washing-machines"
  | "air-conditioners"
  | "fans"
  | "small-kitchen"
  | "power"
  | "phones"
  | "laptops"
  | "tablets"
  | "audio"
  | "wearables"
  | "accessories";

export type ZoneId = "lagos-mainland" | "lagos-island" | "abuja" | "other-states";

export interface Category {
  id: CategoryId;
  name: string;
  /** "home" = large household appliances; "gadgets" = phones, laptops and personal electronics. */
  group: "home" | "gadgets";
  /** One-line plain description used on category tiles. */
  blurb: string;
}

export interface DeliveryEstimate {
  /** Working days, inclusive range. */
  days: [number, number];
  /** Delivery fee in kobo-free naira. 0 = free. */
  fee: number;
}

export interface Product {
  id: string;
  slug: string;
  /** Model code shown on the rating plate, e.g. "AB-RF345". */
  model: string;
  name: string;
  brand: string;
  category: CategoryId;
  price: number;
  oldPrice?: number;
  currency: "NGN";
  stock: number;
  images: { src: string | null; alt: string }[];
  /** Headline figures for the rating plate (3–4 items). */
  plate: { label: string; value: string }[];
  specs: Record<string, string>;
  dimensions: { widthCm: number; depthCm: number; heightCm: number };
  weightKg: number;
  energyRating?: "A+++" | "A++" | "A+" | "A" | "B" | "C";
  warrantyMonths: number;
  warrantyTerms: string;
  deliveryEstimateByZone: Record<ZoneId, DeliveryEstimate>;
  relatedIds: string[];
  /** Headline size used by the "capacity / size" filter, parsed from plate[0]. */
  size: { label: string; value: number; unit: string };
  /** Marks every record as placeholder data until the real catalogue lands. */
  mock: true;
}

export const zones: { id: ZoneId; name: string }[] = [
  { id: "lagos-mainland", name: "Lagos Mainland" },
  { id: "lagos-island", name: "Lagos Island & Lekki" },
  { id: "abuja", name: "Abuja (FCT)" },
  { id: "other-states", name: "Other states" },
];

export const categories: Category[] = [
  { id: "fridges", group: "home", name: "Fridges", blurb: "Single door, double door and side-by-side." },
  { id: "freezers", group: "home", name: "Freezers", blurb: "Chest and upright, for home and shop." },
  { id: "tvs", group: "home", name: "TVs", blurb: "From 32-inch bedroom sets to 75-inch smart TVs." },
  { id: "washing-machines", group: "home", name: "Washing machines", blurb: "Top load, front load and twin tub." },
  { id: "air-conditioners", group: "home", name: "Air conditioners", blurb: "Split units from 1HP to 2.5HP." },
  { id: "fans", group: "home", name: "Fans", blurb: "Standing, ceiling and rechargeable." },
  { id: "small-kitchen", group: "home", name: "Blenders & microwaves", blurb: "Blenders, microwaves and kettles." },
  { id: "power", group: "home", name: "Generators & inverters", blurb: "Backup power for light and heavy loads." },
  { id: "phones", group: "gadgets", name: "Phones", blurb: "Smartphones for every budget, dual SIM." },
  { id: "laptops", group: "gadgets", name: "Laptops", blurb: "For school, work and design." },
  { id: "tablets", group: "gadgets", name: "Tablets", blurb: "For reading, classes and kids." },
  { id: "audio", group: "gadgets", name: "Headphones & speakers", blurb: "Earbuds, headphones and Bluetooth speakers." },
  { id: "wearables", group: "gadgets", name: "Smartwatches", blurb: "Fitness bands and smartwatches." },
  { id: "accessories", group: "gadgets", name: "Power banks & chargers", blurb: "Stay charged through power cuts." },
];

export const categoryGroups = [
  { id: "home", name: "Home appliances" },
  { id: "gadgets", name: "Phones & gadgets" },
] as const;

const STD_WARRANTY =
  "Covers manufacturing faults in parts and labour. Does not cover power-surge damage without a stabiliser, physical damage or unauthorised repairs.";
const COMPRESSOR_WARRANTY =
  "Parts and labour for manufacturing faults; the compressor is covered for the full term. Power-surge damage is covered only when used with a stabiliser.";

const GADGET_WARRANTY =
  "Covers manufacturing faults in parts and labour. Does not cover cracked screens, liquid damage or unauthorised repairs. Batteries are covered for 6 months [confirm].";

function delivery(base: number, heavy = false): Record<ZoneId, DeliveryEstimate> {
  const k = heavy ? 2 : 1;
  return {
    "lagos-mainland": { days: [1, 2], fee: base * k },
    "lagos-island": { days: [1, 2], fee: (base + 2000) * k },
    abuja: { days: [3, 5], fee: (base + 8000) * k },
    "other-states": { days: [4, 7], fee: (base + 12000) * k },
  };
}

type Seed = Omit<
  Product,
  "id" | "slug" | "currency" | "images" | "deliveryEstimateByZone" | "mock" | "relatedIds" | "size"
> & { heavy?: boolean; deliveryBase?: number; related?: string[] };

function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

const seeds: Seed[] = [
  // ── Fridges ──────────────────────────────────────────────
  {
    model: "AB-RF345", name: "345L double-door fridge, inverter compressor", brand: "Brand A",
    category: "fridges", price: 689000, oldPrice: 735000, stock: 6,
    plate: [
      { label: "Capacity", value: "345 L" }, { label: "Power", value: "120 W" },
      { label: "Warranty", value: "24 mo" }, { label: "W×D×H", value: "60×67×178 cm" },
    ],
    specs: {
      "Total capacity": "345 litres", "Fridge / freezer": "250 L / 95 L", "Compressor": "Inverter",
      "Defrost": "Frost free", "Noise level": "39 dB", "Voltage range": "140–260 V",
      "Annual consumption": "290 kWh", "Door": "Reversible, stainless finish",
    },
    dimensions: { widthCm: 60, depthCm: 67, heightCm: 178 }, weightKg: 62, energyRating: "A++",
    warrantyMonths: 24, warrantyTerms: COMPRESSOR_WARRANTY, heavy: true, deliveryBase: 8000,
    related: ["ab-sv1000", "ab-rf205", "ab-rf520"],
  },
  {
    model: "AB-RF205", name: "205L top-freezer fridge", brand: "Brand B",
    category: "fridges", price: 398000, stock: 14,
    plate: [
      { label: "Capacity", value: "205 L" }, { label: "Power", value: "95 W" },
      { label: "Warranty", value: "12 mo" }, { label: "W×D×H", value: "55×58×143 cm" },
    ],
    specs: {
      "Total capacity": "205 litres", "Fridge / freezer": "155 L / 50 L", "Compressor": "Standard",
      "Defrost": "Manual", "Noise level": "42 dB", "Voltage range": "160–240 V",
      "Annual consumption": "310 kWh",
    },
    dimensions: { widthCm: 55, depthCm: 58, heightCm: 143 }, weightKg: 41, energyRating: "A+",
    warrantyMonths: 12, warrantyTerms: STD_WARRANTY, heavy: true, deliveryBase: 7000,
    related: ["ab-sv1000", "ab-rf345"],
  },
  {
    model: "AB-RF520", name: "520L side-by-side fridge with water dispenser", brand: "Brand C",
    category: "fridges", price: 1249000, stock: 2,
    plate: [
      { label: "Capacity", value: "520 L" }, { label: "Power", value: "150 W" },
      { label: "Warranty", value: "24 mo" }, { label: "W×D×H", value: "91×73×179 cm" },
    ],
    specs: {
      "Total capacity": "520 litres", "Fridge / freezer": "335 L / 185 L", "Compressor": "Inverter",
      "Defrost": "Frost free", "Water dispenser": "Yes, plumb-free tank", "Noise level": "40 dB",
      "Voltage range": "140–260 V", "Annual consumption": "380 kWh",
    },
    dimensions: { widthCm: 91, depthCm: 73, heightCm: 179 }, weightKg: 104, energyRating: "A+",
    warrantyMonths: 24, warrantyTerms: COMPRESSOR_WARRANTY, heavy: true, deliveryBase: 10000,
    related: ["ab-sv1000", "ab-rf345"],
  },
  {
    model: "AB-RF090", name: "90L single-door table-top fridge", brand: "Brand A",
    category: "fridges", price: 189000, stock: 22,
    plate: [
      { label: "Capacity", value: "90 L" }, { label: "Power", value: "70 W" },
      { label: "Warranty", value: "12 mo" }, { label: "W×D×H", value: "47×45×84 cm" },
    ],
    specs: {
      "Total capacity": "90 litres", "Freezer compartment": "Ice box", "Compressor": "Standard",
      "Defrost": "Manual", "Voltage range": "160–240 V", "Annual consumption": "190 kWh",
    },
    dimensions: { widthCm: 47, depthCm: 45, heightCm: 84 }, weightKg: 21, energyRating: "A",
    warrantyMonths: 12, warrantyTerms: STD_WARRANTY, deliveryBase: 5000,
    related: ["ab-sv1000"],
  },
  // ── Freezers ─────────────────────────────────────────────
  {
    model: "AB-CF300", name: "300L chest freezer", brand: "Brand B",
    category: "freezers", price: 459000, stock: 9,
    plate: [
      { label: "Capacity", value: "300 L" }, { label: "Power", value: "110 W" },
      { label: "Warranty", value: "24 mo" }, { label: "W×D×H", value: "112×60×85 cm" },
    ],
    specs: {
      "Capacity": "300 litres", "Type": "Chest", "Freezing capacity": "15 kg / 24 h",
      "Holds cold without power": "Up to 40 hours", "Lock": "Yes", "Voltage range": "140–260 V",
    },
    dimensions: { widthCm: 112, depthCm: 60, heightCm: 85 }, weightKg: 46, energyRating: "A+",
    warrantyMonths: 24, warrantyTerms: COMPRESSOR_WARRANTY, heavy: true, deliveryBase: 8000,
    related: ["ab-sv1000", "ab-cf150"],
  },
  {
    model: "AB-CF150", name: "150L chest freezer", brand: "Brand A",
    category: "freezers", price: 289000, stock: 17,
    plate: [
      { label: "Capacity", value: "150 L" }, { label: "Power", value: "85 W" },
      { label: "Warranty", value: "12 mo" }, { label: "W×D×H", value: "72×55×85 cm" },
    ],
    specs: {
      "Capacity": "150 litres", "Type": "Chest", "Freezing capacity": "9 kg / 24 h",
      "Holds cold without power": "Up to 30 hours", "Voltage range": "160–240 V",
    },
    dimensions: { widthCm: 72, depthCm: 55, heightCm: 85 }, weightKg: 31, energyRating: "A",
    warrantyMonths: 12, warrantyTerms: STD_WARRANTY, deliveryBase: 6000,
    related: ["ab-sv1000", "ab-cf300"],
  },
  {
    model: "AB-UF220", name: "220L upright freezer, 7 drawers", brand: "Brand C",
    category: "freezers", price: 512000, stock: 0,
    plate: [
      { label: "Capacity", value: "220 L" }, { label: "Power", value: "105 W" },
      { label: "Warranty", value: "24 mo" }, { label: "W×D×H", value: "60×63×155 cm" },
    ],
    specs: {
      "Capacity": "220 litres", "Type": "Upright", "Drawers": "7", "Defrost": "Frost free",
      "Voltage range": "140–260 V",
    },
    dimensions: { widthCm: 60, depthCm: 63, heightCm: 155 }, weightKg: 55, energyRating: "A+",
    warrantyMonths: 24, warrantyTerms: COMPRESSOR_WARRANTY, heavy: true, deliveryBase: 8000,
    related: ["ab-sv1000"],
  },
  // ── TVs ──────────────────────────────────────────────────
  {
    model: "AB-TV55U", name: '55" 4K smart TV', brand: "Brand C",
    category: "tvs", price: 615000, oldPrice: 660000, stock: 11,
    plate: [
      { label: "Screen", value: '55"' }, { label: "Resolution", value: "3840×2160" },
      { label: "Warranty", value: "12 mo" }, { label: "W×H (stand)", value: "123×77 cm" },
    ],
    specs: {
      "Screen size": "55 inches", "Resolution": "4K UHD", "Smart platform": "Yes", "HDMI ports": "3",
      "USB ports": "2", "Wall mount": "VESA 300×300", "Power": "135 W",
    },
    dimensions: { widthCm: 123, depthCm: 26, heightCm: 77 }, weightKg: 14,
    warrantyMonths: 12, warrantyTerms: STD_WARRANTY, deliveryBase: 6000,
    related: ["ab-wm-tv", "ab-sv1000"],
  },
  {
    model: "AB-TV43F", name: '43" full HD smart TV', brand: "Brand B",
    category: "tvs", price: 329000, stock: 25,
    plate: [
      { label: "Screen", value: '43"' }, { label: "Resolution", value: "1920×1080" },
      { label: "Warranty", value: "12 mo" }, { label: "W×H (stand)", value: "97×62 cm" },
    ],
    specs: {
      "Screen size": "43 inches", "Resolution": "Full HD", "Smart platform": "Yes", "HDMI ports": "2",
      "USB ports": "1", "Power": "80 W",
    },
    dimensions: { widthCm: 97, depthCm: 20, heightCm: 62 }, weightKg: 7.5,
    warrantyMonths: 12, warrantyTerms: STD_WARRANTY, deliveryBase: 5000,
    related: ["ab-wm-tv"],
  },
  {
    model: "AB-TV32H", name: '32" HD LED TV', brand: "Brand A",
    category: "tvs", price: 159000, stock: 40,
    plate: [
      { label: "Screen", value: '32"' }, { label: "Resolution", value: "1366×768" },
      { label: "Warranty", value: "12 mo" }, { label: "W×H (stand)", value: "73×48 cm" },
    ],
    specs: { "Screen size": "32 inches", "Resolution": "HD", "HDMI ports": "2", "Power": "45 W" },
    dimensions: { widthCm: 73, depthCm: 17, heightCm: 48 }, weightKg: 4.2,
    warrantyMonths: 12, warrantyTerms: STD_WARRANTY, deliveryBase: 4000,
    related: ["ab-wm-tv"],
  },
  {
    model: "AB-TV75U", name: '75" 4K smart TV', brand: "Brand C",
    category: "tvs", price: 1390000, stock: 3,
    plate: [
      { label: "Screen", value: '75"' }, { label: "Resolution", value: "3840×2160" },
      { label: "Warranty", value: "24 mo" }, { label: "W×H (stand)", value: "168×103 cm" },
    ],
    specs: {
      "Screen size": "75 inches", "Resolution": "4K UHD", "Smart platform": "Yes", "HDMI ports": "4",
      "Refresh rate": "120 Hz", "Power": "220 W",
    },
    dimensions: { widthCm: 168, depthCm: 36, heightCm: 103 }, weightKg: 33,
    warrantyMonths: 24, warrantyTerms: STD_WARRANTY, heavy: true, deliveryBase: 8000,
    related: ["ab-wm-tv", "ab-sv1000"],
  },
  {
    model: "AB-WM-TV", name: "Tilting TV wall bracket, 32–75\"", brand: "Brand A",
    category: "tvs", price: 24000, stock: 60,
    plate: [
      { label: "Fits", value: '32–75"' }, { label: "Max load", value: "45 kg" },
      { label: "Warranty", value: "6 mo" }, { label: "VESA", value: "≤600×400" },
    ],
    specs: { "Screen range": "32–75 inches", "Max load": "45 kg", "Tilt": "−8° to +12°" },
    dimensions: { widthCm: 64, depthCm: 6, heightCm: 42 }, weightKg: 2.6,
    warrantyMonths: 6, warrantyTerms: STD_WARRANTY, deliveryBase: 2500,
    related: ["ab-tv55u", "ab-tv43f"],
  },
  // ── Washing machines ─────────────────────────────────────
  {
    model: "AB-WF8", name: "8kg front-load washing machine", brand: "Brand C",
    category: "washing-machines", price: 545000, stock: 8,
    plate: [
      { label: "Load", value: "8 kg" }, { label: "Spin", value: "1200 rpm" },
      { label: "Warranty", value: "24 mo" }, { label: "W×D×H", value: "60×55×85 cm" },
    ],
    specs: {
      "Wash capacity": "8 kg", "Type": "Front load", "Max spin": "1200 rpm", "Programmes": "15",
      "Motor": "Inverter direct drive", "Water inlet": "Cold",
    },
    dimensions: { widthCm: 60, depthCm: 55, heightCm: 85 }, weightKg: 64, energyRating: "A+++",
    warrantyMonths: 24, warrantyTerms: STD_WARRANTY, heavy: true, deliveryBase: 8000,
    related: ["ab-sv1000"],
  },
  {
    model: "AB-WT10", name: "10kg top-load washing machine", brand: "Brand B",
    category: "washing-machines", price: 412000, stock: 12,
    plate: [
      { label: "Load", value: "10 kg" }, { label: "Spin", value: "800 rpm" },
      { label: "Warranty", value: "12 mo" }, { label: "W×D×H", value: "57×58×95 cm" },
    ],
    specs: { "Wash capacity": "10 kg", "Type": "Top load", "Max spin": "800 rpm", "Programmes": "8" },
    dimensions: { widthCm: 57, depthCm: 58, heightCm: 95 }, weightKg: 36, energyRating: "A",
    warrantyMonths: 12, warrantyTerms: STD_WARRANTY, heavy: true, deliveryBase: 7000,
    related: ["ab-sv1000"],
  },
  {
    model: "AB-TT7", name: "7kg twin-tub washing machine", brand: "Brand A",
    category: "washing-machines", price: 198000, stock: 19,
    plate: [
      { label: "Load", value: "7 kg" }, { label: "Spin", value: "1350 rpm" },
      { label: "Warranty", value: "12 mo" }, { label: "W×D×H", value: "76×44×90 cm" },
    ],
    specs: { "Wash capacity": "7 kg", "Spin capacity": "4.5 kg", "Type": "Twin tub" },
    dimensions: { widthCm: 76, depthCm: 44, heightCm: 90 }, weightKg: 24,
    warrantyMonths: 12, warrantyTerms: STD_WARRANTY, deliveryBase: 6000,
    related: [],
  },
  // ── Air conditioners ─────────────────────────────────────
  {
    model: "AB-AC15I", name: "1.5HP inverter split air conditioner", brand: "Brand B",
    category: "air-conditioners", price: 579000, stock: 10,
    plate: [
      { label: "Capacity", value: "1.5 HP" }, { label: "Cooling", value: "12,000 BTU" },
      { label: "Warranty", value: "24 mo" }, { label: "Room", value: "up to 20 m²" },
    ],
    specs: {
      "Horsepower": "1.5 HP", "Cooling capacity": "12,000 BTU", "Compressor": "Inverter",
      "Refrigerant": "R32", "Rated power": "1,050 W", "Installation": "Not included — see Support",
    },
    dimensions: { widthCm: 80, depthCm: 20, heightCm: 29 }, weightKg: 38, energyRating: "A++",
    warrantyMonths: 24, warrantyTerms: COMPRESSOR_WARRANTY, heavy: true, deliveryBase: 7000,
    related: ["ab-sv1000", "ab-ac1i"],
  },
  {
    model: "AB-AC1I", name: "1HP inverter split air conditioner", brand: "Brand B",
    category: "air-conditioners", price: 449000, stock: 14,
    plate: [
      { label: "Capacity", value: "1 HP" }, { label: "Cooling", value: "9,000 BTU" },
      { label: "Warranty", value: "24 mo" }, { label: "Room", value: "up to 14 m²" },
    ],
    specs: {
      "Horsepower": "1 HP", "Cooling capacity": "9,000 BTU", "Compressor": "Inverter",
      "Refrigerant": "R32", "Rated power": "780 W",
    },
    dimensions: { widthCm: 72, depthCm: 19, heightCm: 27 }, weightKg: 31, energyRating: "A++",
    warrantyMonths: 24, warrantyTerms: COMPRESSOR_WARRANTY, deliveryBase: 7000,
    related: ["ab-sv1000", "ab-ac15i"],
  },
  {
    model: "AB-AC25", name: "2.5HP split air conditioner", brand: "Brand C",
    category: "air-conditioners", price: 825000, stock: 4,
    plate: [
      { label: "Capacity", value: "2.5 HP" }, { label: "Cooling", value: "24,000 BTU" },
      { label: "Warranty", value: "12 mo" }, { label: "Room", value: "up to 40 m²" },
    ],
    specs: { "Horsepower": "2.5 HP", "Cooling capacity": "24,000 BTU", "Compressor": "Rotary", "Rated power": "2,200 W" },
    dimensions: { widthCm: 108, depthCm: 24, heightCm: 33 }, weightKg: 52,
    warrantyMonths: 12, warrantyTerms: COMPRESSOR_WARRANTY, heavy: true, deliveryBase: 8000,
    related: ["ab-sv1000"],
  },
  // ── Fans ─────────────────────────────────────────────────
  {
    model: "AB-SF18", name: '18" standing fan', brand: "Brand A",
    category: "fans", price: 42000, stock: 55,
    plate: [
      { label: "Blade", value: '18"' }, { label: "Power", value: "60 W" },
      { label: "Warranty", value: "6 mo" }, { label: "Height", value: "125 cm max" },
    ],
    specs: { "Blade size": "18 inches", "Speeds": "3", "Oscillation": "Yes", "Timer": "No" },
    dimensions: { widthCm: 50, depthCm: 40, heightCm: 125 }, weightKg: 5,
    warrantyMonths: 6, warrantyTerms: STD_WARRANTY, deliveryBase: 3000,
    related: ["ab-rf16"],
  },
  {
    model: "AB-RF16", name: '16" rechargeable fan with light', brand: "Brand B",
    category: "fans", price: 68000, stock: 30,
    plate: [
      { label: "Blade", value: '16"' }, { label: "Battery", value: "up to 8 h" },
      { label: "Warranty", value: "6 mo" }, { label: "Charge", value: "6–8 h" },
    ],
    specs: { "Blade size": "16 inches", "Battery": "Lead-acid 6V 4.5Ah", "Run time": "Up to 8 hours on low", "Charge time": "6–8 hours", "Light": "LED" },
    dimensions: { widthCm: 45, depthCm: 30, heightCm: 70 }, weightKg: 4.5,
    warrantyMonths: 6, warrantyTerms: "Battery covered for 3 months; motor and body for 6 months. " + STD_WARRANTY,
    deliveryBase: 3000, related: ["ab-sf18"],
  },
  {
    model: "AB-CF56", name: '56" ceiling fan', brand: "Brand C",
    category: "fans", price: 54000, stock: 0,
    plate: [
      { label: "Sweep", value: '56"' }, { label: "Power", value: "75 W" },
      { label: "Warranty", value: "12 mo" }, { label: "Speeds", value: "5" },
    ],
    specs: { "Sweep": "56 inches", "Speeds": "5 (wall regulator)", "Blades": "3" },
    dimensions: { widthCm: 142, depthCm: 142, heightCm: 40 }, weightKg: 6,
    warrantyMonths: 12, warrantyTerms: STD_WARRANTY, deliveryBase: 3000,
    related: [],
  },
  // ── Small kitchen ────────────────────────────────────────
  {
    model: "AB-BL15", name: "1.5L blender with grinder", brand: "Brand A",
    category: "small-kitchen", price: 39000, oldPrice: 45000, stock: 48,
    plate: [
      { label: "Jar", value: "1.5 L" }, { label: "Power", value: "500 W" },
      { label: "Warranty", value: "12 mo" }, { label: "Speeds", value: "3 + pulse" },
    ],
    specs: { "Jar capacity": "1.5 litres", "Motor": "500 W", "Attachments": "Dry grinder mill", "Jar material": "Tritan plastic" },
    dimensions: { widthCm: 20, depthCm: 18, heightCm: 40 }, weightKg: 2.8,
    warrantyMonths: 12, warrantyTerms: STD_WARRANTY, deliveryBase: 2500,
    related: ["ab-mw25"],
  },
  {
    model: "AB-BL20P", name: "2L high-power blender", brand: "Brand C",
    category: "small-kitchen", price: 98000, stock: 13,
    plate: [
      { label: "Jar", value: "2 L" }, { label: "Power", value: "1200 W" },
      { label: "Warranty", value: "24 mo" }, { label: "Speeds", value: "variable" },
    ],
    specs: { "Jar capacity": "2 litres", "Motor": "1,200 W", "Blades": "Stainless, 6-prong" },
    dimensions: { widthCm: 22, depthCm: 21, heightCm: 46 }, weightKg: 4.1,
    warrantyMonths: 24, warrantyTerms: STD_WARRANTY, deliveryBase: 2500,
    related: ["ab-bl15"],
  },
  {
    model: "AB-MW25", name: "25L microwave with grill", brand: "Brand B",
    category: "small-kitchen", price: 112000, stock: 21,
    plate: [
      { label: "Capacity", value: "25 L" }, { label: "Power", value: "900 W" },
      { label: "Warranty", value: "12 mo" }, { label: "W×D×H", value: "48×37×28 cm" },
    ],
    specs: { "Capacity": "25 litres", "Microwave power": "900 W", "Grill": "1,000 W", "Controls": "Digital" },
    dimensions: { widthCm: 48, depthCm: 37, heightCm: 28 }, weightKg: 13,
    warrantyMonths: 12, warrantyTerms: STD_WARRANTY, deliveryBase: 3500,
    related: ["ab-bl15"],
  },
  {
    model: "AB-MW20", name: "20L solo microwave", brand: "Brand A",
    category: "small-kitchen", price: 74000, stock: 33,
    plate: [
      { label: "Capacity", value: "20 L" }, { label: "Power", value: "700 W" },
      { label: "Warranty", value: "12 mo" }, { label: "W×D×H", value: "44×34×26 cm" },
    ],
    specs: { "Capacity": "20 litres", "Microwave power": "700 W", "Controls": "Dial" },
    dimensions: { widthCm: 44, depthCm: 34, heightCm: 26 }, weightKg: 10.5,
    warrantyMonths: 12, warrantyTerms: STD_WARRANTY, deliveryBase: 3500,
    related: [],
  },
  {
    model: "AB-KT17", name: "1.7L electric kettle", brand: "Brand B",
    category: "small-kitchen", price: 18500, stock: 70,
    plate: [
      { label: "Capacity", value: "1.7 L" }, { label: "Power", value: "2200 W" },
      { label: "Warranty", value: "6 mo" }, { label: "Body", value: "Steel" },
    ],
    specs: { "Capacity": "1.7 litres", "Power": "2,200 W", "Auto shut-off": "Yes" },
    dimensions: { widthCm: 22, depthCm: 16, heightCm: 25 }, weightKg: 1.1,
    warrantyMonths: 6, warrantyTerms: STD_WARRANTY, deliveryBase: 2000,
    related: [],
  },
  // ── Power ────────────────────────────────────────────────
  {
    model: "AB-SV1000", name: "1000VA automatic voltage stabiliser", brand: "Brand A",
    category: "power", price: 36000, stock: 80,
    plate: [
      { label: "Rating", value: "1000 VA" }, { label: "Input", value: "90–260 V" },
      { label: "Warranty", value: "12 mo" }, { label: "Delay", value: "3 min / 5 s" },
    ],
    specs: {
      "Rating": "1,000 VA", "Input range": "90–260 V", "Output": "220 V ± 8%",
      "Start delay": "3 minutes (fridge) / 5 seconds (TV)", "Use with": "Fridges, freezers, TVs",
    },
    dimensions: { widthCm: 22, depthCm: 17, heightCm: 13 }, weightKg: 3.4,
    warrantyMonths: 12, warrantyTerms: STD_WARRANTY, deliveryBase: 2500,
    related: ["ab-rf345", "ab-rf205"],
  },
  {
    model: "AB-GN35", name: "3.5kVA petrol generator, key start", brand: "Brand C",
    category: "power", price: 655000, stock: 7,
    plate: [
      { label: "Output", value: "3.5 kVA" }, { label: "Fuel tank", value: "15 L" },
      { label: "Warranty", value: "12 mo" }, { label: "Run time", value: "≈ 9 h @ 50%" },
    ],
    specs: { "Rated output": "3.0 kVA", "Max output": "3.5 kVA", "Start": "Key and recoil", "Fuel": "Petrol", "Noise": "68 dB @ 7 m" },
    dimensions: { widthCm: 60, depthCm: 46, heightCm: 46 }, weightKg: 48,
    warrantyMonths: 12, warrantyTerms: STD_WARRANTY, heavy: true, deliveryBase: 8000,
    related: ["ab-iv25"],
  },
  {
    model: "AB-IV25", name: "2.5kVA pure sine wave inverter", brand: "Brand B",
    category: "power", price: 495000, stock: 5,
    plate: [
      { label: "Rating", value: "2.5 kVA" }, { label: "Battery", value: "24 V" },
      { label: "Warranty", value: "24 mo" }, { label: "Solar", value: "MPPT 60 A" },
    ],
    specs: { "Rating": "2.5 kVA", "Battery voltage": "24 V (batteries sold separately)", "Waveform": "Pure sine", "Solar controller": "MPPT, 60 A" },
    dimensions: { widthCm: 32, depthCm: 12, heightCm: 44 }, weightKg: 9,
    warrantyMonths: 24, warrantyTerms: STD_WARRANTY, deliveryBase: 4000,
    related: ["ab-gn35"],
  },
  {
    model: "AB-GN12", name: "1.2kVA petrol generator", brand: "Brand A",
    category: "power", price: 189000, stock: 26,
    plate: [
      { label: "Output", value: "1.2 kVA" }, { label: "Fuel tank", value: "5.5 L" },
      { label: "Warranty", value: "6 mo" }, { label: "Run time", value: "≈ 6 h @ 50%" },
    ],
    specs: { "Rated output": "0.9 kVA", "Max output": "1.2 kVA", "Start": "Recoil", "Fuel": "Petrol" },
    dimensions: { widthCm: 44, depthCm: 36, heightCm: 38 }, weightKg: 23,
    warrantyMonths: 6, warrantyTerms: STD_WARRANTY, deliveryBase: 5000,
    related: ["ab-sv1000"],
  },
  // ── Phones ───────────────────────────────────────────────
  {
    model: "AB-PH128", name: "6.7\" smartphone, 128GB, 5G", brand: "Brand A",
    category: "phones", price: 389000, oldPrice: 419000, stock: 18,
    plate: [
      { label: "Storage", value: "128 GB" }, { label: "RAM", value: "8 GB" },
      { label: "Battery", value: "5,000 mAh" }, { label: "Warranty", value: "12 mo" },
    ],
    specs: {
      "Screen": "6.7\", 120 Hz", "Storage": "128 GB, microSD up to 1 TB", "RAM": "8 GB",
      "Network": "5G, dual SIM", "Main camera": "50 MP", "Front camera": "16 MP",
      "Battery": "5,000 mAh, 33 W fast charging", "In the box": "Phone, cable, charger, case",
    },
    dimensions: { widthCm: 7.7, depthCm: 0.8, heightCm: 16.5 }, weightKg: 0.2,
    warrantyMonths: 12, warrantyTerms: GADGET_WARRANTY, deliveryBase: 2000,
    related: ["ab-pb20", "ab-eb30", "ab-sw7"],
  },
  {
    model: "AB-PH64", name: "6.5\" smartphone, 64GB, 4G", brand: "Brand B",
    category: "phones", price: 129000, stock: 40,
    plate: [
      { label: "Storage", value: "64 GB" }, { label: "RAM", value: "4 GB" },
      { label: "Battery", value: "5,000 mAh" }, { label: "Warranty", value: "12 mo" },
    ],
    specs: {
      "Screen": "6.5\", 90 Hz", "Storage": "64 GB, microSD up to 512 GB", "RAM": "4 GB",
      "Network": "4G, dual SIM", "Main camera": "13 MP", "Front camera": "8 MP",
      "Battery": "5,000 mAh, 18 W charging", "In the box": "Phone, cable, charger",
    },
    dimensions: { widthCm: 7.6, depthCm: 0.9, heightCm: 16.4 }, weightKg: 0.19,
    warrantyMonths: 12, warrantyTerms: GADGET_WARRANTY, deliveryBase: 2000,
    related: ["ab-pb10", "ab-eb30"],
  },
  {
    model: "AB-PH256", name: "6.8\" smartphone, 256GB, 5G, triple camera", brand: "Brand C",
    category: "phones", price: 749000, stock: 4,
    plate: [
      { label: "Storage", value: "256 GB" }, { label: "RAM", value: "12 GB" },
      { label: "Battery", value: "5,000 mAh" }, { label: "Warranty", value: "12 mo" },
    ],
    specs: {
      "Screen": "6.8\", 120 Hz AMOLED", "Storage": "256 GB", "RAM": "12 GB",
      "Network": "5G, dual SIM + eSIM", "Main camera": "200 MP + 12 MP ultra-wide + 10 MP zoom",
      "Front camera": "12 MP", "Battery": "5,000 mAh, 45 W fast charging", "Water resistance": "IP68",
    },
    dimensions: { widthCm: 7.9, depthCm: 0.9, heightCm: 16.3 }, weightKg: 0.23,
    warrantyMonths: 12, warrantyTerms: GADGET_WARRANTY, deliveryBase: 2000,
    related: ["ab-pb20", "ab-hp40", "ab-sw7"],
  },
  // ── Laptops ──────────────────────────────────────────────
  {
    model: "AB-LT14", name: "14\" laptop, Core i5, 8GB, 512GB SSD", brand: "Brand A",
    category: "laptops", price: 649000, oldPrice: 699000, stock: 9,
    plate: [
      { label: "Screen", value: "14\"" }, { label: "RAM", value: "8 GB" },
      { label: "Storage", value: "512 GB SSD" }, { label: "Warranty", value: "12 mo" },
    ],
    specs: {
      "Processor": "Intel Core i5 (12th gen)", "RAM": "8 GB, upgradable to 16 GB", "Storage": "512 GB SSD",
      "Screen": "14\" Full HD, anti-glare", "Battery": "Up to 9 hours", "Ports": "2× USB-A, USB-C, HDMI",
      "Operating system": "Windows 11 Home",
    },
    dimensions: { widthCm: 32, depthCm: 22, heightCm: 1.8 }, weightKg: 1.4,
    warrantyMonths: 12, warrantyTerms: GADGET_WARRANTY, deliveryBase: 3000,
    related: ["ab-pb20", "ab-hp40"],
  },
  {
    model: "AB-LT15", name: "15.6\" laptop, Celeron, 4GB, 128GB", brand: "Brand B",
    category: "laptops", price: 289000, stock: 15,
    plate: [
      { label: "Screen", value: "15.6\"" }, { label: "RAM", value: "4 GB" },
      { label: "Storage", value: "128 GB SSD" }, { label: "Warranty", value: "12 mo" },
    ],
    specs: {
      "Processor": "Intel Celeron", "RAM": "4 GB", "Storage": "128 GB SSD",
      "Screen": "15.6\" HD", "Battery": "Up to 6 hours", "Ports": "2× USB-A, HDMI, SD card",
      "Operating system": "Windows 11 Home",
    },
    dimensions: { widthCm: 36, depthCm: 24, heightCm: 2 }, weightKg: 1.7,
    warrantyMonths: 12, warrantyTerms: GADGET_WARRANTY, deliveryBase: 3000,
    related: ["ab-pb20"],
  },
  {
    model: "AB-LT16", name: "16\" laptop, Core i7, 16GB, 1TB SSD, graphics card", brand: "Brand C",
    category: "laptops", price: 1389000, stock: 3,
    plate: [
      { label: "Screen", value: "16\"" }, { label: "RAM", value: "16 GB" },
      { label: "Storage", value: "1 TB SSD" }, { label: "Warranty", value: "24 mo" },
    ],
    specs: {
      "Processor": "Intel Core i7 (13th gen)", "Graphics": "Dedicated 6 GB", "RAM": "16 GB", "Storage": "1 TB SSD",
      "Screen": "16\" 2.5K, 165 Hz", "Battery": "Up to 7 hours", "Operating system": "Windows 11 Home",
    },
    dimensions: { widthCm: 36, depthCm: 26, heightCm: 2.3 }, weightKg: 2.3,
    warrantyMonths: 24, warrantyTerms: GADGET_WARRANTY, deliveryBase: 3000,
    related: ["ab-hp40", "ab-pb20"],
  },
  // ── Tablets ──────────────────────────────────────────────
  {
    model: "AB-TB10", name: "10.1\" tablet, 64GB, Wi-Fi + SIM", brand: "Brand A",
    category: "tablets", price: 189000, stock: 12,
    plate: [
      { label: "Screen", value: "10.1\"" }, { label: "Storage", value: "64 GB" },
      { label: "Battery", value: "6,000 mAh" }, { label: "Warranty", value: "12 mo" },
    ],
    specs: {
      "Screen": "10.1\" HD", "Storage": "64 GB, microSD", "RAM": "4 GB", "Network": "Wi-Fi + 4G SIM",
      "Battery": "6,000 mAh", "Cameras": "8 MP rear, 5 MP front",
    },
    dimensions: { widthCm: 24, depthCm: 0.9, heightCm: 16 }, weightKg: 0.5,
    warrantyMonths: 12, warrantyTerms: GADGET_WARRANTY, deliveryBase: 2000,
    related: ["ab-pb10", "ab-eb30"],
  },
  {
    model: "AB-TB11", name: "11\" tablet with keyboard and pen, 128GB", brand: "Brand C",
    category: "tablets", price: 459000, oldPrice: 489000, stock: 6,
    plate: [
      { label: "Screen", value: "11\"" }, { label: "Storage", value: "128 GB" },
      { label: "Battery", value: "8,000 mAh" }, { label: "Warranty", value: "12 mo" },
    ],
    specs: {
      "Screen": "11\" 2K, 90 Hz", "Storage": "128 GB", "RAM": "6 GB", "Network": "Wi-Fi",
      "Battery": "8,000 mAh", "In the box": "Tablet, keyboard cover, pen, charger",
    },
    dimensions: { widthCm: 25, depthCm: 0.7, heightCm: 16.5 }, weightKg: 0.5,
    warrantyMonths: 12, warrantyTerms: GADGET_WARRANTY, deliveryBase: 2000,
    related: ["ab-pb20"],
  },
  {
    model: "AB-TB8K", name: "8\" kids’ tablet with protective case", brand: "Brand B",
    category: "tablets", price: 84000, stock: 22,
    plate: [
      { label: "Screen", value: "8\"" }, { label: "Storage", value: "32 GB" },
      { label: "Battery", value: "4,500 mAh" }, { label: "Warranty", value: "12 mo" },
    ],
    specs: {
      "Screen": "8\" HD", "Storage": "32 GB", "RAM": "2 GB", "Network": "Wi-Fi",
      "Parental controls": "Yes, with time limits", "Case": "Shock-proof foam with handle",
    },
    dimensions: { widthCm: 21, depthCm: 2.5, heightCm: 13 }, weightKg: 0.45,
    warrantyMonths: 12, warrantyTerms: GADGET_WARRANTY, deliveryBase: 2000,
    related: ["ab-pb10"],
  },
  // ── Audio ────────────────────────────────────────────────
  {
    model: "AB-EB30", name: "Wireless earbuds with noise cancelling", brand: "Brand A",
    category: "audio", price: 39000, stock: 50,
    plate: [
      { label: "Battery", value: "30 h" }, { label: "Noise cancelling", value: "Yes" },
      { label: "Warranty", value: "6 mo" },
    ],
    specs: { "Type": "In-ear, true wireless", "Battery": "7 h, 30 h with case", "Bluetooth": "5.3", "Water resistance": "IPX4", "Charging": "USB-C" },
    dimensions: { widthCm: 6, depthCm: 3, heightCm: 5 }, weightKg: 0.05,
    warrantyMonths: 6, warrantyTerms: GADGET_WARRANTY, deliveryBase: 1500,
    related: ["ab-ph128", "ab-pb10"],
  },
  {
    model: "AB-HP40", name: "Over-ear Bluetooth headphones", brand: "Brand C",
    category: "audio", price: 74000, oldPrice: 82000, stock: 11,
    plate: [
      { label: "Battery", value: "40 h" }, { label: "Noise cancelling", value: "Yes" },
      { label: "Warranty", value: "12 mo" },
    ],
    specs: { "Type": "Over-ear, foldable", "Battery": "40 h", "Bluetooth": "5.2, two devices at once", "Wired": "3.5 mm cable included" },
    dimensions: { widthCm: 17, depthCm: 8, heightCm: 19 }, weightKg: 0.26,
    warrantyMonths: 12, warrantyTerms: GADGET_WARRANTY, deliveryBase: 1500,
    related: ["ab-lt14", "ab-ph256"],
  },
  {
    model: "AB-SP20", name: "Portable Bluetooth speaker, 20W", brand: "Brand B",
    category: "audio", price: 46000, stock: 27,
    plate: [
      { label: "Battery", value: "12 h" }, { label: "Output", value: "20 W" },
      { label: "Warranty", value: "12 mo" },
    ],
    specs: { "Output": "20 W", "Battery": "12 h", "Bluetooth": "5.3", "Water resistance": "IPX7", "Extras": "FM radio, USB and memory card playback" },
    dimensions: { widthCm: 20, depthCm: 8, heightCm: 8 }, weightKg: 0.7,
    warrantyMonths: 12, warrantyTerms: GADGET_WARRANTY, deliveryBase: 1500,
    related: ["ab-pb20"],
  },
  // ── Wearables ────────────────────────────────────────────
  {
    model: "AB-SW7", name: "Smartwatch with calls and heart-rate", brand: "Brand A",
    category: "wearables", price: 68000, stock: 16,
    plate: [
      { label: "Battery", value: "7 days" }, { label: "Screen", value: "1.9\"" },
      { label: "Warranty", value: "12 mo" },
    ],
    specs: { "Screen": "1.9\" AMOLED", "Battery": "Up to 7 days", "Calls": "Bluetooth calling", "Health": "Heart rate, SpO2, sleep, steps", "Water resistance": "5 ATM", "Works with": "Android and iPhone" },
    dimensions: { widthCm: 4.5, depthCm: 1.1, heightCm: 5 }, weightKg: 0.04,
    warrantyMonths: 12, warrantyTerms: GADGET_WARRANTY, deliveryBase: 1500,
    related: ["ab-ph128"],
  },
  {
    model: "AB-FB14", name: "Fitness band, 14-day battery", brand: "Brand B",
    category: "wearables", price: 24000, stock: 35,
    plate: [
      { label: "Battery", value: "14 days" }, { label: "Screen", value: "1.5\"" },
      { label: "Warranty", value: "6 mo" },
    ],
    specs: { "Screen": "1.5\" colour", "Battery": "Up to 14 days", "Health": "Heart rate, sleep, steps", "Water resistance": "5 ATM", "Works with": "Android and iPhone" },
    dimensions: { widthCm: 2.2, depthCm: 1, heightCm: 4.4 }, weightKg: 0.03,
    warrantyMonths: 6, warrantyTerms: GADGET_WARRANTY, deliveryBase: 1500,
    related: ["ab-ph64"],
  },
  {
    model: "AB-SW14", name: "Rugged GPS smartwatch", brand: "Brand C",
    category: "wearables", price: 159000, stock: 0,
    plate: [
      { label: "Battery", value: "14 days" }, { label: "Screen", value: "1.4\"" },
      { label: "Warranty", value: "12 mo" },
    ],
    specs: { "Screen": "1.4\" always-on", "Battery": "Up to 14 days, 30 h with GPS", "GPS": "Built in", "Water resistance": "10 ATM", "Works with": "Android and iPhone" },
    dimensions: { widthCm: 4.7, depthCm: 1.4, heightCm: 4.7 }, weightKg: 0.06,
    warrantyMonths: 12, warrantyTerms: GADGET_WARRANTY, deliveryBase: 1500,
    related: ["ab-sw7"],
  },
  // ── Power banks & chargers ───────────────────────────────
  {
    model: "AB-PB20", name: "20,000mAh power bank, fast charging", brand: "Brand A",
    category: "accessories", price: 28000, stock: 60,
    plate: [
      { label: "Capacity", value: "20,000 mAh" }, { label: "Output", value: "22.5 W" },
      { label: "Warranty", value: "6 mo" },
    ],
    specs: { "Capacity": "20,000 mAh", "Output": "22.5 W fast charging", "Ports": "2× USB-A, 1× USB-C", "Charges a phone": "About 4 times", "Display": "Battery % screen" },
    dimensions: { widthCm: 7, depthCm: 2.6, heightCm: 15 }, weightKg: 0.4,
    warrantyMonths: 6, warrantyTerms: GADGET_WARRANTY, deliveryBase: 1500,
    related: ["ab-ph128", "ab-lt14"],
  },
  {
    model: "AB-PB10", name: "10,000mAh slim power bank", brand: "Brand B",
    category: "accessories", price: 14500, stock: 80,
    plate: [
      { label: "Capacity", value: "10,000 mAh" }, { label: "Output", value: "18 W" },
      { label: "Warranty", value: "6 mo" },
    ],
    specs: { "Capacity": "10,000 mAh", "Output": "18 W", "Ports": "USB-A, USB-C", "Charges a phone": "About 2 times" },
    dimensions: { widthCm: 6.8, depthCm: 1.5, heightCm: 14 }, weightKg: 0.22,
    warrantyMonths: 6, warrantyTerms: GADGET_WARRANTY, deliveryBase: 1500,
    related: ["ab-ph64"],
  },
  {
    model: "AB-CH65", name: "65W USB-C charger, 3 ports", brand: "Brand C",
    category: "accessories", price: 32000, stock: 25,
    plate: [
      { label: "Output", value: "65 W" }, { label: "Ports", value: "2× USB-C, 1× USB-A" },
      { label: "Warranty", value: "12 mo" },
    ],
    specs: { "Output": "65 W total", "Ports": "2× USB-C, 1× USB-A", "Charges": "Laptops, tablets and phones", "Plug": "UK 3-pin" },
    dimensions: { widthCm: 5, depthCm: 3, heightCm: 6 }, weightKg: 0.12,
    warrantyMonths: 12, warrantyTerms: GADGET_WARRANTY, deliveryBase: 1500,
    related: ["ab-lt14", "ab-ph256"],
  },
];

function parseSize({ label, value }: { label: string; value: string }) {
  const m = value.replace(/,/g, "").match(/([\d.]+)\s*(.*)/);
  return { label, value: m ? parseFloat(m[1]) : 0, unit: m ? m[2].replace(/^[–-][\d.]+/, "").trim() : "" };
}

export const products: Product[] = seeds.map(({ heavy, deliveryBase = 5000, related = [], ...s }) => {
  const id = slugify(s.model);
  return {
    ...s,
    id,
    slug: `${slugify(s.model)}-${slugify(s.name)}`.slice(0, 80).replace(/-$/, ""),
    currency: "NGN",
    images: [
      { src: null, alt: `${s.brand} ${s.name}, front view` },
      { src: null, alt: `${s.brand} ${s.name}, open or side view` },
      { src: null, alt: `${s.brand} ${s.name}, detail` },
    ],
    deliveryEstimateByZone: delivery(deliveryBase, heavy),
    relatedIds: related,
    size: parseSize(s.plate[0]),
    mock: true as const,
  };
});

export const byId = (id: string) => products.find((p) => p.id === id);
export const bySlug = (slug: string) => products.find((p) => p.slug === slug);
export const inCategory = (c: CategoryId) => products.filter((p) => p.category === c);
/** Real deals only: a product is "on offer" only when it has an oldPrice. */
export const deals = () => products.filter((p) => p.oldPrice && p.stock > 0);
export const FEATURED_ID = "ab-rf345";
