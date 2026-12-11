// Aviora in the trip chat: reads the message (and any TikTok / YouTube links in it), replies, and
// suggests itinerary items for the app to add to the plan. Uses Claude structured outputs.
import { NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import { allowAi } from "@/lib/aiLimit";
import { nameOf } from "@/lib/world";

export const runtime = "nodejs";
export const maxDuration = 120;

const Body = z.object({
  message: z.string().min(1).max(2000),
  from: z.string().max(60).default("A traveller"),
  trip: z.object({
    name: z.string().max(100),
    country: z.string().regex(/^[A-Z]{2}$/),
    start: z.string().max(10).optional(),
    end: z.string().max(10).optional(),
    days: z.number().int().min(1).max(30),
    currency: z.string().regex(/^[A-Z]{3}$/),
    budgetPerPerson: z.number().min(0),
    people: z.number().int().min(1).max(50),
    plan: z.array(z.object({ day: z.number().int(), time: z.string().optional(), title: z.string().max(140) })).max(150),
  }),
  recent: z.array(z.object({ from: z.string().max(60), text: z.string().max(2000) })).max(12).default([]),
});

const Reply = z.object({
  reply: z.string().describe("Your chat reply: short, friendly, practical. Say what you added and why."),
  add: z.array(z.object({
    day: z.number().int().describe("Which day of the trip, starting at 1"),
    time: z.string().describe("HH:MM 24h, or empty"),
    title: z.string().describe("The real name of the place or activity"),
    kind: z.enum(["activity", "stay", "flight", "transport", "food", "event", "note"]),
    note: z.string().describe("One practical detail: area, how to book, best time, or the source video"),
    cost: z.number().describe("Estimated cost per person in the trip currency, 0 if free or unknown"),
  })).describe("Items to add to the itinerary. Empty if nothing should be added."),
});

/** What a TikTok or YouTube link is about, from the platforms' public oEmbed endpoints. */
async function describeLink(url: string): Promise<string> {
  const api = /tiktok\.com/.test(url) ? `https://www.tiktok.com/oembed?url=${encodeURIComponent(url)}`
    : /youtube\.com|youtu\.be/.test(url) ? `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(url)}` : null;
  if (!api) return `${url} (link; content not available)`;
  try {
    const r = await fetch(api, { signal: AbortSignal.timeout(6000) });
    if (!r.ok) return `${url} (couldn't open the video details)`;
    const j = (await r.json()) as { title?: string; author_name?: string };
    return `${url} — video by ${j.author_name ?? "unknown"}: "${(j.title ?? "").slice(0, 600)}"`;
  } catch { return `${url} (couldn't open the video details)`; }
}

export async function POST(req: Request) {
  if (!process.env.ANTHROPIC_API_KEY) return NextResponse.json({ error: "Aviora is getting ready and will join your trip chat very soon." }, { status: 503 });
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Couldn't read that message." }, { status: 400 });
  const b = parsed.data;
  const gate = await allowAi(req, "tripchat", "trip chat replies");
  if (!gate.ok) return NextResponse.json({ error: gate.error, limit: gate.reason, signedIn: gate.signedIn }, { status: gate.status });
  const links = Array.from(new Set(b.message.match(/https?:\/\/\S+/g) ?? [])).slice(0, 3);
  const linkInfo = (await Promise.all(links.map(describeLink))).join("\n");

  try {
    const client = new Anthropic();
    const res = await client.beta.messages.parse({
      model: "claude-opus-5-5",
      max_tokens: 8000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "low", format: betaZodOutputFormat(Reply) },
      system: `You are Aviora, the travel companion inside a group trip chat in an Africa-first travel app.
- Help the group plan. When someone shares a TikTok or video link or asks for ideas, pull out the real places or activities and add them to the itinerary on sensible days and times, avoiding clashes with what's already planned.
- Only add places that are really in or near the trip's destination. If a video is about somewhere else, say so and add nothing.
- Never invent prices, opening hours or visa rules you can't stand behind; give estimates as estimates.
- Keep replies short (1–3 sentences) and warm.`,
      messages: [{
        role: "user",
        content: `Trip: ${b.trip.name} in ${nameOf(b.trip.country)}, ${b.trip.days} days${b.trip.start ? ` from ${b.trip.start}` : ""}, ${b.trip.people} people, budget ${b.trip.currency} ${b.trip.budgetPerPerson} each.
Already planned:
${b.trip.plan.map((p) => `Day ${p.day}${p.time ? ` ${p.time}` : ""}: ${p.title}`).join("\n") || "(nothing yet)"}

Recent chat:
${b.recent.map((m) => `${m.from}: ${m.text}`).join("\n") || "(none)"}

${b.from} just wrote:
<message>
${b.message}
</message>
${linkInfo ? `\nLinks in the message:\n${linkInfo}` : ""}`,
      }],
    });
    if (res.stop_reason === "refusal" || !res.parsed_output) return NextResponse.json({ error: "Aviora couldn't help with that one." }, { status: 422 });
    return NextResponse.json(res.parsed_output);
  } catch (e) {
    console.error("trip-chat", e instanceof Anthropic.APIError ? `${e.status} ${e.message}` : e);
    return NextResponse.json({ error: "Aviora couldn't reply right now. Try again in a moment." }, { status: 502 });
  }
}
