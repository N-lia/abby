import type { Metadata } from "next";
import { StatePage } from "@/components/StatePage";
import { store } from "@/lib/store";

export const metadata: Metadata = { title: "You’re offline", robots: { index: false } };

export default function Offline() {
  return (
    <StatePage title="You’re offline" actions={<a className="btn btn-secondary" href="">Try again</a>}>
      <p>We can’t reach the internet right now. Your cart is saved on this phone, so nothing is lost.</p>
      <p>
        When you’re back online, try again. To order now, call <a className="link" href={store.phoneHref}>{store.phone}</a>.
      </p>
    </StatePage>
  );
}
