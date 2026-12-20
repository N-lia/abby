import type { Metadata } from "next";
import Link from "next/link";
import { StatePage } from "@/components/StatePage";
import { SearchBox } from "@/components/client";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <StatePage
      code="404"
      title="This page isn’t here"
      actions={
        <>
          <Link className="btn btn-secondary" href="/">Go to the home page</Link>
          <Link className="btn btn-outline" href="/support#contact">Contact us</Link>
        </>
      }
    >
      <p>The link may be old, or the product may have been taken off the shelf. Search for it instead:</p>
      <SearchBox size="lg" />
    </StatePage>
  );
}
