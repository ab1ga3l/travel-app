// After checkout, Paystack sends the traveller back with ?reference=…; this confirms the payment
// straight away so the pass works at once, even before the webhook arrives.
import { NextResponse } from "next/server";
import { z } from "zod";
import { userFrom } from "@/lib/aiLimit";
import { grantFor, verify } from "@/lib/pass";

export const runtime = "nodejs";
const Body = z.object({ reference: z.string().min(4).max(100).regex(/^[\w.-]+$/) });

export async function POST(req: Request) {
  const user = await userFrom(req);
  if (!user) return NextResponse.json({ error: "Sign in to see your pass." }, { status: 401 });
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Unknown payment." }, { status: 400 });
  const charge = await verify(parsed.data.reference);
  const meta = charge && (typeof charge.metadata === "string" ? null : charge.metadata);
  if (!charge || charge.status !== "success") return NextResponse.json({ error: "The payment isn't confirmed yet. Give it a minute." }, { status: 409 });
  if (meta && meta.user_id && meta.user_id !== user.id) return NextResponse.json({ error: "That payment belongs to another account." }, { status: 403 });
  const until = await grantFor(charge);
  if (!until) return NextResponse.json({ error: "Couldn't start your pass. Please contact us." }, { status: 500 });
  return NextResponse.json({ until });
}
