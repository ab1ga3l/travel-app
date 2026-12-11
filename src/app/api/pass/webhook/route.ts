// Paystack calls this when a payment succeeds. In the Paystack dashboard → Settings → API Keys & Webhooks,
// set the webhook URL to https://<your site>/api/pass/webhook.
import { NextResponse } from "next/server";
import { grantFor, signedByPaystack } from "@/lib/pass";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const raw = await req.text();
  if (!signedByPaystack(raw, req.headers.get("x-paystack-signature"))) return NextResponse.json({ error: "bad signature" }, { status: 401 });
  const event = JSON.parse(raw) as { event?: string; data?: Parameters<typeof grantFor>[0] };
  if (event.event === "charge.success" && event.data) await grantFor(event.data);
  return NextResponse.json({ ok: true });
}
