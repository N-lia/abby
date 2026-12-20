import type { Metadata } from "next";
import { CompareView } from "./CompareView";

export const metadata: Metadata = { title: "Compare products", robots: { index: false } };

export default function ComparePage() {
  return (
    <main>
      <CompareView />
    </main>
  );
}
