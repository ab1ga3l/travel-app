// GENERATED from src/lib/budget.ts by scripts/sync-shared.js. Do not edit here.
// Turns a budget into a real plan: which places to stay for the nights you chose, what food and
// activities cost, and whether it all fits. Prices are rough guides in USD, scaled to how expensive
// the country is and shown in the trip's currency. They change, so everything links to live prices.
import { countryByCode } from "./countries";
import type { StaySpot, StayTier } from "./places";
import type { Stay, TripDoc } from "./tripTypes";

/** How you like to eat on this trip. */
export type EatStyle = "local" | "mix" | "treat";
export const EAT_STYLES: { id: EatStyle; emoji: string; label: string; sub: string }[] = [
  { id: "local", emoji: "🍲", label: "Eat like a local", sub: "Local spots and street food" },
  { id: "mix", emoji: "🍽️", label: "A mix", sub: "Local most days, a few fancy nights" },
  { id: "treat", emoji: "🥂", label: "Treat ourselves", sub: "Nice restaurants most nights" },
];

/** Rough USD rates, used only until live rates load (or when they can't). */
const APPROX: Record<string, number> = {
  USD: 1, KES: 129, NGN: 1550, GHS: 15.5, ZAR: 18, UGX: 3700, TZS: 2600, RWF: 1420, ETB: 130, EGP: 49, MAD: 9.5, ZMW: 27, MWK: 1740,
  MZN: 64, BWP: 13.5, NAD: 18, XOF: 600, XAF: 600, TND: 3, DZD: 133, MUR: 46, CDF: 2850, BIF: 2950, SCR: 14, AOA: 920, GMD: 72, SLE: 23,
  LRD: 200, CVE: 101, EUR: 0.92, GBP: 0.79, CAD: 1.37, AUD: 1.52, AED: 3.67, SAR: 3.75, QAR: 3.64, INR: 85, CNY: 7.2, JPY: 150, THB: 34,
  IDR: 16000, MYR: 4.5, SGD: 1.34, TRY: 39, CHF: 0.88, SEK: 10.5, NOK: 10.8, DKK: 6.9, BRL: 5.6, MXN: 19,
};
export const usdRate = (cur: string, rates?: Record<string, number> | null) => rates?.[cur] ?? APPROX[cur] ?? 1;

/** Friendly rounding: 11,617 → 11,600. */
const round = (n: number) => { if (n < 100) return Math.round(n); const step = 10 ** (Math.floor(Math.log10(n)) - 1); return Math.round(n / step) * step; };

/** How expensive the country is compared with a typical mid-range trip (1 = about USD 90 a day). */
export const priceLevel = (country: string) => Math.max(0.6, Math.min(2, (countryByCode(country)?.dailyBudget?.[1] ?? 90) / 90));

/** What things cost per person, in USD, before the country's price level. */
const BASE = { sight: 10, activity: 35, lunch: 9, dinner: 14, fancy: 55, orderIn: 12, night: 20, around: 12 };
export type CostKind = keyof typeof BASE;
/** A cost per person in the trip currency. */
export function costOf(kind: CostKind, country: string, cur: string, rates?: Record<string, number> | null) {
  const level = kind === "fancy" ? Math.max(0.85, priceLevel(country)) : priceLevel(country);
  return round(BASE[kind] * level * usdRate(cur, rates));
}

export const nightsOf = (days: number) => Math.max(1, days - 1);
export const roomsFor = (people: number) => Math.max(1, Math.ceil(people / 2));

/** The share of the budget for each part of the trip (flights are not included). */
const SPLIT = { stay: 0.42, food: 0.25, fun: 0.2, around: 0.08, spare: 0.05 };

/** The room price per night that fits the budget, in USD. */
export function nightlyTarget(budgetPerPerson: number, people: number, days: number, cur: string, rates?: Record<string, number> | null) {
  if (!budgetPerPerson) return 0;
  return (budgetPerPerson / usdRate(cur, rates)) * SPLIT.stay * people / nightsOf(days) / roomsFor(people);
}

const tierFor = (usdNight: number, fallback: "backpacker" | "comfy" | "treat" = "comfy"): StayTier =>
  !usdNight ? (fallback === "backpacker" ? "budget" : fallback === "treat" ? "luxury" : "mid") : usdNight < 60 ? "budget" : usdNight < 260 ? "mid" : "luxury";

