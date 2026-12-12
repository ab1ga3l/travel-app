// GENERATED from src/lib/recap.ts by scripts/sync-shared.js. Do not edit here.
// Your year in travel, like a music app's year-end recap: the countries you went to, days away,
// your longest trip and your busiest month. Only trips you actually took count (past trips, and
// places you marked as "been" with dates in that year).
import { countryByCode } from "./countries";
import type { Place } from "./types";
import type { TripDoc } from "./tripTypes";

export interface Recap {
  year: number;
  countries: string[]; // ISO2, in the order you first went
  trips: { name: string; country: string; days: number; start: string }[];
  days: number;
  longest?: { name: string; country: string; days: number };
  topMonth?: number; // 0–11
  regions: number;
  snaps: number;
  firstTime: string[]; // countries visited for the first time this year
}

const dayCount = (s: string, e?: string) => Math.max(1, Math.round((Date.parse((e ?? s) + "T12:00:00") - Date.parse(s + "T12:00:00")) / 864e5) + 1);

export function buildRecap(year: number, tripDocs: TripDoc[], places: Place[], today = new Date()): Recap {
  const todayIso = today.toISOString().slice(0, 10);
  const inYear = (iso?: string) => !!iso && iso.startsWith(String(year));
  const taken: Recap["trips"] = [];
  // Trips from the app that have finished (or started) in this year
  for (const t of tripDocs) {
    if (!t.start || !inYear(t.start) || t.start > todayIso) continue;
    const end = t.end && t.end < todayIso ? t.end : t.end ? todayIso : t.start;
    taken.push({ name: t.name, country: t.country, days: dayCount(t.start, end), start: t.start });
  }
  // Places marked "been" with dates this year, unless a trip already covers them
  for (const p of places) {
    if (p.status !== "been" || !inYear(p.start ?? p.end)) continue;
    const s = p.start ?? p.end!;
    if (taken.some((x) => x.country === p.country && Math.abs(Date.parse(x.start) - Date.parse(s)) < 10 * 864e5)) continue;
    taken.push({ name: countryByCode(p.country)?.name ?? p.country, country: p.country, days: dayCount(s, p.end), start: s });
  }
  taken.sort((a, b) => a.start.localeCompare(b.start));
  const countries = [...new Set(taken.map((x) => x.country))];
  // First time: not "been" before this year, and no earlier trip
  const before = new Set([
    ...places.filter((p) => p.status === "been" && (p.start ?? p.end ?? "9999") < `${year}`).map((p) => p.country),
    ...tripDocs.filter((t) => t.start && t.start < `${year}`).map((t) => t.country),
  ]);
  const months = new Array(12).fill(0);
  for (const x of taken) months[Number(x.start.slice(5, 7)) - 1] += x.days;
  const top = months.some((m) => m > 0) ? months.indexOf(Math.max(...months)) : undefined;
  const longest = taken.reduce<Recap["longest"]>((a, x) => (!a || x.days > a.days ? { name: x.name, country: x.country, days: x.days } : a), undefined);
  const snaps = places.reduce((a, p) => a + (p.snaps ?? []).filter((s) => s.at.startsWith(String(year))).length, 0);
  return {
    year, countries, trips: taken, days: taken.reduce((a, x) => a + x.days, 0), longest, topMonth: top,
    regions: new Set(countries.map((c) => countryByCode(c)?.region ?? c)).size, snaps,
    firstTime: countries.filter((c) => !before.has(c)),
  };
}

/** The recap season: December, and January for the year that just ended. */
export function recapYear(now = new Date()): number | null {
  const m = now.getMonth();
  return m === 11 ? now.getFullYear() : m === 0 ? now.getFullYear() - 1 : null;
}
