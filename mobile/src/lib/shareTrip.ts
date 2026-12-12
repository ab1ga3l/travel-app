// Share a trip with anyone: the plan is packed into a link, so friends can open it without an
// account (and before accounts are switched on). The link also carries the join code.
import * as Clipboard from "expo-clipboard";
import { Platform, Share } from "react-native";
import type { PlanItem, TripDoc } from "@/shared/tripTypes";
import { nameOf } from "@/shared/world";
import { headcountOf } from "@/shared/budget";
import { LIVE_SITE } from "./supabase";

export interface SharedTrip {
  v: 1; n: string; c: string; p?: string[]; s?: string; e?: string; d?: number; m?: number; k: string;
  t?: { company: string; purpose?: string; people: number };
  i: [number, string, string, PlanItem["kind"], string, number?, [string, string, number?]?][]; // day, time, title, kind, note, cost, second choice
  cur?: string; pp?: number; // currency, people
  o?: [string, string, number, string, string][]; // stay options: name, area, price a night, check in, check out
  bl?: [string, number][]; // budget per person, part by part
  f: [string, string, string, string][]; // from, to, departs, flight number
  st: [string, string, string, string][]; // name, area, check in, check out
  a: string[]; // latest announcements
  b?: string; // summary
}

const toB64 = (s: string) => {
  const bytes = new TextEncoder().encode(s);
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};
const fromB64 = (raw: string) => {
  // Tolerate what chat apps do to links: %-encoding, spaces, and stray punctuation at the end.
  let s = raw;
  try { s = decodeURIComponent(s); } catch { /* already decoded */ }
  s = s.replace(/[^A-Za-z0-9\-_+/]/g, "").replace(/-/g, "+").replace(/_/g, "/");
  // iPhone Safari needs the "=" padding that we leave out of the link to keep it short.
  if (s.length % 4 === 1) s = s.slice(0, -1);
  while (s.length % 4) s += "=";
  const bin = atob(s);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
};

/** Shorten at a word boundary, with an ellipsis. */
const cut = (t: string, n: number) => (t.length <= n ? t : `${t.slice(0, t.lastIndexOf(" ", n - 1) > n * 0.6 ? t.lastIndexOf(" ", n - 1) : n - 1)}…`);

export function packTrip(trip: TripDoc): SharedTrip {
  return {
    v: 1, n: trip.name, c: trip.country, p: trip.places, s: trip.start, e: trip.end, d: trip.days, m: trip.month, k: trip.code,
    t: trip.team ? { company: trip.team.company, purpose: trip.team.purpose, people: trip.members.filter((m) => m.status !== "declined").length } : undefined,
    i: [...trip.items].sort((a, b) => a.day - b.day || (a.time ?? "99").localeCompare(b.time ?? "99")).slice(0, 80).map((x) => {
      const row: SharedTrip["i"][number] = [x.day, x.time ?? "", x.title.slice(0, 90), x.kind, cut(x.note ?? "", 84)];
      if (x.cost || x.alt) row.push(x.cost ?? 0);
      if (x.alt) row.push([x.alt.title.slice(0, 60), cut(x.alt.note ?? "", 60), x.alt.cost]);
      return row;
    }),
    cur: trip.currency, pp: headcountOf(trip),
    o: (trip.stays ?? []).filter((x) => x.status === "option").slice(0, 4).map((x) => [x.name.slice(0, 60), cut(x.area ?? "", 70), x.pricePerNight ?? 0, x.checkIn ?? "", x.checkOut ?? ""]),
    bl: trip.brief?.budget?.slice(0, 6).map((x) => [x.label.slice(0, 70), x.amount]),
    f: (trip.flights ?? []).slice(0, 6).map((x) => [x.from, x.to, x.departs ?? "", x.number ?? ""]),
    st: (trip.stays ?? []).filter((x) => x.status === "booked").slice(0, 4).map((x) => [x.name.slice(0, 60), x.area ?? "", x.checkIn ?? "", x.checkOut ?? ""]),
    a: (trip.announcements ?? []).slice(0, 3).map((x) => x.text.slice(0, 200)),
    b: trip.brief?.summary?.slice(0, 400),
  };
}
export function unpackTrip(d: string): SharedTrip | null {
  try { const x = JSON.parse(fromB64(d)); return x && x.v === 1 && x.c ? (x as SharedTrip) : null; } catch { return null; }
}

/** A link to a read-only view of the trip. */
export function tripLink(trip: TripDoc) {
  const base = Platform.OS === "web" && typeof window !== "undefined" ? window.location.origin : LIVE_SITE;
  return `${base}/app/view?d=${toB64(JSON.stringify(packTrip(trip)))}`;
}

/** Opens the share sheet (or copies the link where there isn't one). Returns "copied" when it copied. */
export async function shareTrip(trip: TripDoc): Promise<"shared" | "copied"> {
  const url = tripLink(trip);
  const when = trip.start ? ` · ${trip.start}` : trip.month ? "" : "";
  const intro = trip.team ? `🏢 ${trip.team.company} retreat: ${trip.name}` : `✈️ ${trip.name}`;
  const message = `${intro} · ${nameOf(trip.country)}${when}\nSee the plan: ${url}\nJoin on Tokende with code ${trip.code}`;
  if (Platform.OS === "web") {
    const nav = typeof navigator !== "undefined" ? (navigator as Navigator & { share?: (d: { title?: string; text?: string; url?: string }) => Promise<void> }) : undefined;
    if (nav?.share) { try { await nav.share({ title: trip.name, text: `${intro} · ${nameOf(trip.country)}`, url }); return "shared"; } catch { /* cancelled or blocked: copy instead */ } }
    await Clipboard.setStringAsync(message);
    return "copied";
  }
  await Share.share({ message });
  return "shared";
}
