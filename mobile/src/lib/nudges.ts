// Travel nudges: playful notifications that make you want to go somewhere, plus countdowns for trips
// you've planned, in the traveller's own language (see nudgeCopy.ts). Everything is scheduled on the phone itself, so no server or push setup is needed
// and nothing about you leaves the phone. Turned on and off in Profile → Travel nudges.
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { APP } from "@/shared/site";
import { GEMS } from "@/shared/gems";
import type { Profile } from "@/shared/types";
import type { TripDoc } from "@/shared/tripTypes";
import { nameOf } from "@/shared/world";
import { COPY, type Copy, type Ctx, helloFor, nudgeLang } from "./nudgeCopy";

const PREFIX = "tk-nudge-";
const CHANNEL = "nudges";
export const nudgesSupported = Platform.OS !== "web";

if (nudgesSupported) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
  });
}

/** Asks for permission (only when they switch nudges on). Returns whether notifications are allowed. */
export async function allowNudges(): Promise<boolean> {
  if (!nudgesSupported) return false;
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync(CHANNEL, { name: "Trip ideas and countdowns", importance: Notifications.AndroidImportance.DEFAULT });
  }
  const now = await Notifications.getPermissionsAsync();
  if (now.granted) return true;
  if (!now.canAskAgain) return false;
  return (await Notifications.requestPermissionsAsync()).granted;
}

/** Removes every nudge this app has scheduled. */
export async function clearNudges() {
  if (!nudgesSupported) return;
  const all = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(all.filter((n) => n.identifier.startsWith(PREFIX)).map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier)));
}

type Nudge = { id: string; at: Date; title: string; body: string; url: string; kind: Kind };
/** When two nudges fall on one day, only the most important one goes out. */
type Kind = "weekly" | "monthly" | "yearly" | "trip";
const RANK: Record<Kind, number> = { weekly: 0, monthly: 1, yearly: 2, trip: 3 };

/** A day from now at a set local hour. */
function dayAt(daysFromNow: number, hour: number, minute = 0) {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  d.setHours(hour, minute, 0, 0);
  return d;
}
/** The next Saturday (or Wednesday evening, for midweek ideas) after `fromDays`. */
function nextWeekday(weekday: number, fromDays: number, hour: number) {
  const d = dayAt(fromDays, hour);
  while (d.getDay() !== weekday) d.setDate(d.getDate() + 1);
  return d;
}
/** The next time this date comes round (this year, or next year if it has passed). */
function nextYearly(month: number, day: number, hour: number) {
  const now = new Date();
  const d = new Date(now.getFullYear(), month - 1, day, hour, 0, 0, 0);
  if (d.getTime() <= now.getTime()) d.setFullYear(d.getFullYear() + 1);
  return d;
}
/** Easter Sunday for a year (the Western date, used by most churches in Africa). */
function easter(year: number) {
  const a = year % 19, b = Math.floor(year / 100), c = year % 100, d = Math.floor(b / 4), e = b % 4;
  const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}
const pick = <T>(list: T[], seed: number) => list[Math.abs(seed) % list.length];
const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();

/** The yearly moments: when each one goes out (month, day, hour). Easter moves, so it's worked out. */
const YEARLY: [keyof Copy["yearly"], number, number, number][] = [
  ["newYear", 1, 8, 10], ["baecation", 2, 1, 19], ["girlsTrip", 3, 1, 10], ["midYear", 6, 1, 10],
  ["holidays", 8, 1, 10], ["december", 10, 15, 19], ["christmas", 12, 1, 10], ["newYearsEve", 12, 27, 19],
];

/** What to schedule: weekly ideas, monthly and yearly moments, and countdowns for upcoming trips.
 * Phones only keep a limited number of scheduled notifications, so this plans the next few weeks and
 * months and is planned again every time the app opens. */
