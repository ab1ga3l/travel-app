// GENERATED from src/lib/tripBuild.ts by scripts/sync-shared.js. Do not edit here.
// Turns the answers from "Guide me" (or the manual form) into a first draft of a trip.
import { countryByCode } from "./countries";
import { EXTRAS } from "./countryExtras";
import { gemsFor } from "./gems";
import { costOf, nightsOf, pickStays, type CostKind, type EatStyle } from "./budget";
import { defaultTown, deliveryApps, guideFor } from "./places";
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
  /** How they like to eat. */
  eat?: EatStyle;
  /** Whether the budget is per person (default) or for the whole group. */
  budgetFor?: "each" | "group";
  /** Live exchange rates, when loaded. */
  rates?: Record<string, number> | null;
}

const uid = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2));

export function tripDays(a: { start?: string; end?: string; days?: number }) {
  if (a.start && a.end) return Math.max(1, Math.min(30, Math.round((Date.parse(a.end) - Date.parse(a.start)) / 864e5) + 1));
  return a.days ? Math.max(1, Math.min(30, a.days)) : 5;
}

/** A starter plan: the gems and things to do that match the trip's vibes, spread across the days.
 *  When the person named places, the plan stays in them: days are split between the places,
 *  and only gems and ideas from those places are used. */
export function suggestItems(country: string, vibes: Vibe[], days: number, places: string[] = [], custom?: string, o: PlanOpts = {}): PlanItem[] {
  if (places.length) return placeItems(country, vibes, days, places, custom, o);
  const town = defaultTown(country);
  if (town) return placeItems(country, vibes, days, [town.replace(/\b\w/g, (c: string) => c.toUpperCase())], custom, o);
  // Anywhere we don't have a guide for still gets a starter plan, around the capital or the country.
  const fallback = () => placeItems(country, vibes, days, [countryByCode(country)?.capital ?? nameOf(country)], custom, o);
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
  const people = Math.max(1, a.people);
  const each = a.budgetFor === "group" ? Math.round(a.budgetPerPerson / people) : a.budgetPerPerson;
  const n = tripDays(a);
  const where = a.places?.length ? a.places : [defaultTown(a.country) ?? c?.capital ?? nameOf(a.country)];
  const items = suggestItems(a.country, a.vibes, n, a.places, a.customVibe, { eat: a.eat, cur: a.currency, rates: a.rates, occasion: a.occasion });
  // Everything but the stay, per person: the plan's costs, breakfasts and getting around
  const other = items.reduce((x, i) => x + (i.cost ?? 0), 0) + n * (costOf("around", a.country, a.currency, a.rates) + costOf("lunch", a.country, a.currency, a.rates) * 0.5);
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
    budgetPerPerson: each,
    budgetFor: a.budgetFor,
    people,
    eat: a.eat,
    currency: a.currency,
    members: [owner, ...friends],
    items,
    stays: staysFor(where, a, n, people, each, profile, owner.id, other),
    places: a.places?.length ? a.places : undefined,
    checklist: {},
    pot: { target: Math.round(each * people), contributions: [], spends: [] },
    expenses: [],
    proposals: [],
    safety: { checkIns: [] },
    createdAt: now,
    updatedAt: now,
  };
}

/** Places to stay in each town, for the nights spent there, that fit the budget. */
function staysFor(where: string[], a: TripAnswers, days: number, people: number, each: number, profile: Profile, by: string, other: number) {
  // What's left for stays after everything else, keeping a little spare; never less than a quarter of the budget
  const forStays = each ? Math.max(each * 0.25, each * 0.95 - other) : undefined;
  const per = Math.max(1, Math.floor(days / where.length));
  let from = 0;
  return where.flatMap((p, i) => {
    const span = i === where.length - 1 ? days - from : per;
    const start = a.start ? addDays(a.start, from) : undefined;
    const end = a.start ? addDays(a.start, Math.min(days - 1, from + span)) : undefined;
    from += span;
    const g = guideFor(p);
    // The budget for this town is its share of the nights
    const share = each * (nightsOf(span) / nightsOf(days));
    return g ? pickStays(g.stays, { place: p, country: nameOf(a.country), days: span, people, budgetPerPerson: share, stayBudget: forStays != null ? forStays * (nightsOf(span) / nightsOf(days)) : undefined, cur: a.currency, style: profile.budget, start, end, rates: a.rates, by })
      .slice(0, where.length > 1 ? 2 : 3) : [];
  });
}
const addDays = (iso: string, n: number) => { const d = new Date(iso + "T12:00:00"); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };

/** What the plan needs to price things and choose restaurants. */
export interface PlanOpts { eat?: EatStyle; cur?: string; rates?: Record<string, number> | null; occasion?: Occasion }

/** Days split across the places the person named. Uses our local guide for the place when we have one
 *  (named restaurants, sights, activities, shops and delivery apps), else the app's gems and general ideas.
 *  Every item carries a rough cost per person; dinners come with a second choice (local or fancy). */
