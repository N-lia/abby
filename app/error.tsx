"use client";

import Link from "next/link";
import { useEffect } from "react";
import { StatePage } from "@/components/StatePage";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <StatePage
      title="Something went wrong on our side"
      actions={
        <>
          <button type="button" className="btn btn-secondary" onClick={reset}>Try again</button>
          <Link className="btn btn-outline" href="/">Go to the home page</Link>
        </>
      }
    >
      <p>This page didn’t load properly. Your cart is safe. Try again, or contact us if it keeps happening.</p>
      {error.digest && <p className="text-sm num">Reference: {error.digest}</p>}
    </StatePage>
  );
}
