/**
 * Store facts. Every bracketed value is a PLACEHOLDER the client must supply.
 * Nothing here is invented; components print these strings as-is.
 */
export const store = {
  name: "ABBY",
  legalName: "[ABBY legal/registered business name]",
  phone: "[phone number]",
  phoneHref: "tel:+234XXXXXXXXXX",
  /** International format, digits only, for wa.me links. */
  whatsapp: "234XXXXXXXXXX",
  whatsappDisplay: "[WhatsApp number]",
  email: "[support email]",
  address: "[store street address], [area], [city]",
  hours: "[opening hours, e.g. Mon–Sat 9am–7pm]",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "https://abby.example",
} as const;

export const naira = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 0,
});

export function formatPrice(n: number) {
  return naira.format(n).replace("NGN", "₦").replace(/\s/g, "");
}

export function waLink(text: string) {
  return `https://wa.me/${store.whatsapp}?text=${encodeURIComponent(text)}`;
}