function placeItems(country: string, vibes: Vibe[], days: number, places: string[], custom?: string, o: PlanOpts = {}): PlanItem[] {
  const low = (s: string) => s.toLowerCase();
  const inPlace = (text: string, p: string) => low(text).includes(low(p));
  const gems = gemsFor(country);
  const things = EXTRAS[country]?.things ?? [];
  const cur = o.cur ?? "USD";
  const price = (k: CostKind) => costOf(k, country, cur, o.rates);
  const style = o.eat ?? "mix";
  const apps = deliveryApps(country);
  const out: PlanItem[] = [];
  const seen = new Set<string>();
  const per = Math.max(1, Math.floor(days / places.length));
  let day = 1;
  const add = (d: number, time: string, title: string, kind: PlanItem["kind"], note?: string, extra: Partial<PlanItem> = {}) => out.push({ id: uid(), day: d, time, title, kind, note, ...extra });
  // Which nights are the fancy ones: every night when treating yourselves, about one in three for a mix (always the last night).
  const fancyNight = (dd: number) => style === "treat" ? true : style === "mix" ? dd === days || dd % 3 === 2 : false;
  const orderIn = (dd: number, p: string) => add(dd, "13:00", apps.length ? `Order in: ${apps.join(" or ")}` : "Order in or eat at your stay", "food",
    apps.length ? `Delivers to most hotels and Airbnbs in ${p}; pay by card or mobile money in the app` : `Ask reception or your host which local spots deliver; many take orders on WhatsApp`, { cost: price("orderIn") });

  places.forEach((p, i) => {
    const span = i === places.length - 1 ? Math.max(1, days - day + 1) : per;
    const guide = guideFor(p);
    add(day, "14:00", i === 0 ? `Arrive in ${p} and check in` : `Travel to ${p} and check in`, i === 0 ? "stay" : "transport",
      i === 0 ? "See where to stay below, with prices for your nights" : undefined);
    // A slow day at your stay on longer visits: the middle day when there are 4 or more here.
    const slow = span >= 4 ? Math.floor(span / 2) : -1;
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
      const meals = { lunch: guide.local.filter((x) => !dinnerOnly(x)), dinner: guide.local.filter((x) => !lunchOnly(x)), fancy: guide.fancy };
      const mi = { lunch: { n: 0 }, dinner: { n: 0 }, fancy: { n: 0 } };
      let lastMeal = "";
      const eat = (slot: "lunch" | "dinner" | "fancy") => {
        const list = meals[slot].length ? meals[slot] : slot === "fancy" ? [] : guide.local;
        if (!list.length) return undefined;
        let x = pick(list, mi[slot], (y) => y[0])!;
        if (x[0] === lastMeal && list.length > 1) x = list[mi[slot].n++ % list.length]; // not the same place twice in a row
        lastMeal = x[0];
        return { title: x[0], note: `${x[1]} · ${x[2]}`, cost: price(slot === "fancy" ? "fancy" : slot) };
      };
      const dinner = (dd: number) => {
        const local = eat("dinner");
        const fancy = eat("fancy");
        const main = fancy && fancyNight(dd) ? fancy : local ?? fancy;
        const alt = main === fancy ? local : fancy;
        if (main) add(dd, "19:30", `Dinner: ${main.title}`, "food", main.note, { cost: main.cost, alt: alt ? { title: alt.title, note: alt.note, cost: alt.cost } : undefined });
      };
      for (let d = 0; d < span; d++) {
        const dd = day + d;
        if (d === 0) {
          const x = pick(sights, si, (y) => y.title) ?? { title: `Walk around ${p}`, note: undefined, gemId: undefined };
          add(dd, "16:30", x.title, "activity", x.note, { gemId: x.gemId, cost: price("sight") });
        } else if (d === slow) {
          add(dd, "10:00", "Slow day at your stay", "note", "Pool, beach, spa or a long nap. Nothing booked: you'll need it.");
          orderIn(dd, p);
          const act = pick(acts, ai, (y) => y[0]);
          if (act) add(dd, "16:30", `If you feel like it: ${act[0]}`, "activity", `${act[1]} · ${act[2]}`, { cost: price("activity") });
        } else {
          const x = pick(sights, si, (y) => y.title);
          if (x) add(dd, "09:30", x.title, "activity", x.note, { gemId: x.gemId, cost: price("sight") });
          const l = eat("lunch"); if (l) add(dd, "13:00", `Lunch: ${l.title}`, "food", l.note, { cost: l.cost });
          const act = pick(acts, ai, (y) => y[0]);
          if (act) add(dd, "15:30", act[0], "activity", `${act[1]} · ${act[2]}`, { cost: price("activity") });
          if (d === Math.min(span - 1, 2) && guide.shop.length) { const sh = guide.shop[(dd + i) % guide.shop.length]; add(dd, "17:30", `Shop: ${sh[0]}`, "activity", `${sh[1]} · ${sh[2]}`); }
        }
        dinner(dd);
        if (guide.night?.length && d === span - 1 && span > 1) { const n = guide.night[0]; add(dd, "22:00", n[0], "event", `${n[1]} · ${n[2]}`, { cost: price("night") }); }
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
        const dd = day + d;
        if (d === slow) { add(dd, "10:00", "Slow day at your stay", "note", "Pool, beach, spa or a long nap."); orderIn(dd, p); }
        else {
          const idea = ideas[d];
          add(dd, d === 0 ? "16:00" : "10:00", idea ? idea.title : generic[g++ % generic.length], "activity", idea?.note, { gemId: idea?.gemId, cost: price("activity") });
        }
        const fancy = fancyNight(dd);
        add(dd, "19:30", fancy ? `Dinner in ${p}: somewhere special (ask your host for the best restaurant)` : `Dinner in ${p}: ask your host for their favourite local spot`, "food", undefined, { cost: price(fancy ? "fancy" : "dinner") });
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
