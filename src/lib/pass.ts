import "server-only";
// The Aviora pass: pay once to use Aviora much more for a few days. Payments go through Paystack,
// which takes M-Pesa and cards in Kenya (https://paystack.com). The pass is tied to the account, so
// one bought on the website also works in the phone apps.
import { createHmac, timingSafeEqual } from "node:crypto";
import { admin } from "@/lib/stories";
import { passUntil } from "@/lib/aiLimit";

const SECRET = process.env.PAYSTACK_SECRET_KEY;
export const PASS = {
  /** Price in the currency's main unit, e.g. 300 = KES 300. */
  price: Number(process.env.AVIORA_PASS_PRICE || 300),
  currency: (process.env.AVIORA_PASS_CURRENCY || "KES").toUpperCase(),
  days: Number(process.env.AVIORA_PASS_DAYS || 7),
};
export const passOnSale = Boolean(SECRET && admin);

/** Paystack counts money in the smallest unit (cents), so KES 300 is 30000. */
const subunits = (amount: number) => Math.round(amount * 100);

async function paystack<T>(path: string, init?: RequestInit): Promise<T | null> {
  if (!SECRET) return null;
  const r = await fetch(`https://api.paystack.co${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${SECRET}`, "Content-Type": "application/json" },
    signal: AbortSignal.timeout(15000),
  });
  const j = (await r.json().catch(() => null)) as { status?: boolean; data?: T; message?: string } | null;
  if (!r.ok || !j?.status) { console.error("Paystack", path, r.status, j?.message); return null; }
  return j.data ?? null;
}

/** Starts a Paystack checkout for one pass and returns the page to send the traveller to. */
export async function startCheckout(user: { id: string; email: string | null }, returnTo: string): Promise<string | null> {
  // Paystack needs an email for the receipt. Travellers who signed in by phone have none, so they get a
  // placeholder address and no emailed receipt.
  const email = user.email || `${user.id}@no-email.tokende.app`;
  const data = await paystack<{ authorization_url: string }>("/transaction/initialize", {
    method: "POST",
    body: JSON.stringify({
      email, amount: subunits(PASS.price), currency: PASS.currency, callback_url: returnTo,
      metadata: { kind: "aviora_pass", user_id: user.id, days: PASS.days },
    }),
  });
  return data?.authorization_url ?? null;
}

interface Charge { reference: string; status: string; amount: number; currency: string; metadata?: { kind?: string; user_id?: string } | string | null }

/** Gives the pass for a successful payment, once per payment. Returns when the pass now ends. */
export async function grantFor(charge: Charge): Promise<string | null> {
  const meta = typeof charge.metadata === "string" ? safeJson(charge.metadata) : charge.metadata;
  if (!admin || charge.status !== "success" || meta?.kind !== "aviora_pass" || !meta.user_id) return null;
  if (charge.currency !== PASS.currency || charge.amount < subunits(PASS.price)) {
    console.error("Aviora pass: payment doesn't match the price", charge.reference, charge.amount, charge.currency);
    return null;
  }
  const { data: done } = await admin.from("ai_passes").select("expires_at").eq("reference", charge.reference).maybeSingle();
  if (done) return (done as { expires_at: string }).expires_at;
  // A new pass starts when the current one ends, so buying early never loses days.
  const current = await passUntil(meta.user_id);
  const from = Math.max(Date.now(), current ? Date.parse(current) : 0);
  const expires = new Date(from + PASS.days * 86400000).toISOString();
  const { error } = await admin.from("ai_passes").upsert(
    { reference: charge.reference, user_id: meta.user_id, amount: charge.amount, currency: charge.currency, expires_at: expires },
    { onConflict: "reference", ignoreDuplicates: true },
  );
  if (error) { console.error("Aviora pass", error.message); return null; }
  return passUntil(meta.user_id);
}

/** Asks Paystack about a payment (used when the traveller comes back from checkout). */
export async function verify(reference: string): Promise<Charge | null> {
  return paystack<Charge>(`/transaction/verify/${encodeURIComponent(reference)}`);
}

/** Checks that a webhook really came from Paystack. */
export function signedByPaystack(raw: string, signature: string | null): boolean {
  if (!SECRET || !signature) return false;
  const want = Buffer.from(createHmac("sha512", SECRET).update(raw).digest("hex"));
  const got = Buffer.from(signature);
  return want.length === got.length && timingSafeEqual(want, got);
}

function safeJson(s: string): { kind?: string; user_id?: string } | null {
  try { return JSON.parse(s); } catch { return null; }
}
