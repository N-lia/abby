import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/product-bits";
import { store } from "@/lib/store";

export const metadata: Metadata = {
  title: "About ABBY",
  description: "Who we are, where the shop is, and how we look after the appliances we sell.",
};

export default function AboutPage() {
  return (
    <main>
      <PageHead title="About ABBY">
        <p>[ABBY’s real story: when and where the shop started, who runs it, and why. Two or three short paragraphs in the owner’s own words.]</p>
      </PageHead>
      <div className="frame cols">
        <figure className="card !p-3">
          <div className="photo aspect-[3/2]">
            <span className="text-sm soft">[Photo of the shop front or showroom floor]</span>
          </div>
          <figcaption className="text-sm soft mt-3 px-2">[Caption: the shop at {store.address}]</figcaption>
        </figure>
        <div className="card grid gap-5 content-start text-md">
          <p><strong>What we promise.</strong> Clear prices in naira, a written warranty on everything we sell, and delivery costs you can see before you pay.</p>
          <p><strong>Where to find us.</strong> {store.address}. Open {store.hours}.</p>
          <p className="flex flex-wrap gap-3">
            <Link className="btn btn-secondary" href="/">Shop now</Link>
            <a className="btn btn-outline" href={`https://wa.me/${store.whatsapp}`}>WhatsApp us</a>
          </p>
        </div>
      </div>
    </main>
  );
}
