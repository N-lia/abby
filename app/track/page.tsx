import type { Metadata } from "next";
import { TrackForm } from "./TrackForm";

export const metadata: Metadata = {
  title: "Track an order",
  description: "Check where your ABBY order is with your order number and phone number.",
};

export default function TrackPage() {
  return (
    <main>
      <TrackForm />
    </main>
  );
}
