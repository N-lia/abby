import type { Metadata } from "next";
import Link from "next/link";
import { products, zones } from "@/data/products";
import { HelpStrip, PageHead } from "@/components/product-bits";
import { formatPrice, store } from "@/lib/store";

export const metadata: Metadata = {
  title: "Help and support",
  description: "Delivery areas and costs, returns, warranty claims, answers to common questions, and how to reach ABBY.",
};

const faqs: [string, React.ReactNode][] = [
  ["Do you install air conditioners?", <>Installation is booked separately with an engineer we trust. Ask on WhatsApp for a quote with your order. [Confirm price and process.]</>],
  ["Do I need a stabiliser?", <>For fridges, freezers and TVs we strongly recommend one. Power-surge damage isn’t covered by the warranty unless the appliance was on a stabiliser.</>],
  ["Can I pay on delivery?", <>Yes, in Lagos. You can pay by transfer or card when it arrives. Outside Lagos, pay through Paystack at checkout. [Confirm.]</>],
  ["Are the products new and original?", <>Yes. Everything is new, sealed and bought from the brand or its official distributor. [Confirm wording with ABBY.]</>],
  ["Can I change or cancel my order?", <>Yes, until it is dispatched. Call or WhatsApp us with your order number.</>],
  ["Will you take my old appliance?", <>[Answer needed from ABBY: trade-in or disposal service, if any.]</>],
];

export default function SupportPage() {
  const rows = zones.map((z) => {
    const all = products.map((p) => p.deliveryEstimateByZone[z.id]);
    return { ...z, min: Math.min(...all.map((e) => e.fee)), max: Math.max(...all.map((e) => e.fee)), d0: Math.min(...all.map((e) => e.days[0])), d1: Math.max(...all.map((e) => e.days[1])) };
  });
  return (
    <main>
      <PageHead title="Help and support">
        <p>The quickest way to reach us is WhatsApp. For anything about an existing order, have your order number ready (it starts with AB-).</p>
      </PageHead>

      <nav aria-label="On this page" className="frame mb-6">
        <ul className="scroll-row sm:flex-wrap sm:overflow-visible gap-2">
          {[["delivery", "Delivery"], ["returns", "Returns"], ["warranty", "Warranty claims"], ["questions", "Questions"], ["contact", "Contact"]].map(([id, l]) => (
            <li key={id}><a className="chip" href={`#${id}`}>{l}</a></li>
          ))}
        </ul>
      </nav>

      <div className="frame grid gap-4 lg:grid-cols-2 items-start">

      <section id="delivery" className="card grid gap-4 content-start lg:col-span-2" aria-labelledby="h-del">
        <h2 id="h-del" className="text-xl">Delivery areas and costs</h2>
        <div className="grid gap-4">
          <table className="data">
            <caption className="sr-only">Delivery by area</caption>
            <thead><tr><th scope="col">Area</th><th scope="col">Arrives in</th><th scope="col">Fee</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <th scope="row">{r.name}</th>
                  <td className="num">{r.d0}–{r.d1} working days</td>
                  <td className="num">{formatPrice(r.min)} to {formatPrice(r.max)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="soft">The exact fee depends on your largest item and is shown on every product and in your cart before you pay. Big appliances are carried inside, unpacked and switched on. Collecting from the shop is free. [Confirm all rates and promises.]</p>
        </div>
      </section>

      <section id="returns" className="card grid gap-4 content-start" aria-labelledby="h-ret">
        <h2 id="h-ret" className="text-xl">Returns</h2>
        <div className="grid gap-4 text-md">
          <p>If something arrives damaged or isn’t what you ordered, refuse it at the door, or tell us within <strong>[48 hours]</strong> and we replace it at no cost.</p>
          <p>Changed your mind? Unopened items can be returned within <strong>[7 days]</strong>. You pay the return delivery. [Confirm the full returns policy with ABBY.]</p>
        </div>
      </section>

      <section id="warranty" className="card grid gap-4 content-start" aria-labelledby="h-war">
        <h2 id="h-war" className="text-xl">Warranty claims</h2>
        <div className="grid gap-4 text-md">
          <p>Every product lists its warranty length on its page. You claim it with ABBY, not the manufacturer.</p>
          <ol className="grid gap-2 list-decimal pl-5">
            <li>Send your order number, a photo of the rating plate (it shows the serial number) and a short description of the fault on WhatsApp.</li>
            <li>We book an engineer visit or a collection within <strong>[2 working days]</strong>.</li>
            <li>We repair it, or replace it if it can’t be repaired.</li>
          </ol>
          <p>You can also <Link className="link" href="/account#warranty">register a product</Link> to make claims faster.</p>
        </div>
      </section>

      <section id="questions" className="card grid gap-4 content-start lg:col-span-2" aria-labelledby="h-faq">
        <h2 id="h-faq" className="text-xl">Questions and answers</h2>
        <div className="grid">
          {faqs.map(([q, a]) => (
            <details key={q} className="group bg-canvas rounded-inner px-4 py-1 mb-2">
              <summary className="cursor-pointer text-md strong min-h-[var(--tap)] flex items-center justify-between gap-4 list-none">
                {q}
                <span aria-hidden="true" className="grid place-items-center size-8 shrink-0 rounded-pill bg-mint text-brand transition-transform duration-[var(--dur-fast)] group-open:rotate-45 text-xl leading-none">+</span>
              </summary>
              <p className="pb-3 soft">{a}</p>
            </details>
          ))}
        </div>
      </section>

      <section id="contact" className="card grid gap-4 content-start" aria-labelledby="h-con">
        <h2 id="h-con" className="text-xl">Contact</h2>
        <dl className="grid sm:grid-cols-2 gap-x-6 gap-y-5 text-md">
          <div><dt className="text-sm soft">WhatsApp</dt><dd className="mt-1"><a className="btn btn-primary btn-sm" href={`https://wa.me/${store.whatsapp}`}>{store.whatsappDisplay}</a></dd></div>
          <div><dt className="text-sm soft">Phone</dt><dd className="mt-1"><a className="btn btn-outline btn-sm" href={store.phoneHref}>{store.phone}</a></dd></div>
          <div><dt className="text-sm soft">Email</dt><dd className="mt-1"><a className="btn btn-outline btn-sm" href={`mailto:${store.email}`}>{store.email}</a></dd></div>
          <div><dt className="text-sm soft">Shop</dt><dd>{store.address}<br />{store.hours}</dd></div>
        </dl>
      </section>

      <section id="privacy" className="card grid gap-4 content-start" aria-labelledby="h-priv">
        <h2 id="h-priv" className="text-xl">Privacy</h2>
        <p className="soft">We use your details only to deliver your order and handle warranty claims. Card payments go through Paystack; we never see card numbers. [Full privacy policy to be supplied by ABBY.]</p>
      </section>
      </div>
      <HelpStrip title="Can’t find the answer? Ask us." text="WhatsApp is the quickest way to reach a person. Have your order number ready if it’s about an order." />
    </main>
  );
}