/** Live searches for stays in a place, with dates, guests and a price cap when we know them. */
export function staySearch(place: string, country: string, o: { start?: string; end?: string; people: number; maxUsd?: number }) {
  const q = encodeURIComponent(`${place}, ${country}`);
  const dates = o.start && o.end ? `&checkin=${o.start}&checkout=${o.end}` : "";
  return {
    booking: `https://www.booking.com/searchresults.html?ss=${q}${dates}&group_adults=${o.people}&no_rooms=${roomsFor(o.people)}`,
    airbnb: `https://www.airbnb.com/s/${encodeURIComponent(`${place}--${country}`)}/homes?adults=${o.people}${dates}${o.maxUsd ? `&price_max=${Math.round(o.maxUsd)}` : ""}`,
  };
}

/** Up to three places to stay for the nights of the trip, closest to the budget first. */
export function pickStays(spots: StaySpot[], o: {
  place: string; country: string; days: number; people: number; budgetPerPerson: number; cur: string; style?: "backpacker" | "comfy" | "treat";
  start?: string; end?: string; rates?: Record<string, number> | null; by: string;
  /** What each person can spend on stays here, once food, activities and transport are paid for. */
  stayBudget?: number;
}): Stay[] {
  if (!spots.length) return [];
  const target = o.stayBudget != null
    ? (o.stayBudget / usdRate(o.cur, o.rates)) * o.people / nightsOf(o.days) / roomsFor(o.people)
    : nightlyTarget(o.budgetPerPerson, o.people, o.days, o.cur, o.rates);
  const tier = tierFor(target, o.style);
  const order: StayTier[] = tier === "budget" ? ["budget", "mid", "luxury"] : tier === "mid" ? ["mid", "budget", "luxury"] : ["luxury", "mid", "budget"];
  const ranked = [...spots].sort((a, b) => order.indexOf(a[2]) - order.indexOf(b[2]) || (target ? Math.abs(a[3] - target) - Math.abs(b[3] - target) : 0));
  // With a budget, leave out anything more than twice what fits
  const fits = target ? ranked.filter((x) => x[3] <= target * 2) : ranked;
  const list = (fits.length ? fits : ranked.slice(0, 1)).slice(0, 3);
  const rooms = roomsFor(o.people);
  return list.map(([name, area, , usd, tip], i) => ({
    id: `stay-${i}-${name.replace(/\W+/g, "").slice(0, 12)}`,
    name, area: `${area} · ${tip}`, checkIn: o.start, checkOut: o.end,
    pricePerNight: round(usd * usdRate(o.cur, o.rates) * rooms),
    link: `https://www.google.com/search?q=${encodeURIComponent(`${name} ${area} ${o.country}`)}`,
    status: "option", votes: [], addedBy: o.by,
  }));
}

/** The budget per person, part by part, from the plan's own costs and the first stay option. */
export function budgetLines(trip: Pick<TripDoc, "items" | "stays" | "members" | "country" | "currency" | "start" | "end" | "days">, people: number, rates?: Record<string, number> | null) {
  const days = trip.start && trip.end ? Math.max(1, Math.round((Date.parse(trip.end) - Date.parse(trip.start)) / 864e5) + 1) : trip.days ?? 5;
  const nights = nightsOf(days);
  const stay = (trip.stays ?? []).find((s) => s.status === "booked") ?? (trip.stays ?? [])[0];
  const sum = (f: (k: TripDoc["items"][number]) => boolean) => trip.items.filter(f).reduce((a, x) => a + (x.cost ?? 0), 0);
  const lines: { label: string; amount: number }[] = [];
  if (stay?.pricePerNight) lines.push({ label: `Stay: ${nights} night${nights > 1 ? "s" : ""} at ${stay.name}, your share`, amount: round((stay.pricePerNight * nights) / Math.max(1, people)) });
  const food = sum((x) => x.kind === "food");
  if (food) lines.push({ label: "Food: every meal in the plan", amount: round(food + costOf("lunch", trip.country, trip.currency, rates) * days * 0.5) });
  const fun = sum((x) => x.kind === "activity" || x.kind === "event");
  if (fun) lines.push({ label: "Activities and entry fees", amount: round(fun) });
  lines.push({ label: "Getting around (taxis, boda, transfers)", amount: costOf("around", trip.country, trip.currency, rates) * days });
  return lines;
}

/** How many people the trip is for: those who joined, or the number given when planning. */
export const headcountOf = (t: Pick<TripDoc, "members" | "people" | "company">) =>
  Math.max(t.members.filter((m) => m.status !== "declined").length, t.people ?? (t.company === "solo" ? 1 : 2));
