import { NextResponse } from "next/server";

/**
 * GET /api/paystack/verify?reference=…&amount=<kobo>
 * Confirms a transaction with Paystack using the SECRET key (server only).
 * Only included when the app runs on a Node server (see pageExtensions in next.config.ts).
 */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const reference = url.searchParams.get("reference");
  const expected = Number(url.searchParams.get("amount"));
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!reference) return NextResponse.json({ ok: false, error: "missing reference" }, { status: 400 });
  if (!secret) return NextResponse.json({ ok: false, error: "PAYSTACK_SECRET_KEY not set" }, { status: 500 });
  if (process.env.NODE_ENV === "production" && secret.startsWith("sk_live_") && process.env.PAYSTACK_ALLOW_LIVE !== "1") {
    return NextResponse.json({ ok: false, error: "live key refused: set PAYSTACK_ALLOW_LIVE=1 after sign-off" }, { status: 500 });
  }

  const r = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
    headers: { Authorization: `Bearer ${secret}` },
    cache: "no-store",
  });
  if (!r.ok) return NextResponse.json({ ok: false, error: `paystack ${r.status}` }, { status: 502 });
  const body = (await r.json()) as { data?: { status?: string; amount?: number; currency?: string } };
  const d = body.data ?? {};
  const ok = d.status === "success" && d.currency === "NGN" && (!expected || d.amount === expected);
  return NextResponse.json({ ok, status: d.status, amount: d.amount });
}