export function planNudges(profile: Profile, trips: TripDoc[]): Nudge[] {
  const country = profile.home ?? profile.passport;
  const copy = COPY[nudgeLang(country, profile.nudgeLang)];
  const week = Math.floor(Date.now() / (7 * 864e5));
  const gem = pick(GEMS.filter((g) => g.kind === "hidden"), week);
  const ctx = (at: Date): Ctx => ({
    first: profile.name.split(" ")[0] || "there",
    home: nameOf(country),
    ai: profile.assistantNickname || APP.assistant,
    app: APP.name,
    hello: helloFor(country),
    cheap: profile.budget === "backpacker" ? "without breaking the bank" : profile.budget === "treat" ? "and treat yourself properly" : "on a comfy budget",
    year: at.getFullYear(),
    next: at.getFullYear() + 1,
    gem: { name: gem.name, area: gem.area, country: nameOf(gem.c), line: `${gem.desc.split(". ")[0]}.` },
  });
  const out: Nudge[] = [];
  const add = (id: string, at: Date, [title, body]: [string, string], url: string, kind: Kind) =>
    out.push({ id: `${PREFIX}${id}`, at, title, body, url, kind });

  // Weekly: one idea a week for six weeks, Saturday morning and Wednesday evening in turn.
  for (let i = 0; i < 6; i++) {
    const at = i % 2 === 0 ? nextWeekday(6, i * 7 + 1, 10) : nextWeekday(3, i * 7 + 1, 19);
    const idea = pick(copy.weekly, week * 3 + i);
    add(`week-${i}`, at, idea.make(ctx(at)), idea.url === "gem" ? `/country/${gem.c}` : idea.url, "weekly");
  }
  // Monthly: a new-month idea on the 1st, and payday on the 28th, for the next three months.
  const now = new Date();
  for (let i = 0; i < 3; i++) {
    const first = new Date(now.getFullYear(), now.getMonth() + i + 1, 1, 10);
    add(`month-${i}`, first, copy.monthly.newMonth(ctx(first)), "/trip/new", "monthly");
    const payday = new Date(now.getFullYear(), now.getMonth() + i, 28, 18);
    if (payday > now) add(`pay-${i}`, payday, copy.monthly.payday(ctx(payday)), "/trip/new", "monthly");
  }
  // Yearly: baecation, girls' trip, Easter, Christmas and the rest, each the next time it comes round.
  for (const [key, month, day, hour] of YEARLY) {
    const at = nextYearly(month, day, hour);
    add(`year-${key}`, at, copy.yearly[key](ctx(at)), "/trip/new", "yearly");
  }
  let e = easter(now.getFullYear());
  e = new Date(e.getFullYear(), e.getMonth(), e.getDate() - 14, 10);
  if (e <= now) { const n = easter(now.getFullYear() + 1); e = new Date(n.getFullYear(), n.getMonth(), n.getDate() - 14, 10); }
  add("year-easter", e, copy.yearly.easter(ctx(e)), "/trip/new", "yearly");

  // Trips: two weeks out, three days out, the morning of, and a welcome back.
  for (const t of trips) {
    if (!t.start) continue;
    const start = new Date(`${t.start}T09:00:00`);
    const where = nameOf(t.country);
    const steps: [number, keyof Copy["trip"]][] = [[-14, "twoWeeks"], [-3, "threeDays"], [0, "today"]];
    for (const [d, key] of steps) {
      const at = new Date(start.getTime() + d * 864e5);
      if (at > now) add(`trip-${t.id}-${d}`, at, copy.trip[key](t.name, where), `/trip/${t.id}`, "trip");
    }
    const back = new Date(new Date(`${t.end ?? t.start}T18:00:00`).getTime() + 864e5);
    if (back > now) add(`trip-${t.id}-back`, back, copy.trip.back(t.name, where), "/map", "trip");
  }

  // Never two nudges on one day: trips come first, then yearly moments, then monthly, then weekly ideas.
  const kept = out.filter((n, i) => !out.some((o, j) => j !== i && sameDay(o.at, n.at) && (RANK[o.kind] > RANK[n.kind] || (RANK[o.kind] === RANK[n.kind] && j < i))));
  // iPhones keep at most 64 scheduled notifications, so keep the soonest 40.
  return kept.sort((a, b) => a.at.getTime() - b.at.getTime()).slice(0, 40);
}

/** Replaces all scheduled nudges with a fresh set. Call when the app opens and when trips change. */
export async function scheduleNudges(profile: Profile, trips: TripDoc[]) {
  if (!nudgesSupported) return;
  const perm = await Notifications.getPermissionsAsync();
  if (!perm.granted) return;
  await clearNudges();
  for (const n of planNudges(profile, trips)) {
    await Notifications.scheduleNotificationAsync({
      identifier: n.id,
      content: { title: n.title, body: n.body, data: { url: n.url } },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: n.at, channelId: CHANNEL },
    });
  }
}

/** Opens the right screen when someone taps a nudge. Returns a function that stops listening. */
export function onNudgeTap(open: (url: string) => void): () => void {
  if (!nudgesSupported) return () => {};
  const sub = Notifications.addNotificationResponseReceivedListener((r) => {
    const url = r.notification.request.content.data?.url;
    if (typeof url === "string" && url.startsWith("/")) open(url);
  });
  return () => sub.remove();
}
