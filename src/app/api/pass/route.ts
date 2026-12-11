// The Aviora pass. GET: price and, for a signed-in traveller, when their pass ends.
// POST: starts a Paystack checkout and returns its address.
import { NextResponse } from "next/server";
import { passUntil, userFrom } from "@/lib/aiLimit";
import { PASS, passOnSale, startCheckout } from "@/lib/pass";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const user = await userFrom(req);
  return NextResponse.json({ ...PASS, onSale: passOnSale, until: user ? await passUntil(user.id) : null });
}

export async function POST(req: Request) {
  if (!passOnSale) return NextResponse.json({ error: "Passes aren't on sale yet." }, { status: 503 });
  const user = await userFrom(req);
  if (!user) return NextResponse.json({ error: "Sign in first, so the pass is saved to your account." }, { status: 401 });
  const site = (process.env.NEXT_PUBLIC_SITE_URL || new URL(req.url).origin).replace(/\/$/, "");
  // Come back to the chat the traveller paid from. Only these two pages, so the address can't be misused.
  const body = await req.json().catch(() => ({}));
  const back = body?.back === "/ask" ? "/ask" : "/app/ask";
  const url = await startCheckout(user, `${site}${back}`);
  if (!url) return NextResponse.json({ error: "Couldn't open the payment page. Please try again." }, { status: 502 });
  return NextResponse.json({ url });
}
