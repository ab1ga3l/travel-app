import "server-only";
// Daily limits on Aviora, so AI costs stay predictable.
// - Everyone gets a few free uses a day of each feature (chat, trip planner, trip chat).
// - Signed-in travellers with an Aviora pass get many more (see /api/pass).
// - An overall daily ceiling on free use protects the bill if someone floods the site.
// Counts live in Supabase (ai_usage, see supabase/launch-safety.sql), so they survive restarts and
// are shared by every server instance. Without Supabase they fall back to this server's memory.
import { admin } from "@/lib/stories";
import { APP } from "@/lib/site";

export type AiFeature = "chat" | "plan" | "tripchat";

const num = (v: string | undefined, d: number) => (v && Number.isFinite(Number(v)) ? Number(v) : d);

/** Free uses per visitor per day, by feature. */
export const FREE_LIMIT: Record<AiFeature, number> = {
  chat: num(process.env.AGENT_DAILY_LIMIT, APP.freeQuestionsPerDay),
  plan: num(process.env.PLAN_DAILY_LIMIT, 2),
  tripchat: num(process.env.TRIP_CHAT_DAILY_LIMIT, 10),
};
/** Uses per day, by feature, while a traveller has an active Aviora pass (a fair-use ceiling). */
export const PASS_LIMIT: Record<AiFeature, number> = {
  chat: num(process.env.PASS_CHAT_DAILY_LIMIT, 60),
  plan: num(process.env.PASS_PLAN_DAILY_LIMIT, 10),
  tripchat: num(process.env.PASS_TRIP_CHAT_DAILY_LIMIT, 80),
};
/** All free uses of Aviora across the whole site per day. Passes don't count towards it. */
const SITE_CAP = num(process.env.AI_DAILY_CAP, 400);

const local = new Map<string, number>();
async function take(key: string, limit: number): Promise<boolean> {
  if (admin) {
    const { data, error } = await admin.rpc("ai_take", { p_key: key, p_limit: limit });
    if (!error) return data === true;
    console.error("ai_take", error.message);
  }
  const day = new Date().toISOString().slice(0, 10);
  const k = `${day}|${key}`;
  const n = (local.get(k) ?? 0) + 1;
  local.set(k, n);
  if (local.size > 5000) for (const old of local.keys()) if (!old.startsWith(day)) local.delete(old);
  return n <= limit;
}

/** The signed-in user behind a request, from its "Authorization: Bearer <token>" header. */
export async function userFrom(req: Request): Promise<{ id: string; email: string | null } | null> {
  const token = req.headers.get("authorization")?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token || !admin) return null;
  const { data, error } = await admin.auth.getUser(token);
  if (error || !data.user) return null;
  return { id: data.user.id, email: data.user.email ?? null };
}

/** When the user's Aviora pass runs out, or null if they have none running. */
export async function passUntil(userId: string): Promise<string | null> {
  if (!admin) return null;
  const { data } = await admin.from("ai_passes").select("expires_at").eq("user_id", userId)
    .gt("expires_at", new Date().toISOString()).order("expires_at", { ascending: false }).limit(1).maybeSingle();
  return (data as { expires_at: string } | null)?.expires_at ?? null;
}

export type Verdict =
  | { ok: true }
  | { ok: false; status: 429; error: string; reason: "daily" | "pass" | "busy"; signedIn: boolean };

/** Checks and counts one use of an Aviora feature. Call it after the request body is validated. */
export async function allowAi(req: Request, feature: AiFeature, what: string): Promise<Verdict> {
  const user = await userFrom(req);
  if (user && (await passUntil(user.id))) {
    if (await take(`pass:${feature}:${user.id}`, PASS_LIMIT[feature])) return { ok: true };
    return { ok: false, status: 429, reason: "pass", signedIn: true, error: `You've used ${APP.assistant} a lot today, even for a pass. It resets tomorrow.` };
  }
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const who = user ? `u:${user.id}` : `ip:${ip}`;
  const limit = FREE_LIMIT[feature];
  if (!(await take(`free:${feature}:${who}`, limit))) {
    // The phone apps may not point people to a payment outside Apple's and Google's own, so they send
    // "x-tokende-client: app" and get no mention of the pass. A pass bought on the website still works there.
    const inApp = req.headers.get("x-tokende-client") === "app";
    const more = inApp ? "Come back tomorrow." : `Come back tomorrow, or get an ${APP.assistant} pass on the Ask ${APP.assistant} screen for more.`;
    return { ok: false, status: 429, reason: "daily", signedIn: !!user, error: `That's today's ${limit} free ${what}. ${more}` };
  }
  if (!(await take("site:all", SITE_CAP))) {
    return { ok: false, status: 429, reason: "busy", signedIn: !!user, error: `${APP.assistant} is very busy today. Please try again tomorrow.` };
  }
  return { ok: true };
}
