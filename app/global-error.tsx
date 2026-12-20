"use client";

// Last-resort error page when the root layout itself fails. It can't rely on
// the stylesheet, so it stays plain and readable.
export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <html lang="en-NG">
      <body style={{ fontFamily: "system-ui, sans-serif", padding: "2rem", maxWidth: "36rem" }}>
        <h1>ABBY is having trouble loading</h1>
        <p>Please try again in a moment. Your cart is saved on this device.</p>
        <button type="button" onClick={reset} style={{ minHeight: 44, padding: "0 1.5rem" }}>
          Try again
        </button>
      </body>
    </html>
  );
}
