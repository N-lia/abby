"use client";

/**
 * Paystack Inline (v2), TEST MODE ONLY until the client signs off.
 * Public key comes from NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY (pk_test_…); the secret
 * key is only ever read on the server, in app/api/paystack/verify/route.server.ts.
 */
export const PAYSTACK_KEY = process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY || "";

interface PaystackTransaction {
  key: string;
  email: string;
  amount: number;
  currency: "NGN";
  reference: string;
  metadata?: Record<string, unknown>;
  onSuccess: (tx: { reference: string }) => void;
  onCancel: () => void;
  onError?: (e: unknown) => void;
}
type PaystackCtor = new () => { newTransaction: (t: PaystackTransaction) => void };

let loading: Promise<PaystackCtor> | null = null;

export function loadPaystack(): Promise<PaystackCtor> {
  const w = window as unknown as { PaystackPop?: PaystackCtor };
  if (w.PaystackPop) return Promise.resolve(w.PaystackPop);
  loading ??= new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://js.paystack.co/v2/inline.js";
    s.async = true;
    s.onload = () => (w.PaystackPop ? resolve(w.PaystackPop) : reject(new Error("Paystack missing")));
    s.onerror = () => {
      loading = null;
      reject(new Error("Paystack failed to load"));
    };
    document.head.appendChild(s);
  });
  return loading;
}

/**
 * Ask our server to confirm the payment with Paystack. On a static host (the
 * GitHub Pages preview) there is no server, so the order is marked
 * "unverified" and ABBY confirms it from the Paystack dashboard.
 */
export async function verifyPayment(reference: string, expectedNaira: number): Promise<"paid" | "unverified" | "verify-failed"> {
  try {
    const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
    const r = await fetch(`${base}/api/paystack/verify?reference=${encodeURIComponent(reference)}&amount=${expectedNaira * 100}`);
    if (r.status === 404) return "unverified";
    const j = (await r.json()) as { ok?: boolean };
    return j.ok ? "paid" : "verify-failed";
  } catch {
    return "unverified";
  }
}
