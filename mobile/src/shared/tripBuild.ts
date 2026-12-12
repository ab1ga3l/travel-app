// GENERATED from src/lib/tripBuild.ts by scripts/sync-shared.js. Do not edit here.
// Turns the answers from "Guide me" (or the manual form) into a first draft of a trip.
import { countryByCode } from "./countries";
import { EXTRAS } from "./countryExtras";
import { gemsFor } from "./gems";
import type { Occasion, Vibe } from "./site";
import type { Profile } from "./types";
import { makeCode, type Member, type PlanItem, type TripDoc } from "./tripTypes";
import { nameOf } from "./world";

export interface TripAnswers {
  name?: string;
  country: string;
  vibes: Vibe[];
  occasion: Occasion;
  company: TripDoc["company"];
  people: number;
  start?: string;
  end?: string;
  month?: number;
  budgetPerPerson: number;
  currency: string;
  friends?: string[];
  /** Trip length when there are no dates yet. */
  days?: number;
  /** A vibe the person typed themselves, e.g. "jazz bars". */
  customVibe?: string;
  /** Towns or areas the person named, e.g. ["Malindi", "Watamu"]. The plan stays in these. */
  places?: string[];
}

const uid = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2));

export function tripDays(a: { start?: string; end?: string; days?: number }) {
  if (a.start && a.end) return Math.max(1, Math.min(30, Math.round((Date.parse(a.end) - Date.parse(a.start)) / 864e5) + 1));
  return a.days ? Math.max(1, Math.min(30, a.days)) : 5;
}

/** A starter plan: the gems and things to do that match the trip's vibes, spread across the days.
 *  When the person named places, the plan stays in them: days are split between the places,
 *  and only gems and ideas from those places are used. */
export function suggestItems(country: string, vibes: Vibe[], days: number, places: string[] = [], custom?: string): PlanItem[] {
  if (places.length) return placeItems(country, vibes, days, places, custom);
  // Anywhere we don't have a guide for still gets a starter plan, around the capital or the country.
  const fallback = () => placeItems(country, vibes, days, [countryByCode(country)?.capital ?? nameOf(country)], custom);
  const gems = gemsFor(country).filter((g) => !vibes.length || g.vibes.some((v) => vibes.includes(v)));
  const things = (EXTRAS[country]?.things ?? []).filter((t) => !vibes.length || vibes.includes(t.v));
  const picks: Omit<PlanItem, "id" | "day">[] = [
    ...gems.map((g) => ({ title: g.name, kind: "activity" as const, gemId: g.id, note: g.area })),
    ...things.map((t) => ({ title: t.t, kind: "activity" as const })),
  ].slice(0, days * 2);
  if (!picks.length) return fallback();
  return picks.map((p, i) => ({ ...p, id: uid(), day: (i % days) + 1, time: i < days ? "10:00" : "16:00" }));
}

export function buildTrip(a: TripAnswers, profile: Profile, ownerUserId?: string): TripDoc {
  const owner: Member = { id: uid(), name: profile.name || "You", passport: profile.passport, role: "owner", userId: ownerUserId };
  const friends: Member[] = (a.friends ?? []).filter(Boolean).map((n) => ({ id: uid(), name: n, passport: profile.passport, role: "member" }));
  const c = countryByCode(a.country);
  const now = new Date().toISOString();
  return {
    id: uid(),
    code: makeCode(),
    name: a.name?.trim() || `${a.occasion !== "none" ? occasionWord(a.occasion) + " in " : ""}${c?.name ?? nameOf(a.country)}`,
    country: a.country,
    start: a.start || undefined,
    end: a.end || undefined,
    month: a.month,
    days: a.days,
    customVibe: a.customVibe?.trim() || undefined,
    vibes: a.vibes,
    occasion: a.occasion,
    company: a.company,
    budgetPerPerson: a.budgetPerPerson,
    currency: a.currency,
    members: [owner, ...friends],
    items: suggestItems(a.country, a.vibes, tripDays(a), a.places, a.customVibe),
    places: a.places?.length ? a.places : undefined,
    checklist: {},
    pot: { target: Math.round(a.budgetPerPerson * Math.max(1, a.people)), contributions: [], spends: [] },
    expenses: [],
    proposals: [],
    safety: { checkIns: [] },
    createdAt: now,
    updatedAt: now,
  };
}

/** Days split across the places the person named, using only gems and ideas from those places. */
function placeItems(country: string, vibes: Vibe[], days: number, places: string[], custom?: string): PlanItem[] {
  const low = (s: string) => s.toLowerCase();
  const inPlace = (text: string, p: string) => low(text).includes(low(p));
  const gems = gemsFor(country);
  const things = EXTRAS[country]?.things ?? [];
  const out: PlanItem[] = [];
  const per = Math.max(1, Math.floor(days / places.length));
  let day = 1;
  places.forEach((p, i) => {
    const span = i === places.length - 1 ? Math.max(1, days - day + 1) : per;
    const ideas = [
      ...gems.filter((g) => inPlace(g.name, p) || inPlace(g.area, p) || (g.alt && inPlace(g.alt, p))).map((g) => ({ title: g.name, gemId: g.id as string | undefined, note: g.area as string | undefined })),
      ...things.filter((t) => inPlace(t.t, p) && (!vibes.length || vibes.includes(t.v))).map((t) => ({ title: t.t, gemId: undefined, note: undefined })),
    ];
    out.push({ id: uid(), day, time: "14:00", title: i === 0 ? `Arrive in ${p} and check in` : `Travel to ${p} and check in`, kind: i === 0 ? "stay" : "transport" });
    // Ideas for days without a specific gem, in a sensible order
    const generic = [
      `Explore ${p}: the sights, the food and the markets`,
      ...(custom?.trim() ? [`${custom.trim()[0].toUpperCase()}${custom.trim().slice(1)} in ${p}`] : []),
      `A local food tour or cooking class in ${p}`,
      `Day trip from ${p}: ask locals for their favourite spot nearby`,
      `Slow morning, then sunset drinks in ${p}`,
    ];
    let g = 0;
    for (let d = 0; d < span; d++) {
      const idea = ideas[d];
      const time = d === 0 ? "16:00" : "10:00"; // the first day starts after you arrive
      out.push(idea
        ? { id: uid(), day: day + d, time, title: idea.title, kind: "activity", gemId: idea.gemId, note: idea.note }
        : { id: uid(), day: day + d, time, title: generic[g++ % generic.length], kind: "activity" });
      out.push({ id: uid(), day: day + d, time: "19:30", title: `Dinner in ${p}`, kind: "food" });
    }
    day += span;
  });
  return out.filter((x) => x.day <= days);
}

export function occasionWord(o: Occasion) {
  return ({ birthday: "Birthday", honeymoon: "Honeymoon", proposal: "Proposal trip", wedding: "Wedding", anniversary: "Anniversary", bachelor: "Last fling", graduation: "Grad trip", festival: "Festival trip", sport: "Match trip", work: "Workation", none: "" } as Record<string, string>)[o] ?? "";
}
