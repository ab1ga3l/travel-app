// GENERATED from src/lib/tripBuild.ts by scripts/sync-shared.js. Do not edit here.
// Turns the answers from "Guide me" (or the manual form) into a first draft of a trip.
import { countryByCode } from "./countries";
import { EXTRAS } from "./countryExtras";
import { gemsFor } from "./gems";
import { defaultTown, guideFor } from "./places";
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
  const town = defaultTown(country);
  if (town) return placeItems(country, vibes, days, [town.replace(/\b\w/g, (c) => c.toUpperCase())], custom);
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

/** Days split across the places the person named. Uses our local guide for the place when we have one
 *  (named restaurants, sights, activities and shops), else the app's gems and general ideas. */
function placeItems(country: string, vibes: Vibe[], days: number, places: string[], custom?: string): PlanItem[] {
  const low = (s: string) => s.toLowerCase();
  const inPlace = (text: string, p: string) => low(text).includes(low(p));
  const gems = gemsFor(country);
  const things = EXTRAS[country]?.things ?? [];
  const out: PlanItem[] = [];
  const seen = new Set<string>();
  const per = Math.max(1, Math.floor(days / places.length));
  let day = 1;
  const add = (d: number, time: string, title: string, kind: PlanItem["kind"], note?: string, gemId?: string) => out.push({ id: uid(), day: d, time, title, kind, note, gemId });
  places.forEach((p, i) => {
    const span = i === places.length - 1 ? Math.max(1, days - day + 1) : per;
    const guide = guideFor(p);
    add(day, "14:00", i === 0 ? `Arrive in ${p} and check in` : `Travel to ${p} and check in`, i === 0 ? "stay" : "transport");
    if (guide) {
      // Gems in this place first, then the guide's sights; activities; a shop; named places to eat.
      const sights = [
        ...gems.filter((g) => inPlace(g.name, p) || inPlace(g.area, p)).map((g) => ({ title: g.name, note: `${g.area} · ${g.desc}`, gemId: g.id as string | undefined })),
        ...guide.see.map(([n, a, tip]) => ({ title: n, note: `${a} · ${tip}`, gemId: undefined })),
      ].filter((x, k, arr) => arr.findIndex((y) => low(y.title) === low(x.title)) === k);
      const acts = [...(custom?.trim() ? [[`${custom.trim()[0].toUpperCase()}${custom.trim().slice(1)}`, p, "Ask locals or your host for the best spot"] as const] : []), ...guide.do];
      // Never the same place twice ("Forodhani night market" for sights and dinner), matched on the first distinctive word.
      const key = (t: string) => low(t).replace(/^(lunch|dinner|shop):\s*/, "").split(/[^a-zà-ÿ']+/).find((w) => w.length > 3 && !COMMON.has(w)) ?? low(t);
      const pick = <T,>(list: readonly T[], at: { n: number }, title: (x: T) => string): T | undefined => {
        for (let k = 0; k < list.length; k++) {
          const x = list[at.n++ % list.length];
          if (!seen.has(key(title(x)))) { seen.add(key(title(x))); return x; }
        }
        return list.length ? list[at.n++ % list.length] : undefined;
      };
      const si = { n: 0 }, ai = { n: 0 };
      // Lunch spots at lunch, sunset and night spots at dinner (read from the tip).
      const dinnerOnly = (x: readonly string[]) => /dinner|sunset|sundown|night|dusk|evening/i.test(x[2]) && !/lunch/i.test(x[2]);
      const lunchOnly = (x: readonly string[]) => /lunch|breakfast|brunch|coffee|snack/i.test(x[0] + " " + x[2]) && !/dinner/i.test(x[2]);
      const meals = { lunch: guide.eat.filter((x) => !dinnerOnly(x)), dinner: guide.eat.filter((x) => !lunchOnly(x)) };
      const mi = { lunch: { n: 0 }, dinner: { n: 0 } };
      let lastMeal = "";
      const eat = (slot: "lunch" | "dinner") => {
        const list = meals[slot].length ? meals[slot] : guide.eat;
        let x = pick(list, mi[slot], (y) => y[0])!;
        if (x[0] === lastMeal && list.length > 1) x = list[mi[slot].n++ % list.length]; // not the same place twice in a row
        lastMeal = x[0]; return { title: x[0], note: `${x[1]} · ${x[2]}` };
      };
      for (let d = 0; d < span; d++) {
        const dd = day + d;
        if (d === 0) {
          const x = pick(sights, si, (y) => y.title) ?? { title: `Walk around ${p}`, note: undefined, gemId: undefined };
          add(dd, "16:30", x.title, "activity", x.note, x.gemId);
        } else {
          const x = pick(sights, si, (y) => y.title);
          if (x) add(dd, "09:30", x.title, "activity", x.note, x.gemId);
          const l = eat("lunch"); add(dd, "13:00", `Lunch: ${l.title}`, "food", l.note);
          const act = pick(acts, ai, (y) => y[0]);
          if (act) add(dd, "15:30", act[0], "activity", `${act[1]} · ${act[2]}`);
          if (d === Math.min(span - 1, 2) && guide.shop.length) { const sh = guide.shop[(dd + i) % guide.shop.length]; add(dd, "17:30", `Shop: ${sh[0]}`, "activity", `${sh[1]} · ${sh[2]}`); }
        }
        const dn = eat("dinner"); add(dd, "19:30", `Dinner: ${dn.title}`, "food", dn.note);
        if (guide.night?.length && d === span - 1 && span > 1) { const n = guide.night[0]; add(dd, "22:00", n[0], "event", `${n[1]} · ${n[2]}`); }
      }
    } else {
      const ideas = [
        ...gems.filter((g) => inPlace(g.name, p) || inPlace(g.area, p) || (g.alt && inPlace(g.alt, p))).map((g) => ({ title: g.name, gemId: g.id as string | undefined, note: g.area as string | undefined })),
        ...things.filter((t) => inPlace(t.t, p) && (!vibes.length || vibes.includes(t.v))).map((t) => ({ title: t.t, gemId: undefined, note: undefined })),
      ];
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
        add(day + d, d === 0 ? "16:00" : "10:00", idea ? idea.title : generic[g++ % generic.length], "activity", idea?.note, idea?.gemId);
        add(day + d, "19:30", `Dinner in ${p}: ask your host for their favourite local spot`, "food");
      }
    }
    day += span;
  });
  return out.filter((x) => x.day <= days);
}

const COMMON = new Set(["night", "market", "old", "sunset", "local", "city", "national", "park", "museum", "grand", "great", "street", "walking", "tour", "boat", "beach", "restaurant", "house", "centre", "center", "cafe", "café", "coffee", "island", "gardens", "garden", "lake", "river", "trip", "from", "with", "african", "cultural", "village", "food", "lunch", "dinner"]);

export function occasionWord(o: Occasion) {
  return ({ birthday: "Birthday", honeymoon: "Honeymoon", proposal: "Proposal trip", wedding: "Wedding", anniversary: "Anniversary", bachelor: "Last fling", graduation: "Grad trip", festival: "Festival trip", sport: "Match trip", work: "Workation", none: "" } as Record<string, string>)[o] ?? "";
}
