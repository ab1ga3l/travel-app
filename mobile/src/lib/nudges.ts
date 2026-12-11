// Travel nudges: playful notifications that make you want to go somewhere, plus countdowns for trips
// you've planned. Everything is scheduled on the phone itself, so no server or push setup is needed
// and nothing about you leaves the phone. Turned on and off in Profile → Travel nudges.
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { APP } from "@/shared/site";
import { GEMS } from "@/shared/gems";
import type { Profile } from "@/shared/types";
import type { TripDoc } from "@/shared/tripTypes";
import { nameOf } from "@/shared/world";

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

type Nudge = { id: string; at: Date; title: string; body: string; url: string };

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
const pick = <T>(list: T[], seed: number) => list[Math.abs(seed) % list.length];

/** The ideas, in Aviora's voice. Each week gets a different one, so they never feel like a script. */
function ideas(p: Profile, seed: number): { title: string; body: string; url: string }[] {
  const first = p.name.split(" ")[0] || "there";
  const home = nameOf(p.home ?? p.passport);
  const gem = pick(GEMS.filter((g) => g.kind === "hidden"), seed);
  const cheap = p.budget === "backpacker" ? "without breaking the bank" : p.budget === "treat" ? "and treat yourself properly" : "on a comfy budget";
  return [
    { title: `Bored, ${first}? 🥱`, body: `Let's fix that. Tell ${APP.assistant} one sentence and get a whole weekend plan ${cheap}.`, url: "/trip/new" },
    { title: "Your passport is feeling lonely 🛂", body: `Want to see everywhere it can take you without a visa?`, url: "/visa" },
    { title: `Hidden gem: ${gem.name} 💎`, body: `${gem.area}, ${nameOf(gem.c)}. ${gem.desc.split(". ")[0]}.`, url: `/country/${gem.c}` },
    { title: "Need a plan for the weekend? 🌴", body: `Somewhere close to ${home}, two nights, no stress. ${APP.assistant} can sort it in a minute.`, url: "/trip/new" },
    { title: "Payday energy? 💸", body: `Turn it into a trip, not just takeaway. Pick a vibe and a budget and let's go.`, url: "/trip/new" },
    { title: "Your crew is waiting 👯", body: `Start a group trip, share the code, and vote on where to go together.`, url: "/trip/new" },
    { title: `${APP.name}! Let's go! ✈️`, body: `The best time to plan a trip is before you need one. What's your next one?`, url: "/trip/new" },
  ];
}

/** What to schedule: a weekly idea for the next four weeks, and countdowns for upcoming trips. */
export function planNudges(profile: Profile, trips: TripDoc[]): Nudge[] {
  const out: Nudge[] = [];
  const week = Math.floor(Date.now() / (7 * 864e5));
  // One idea a week, alternating Saturday morning and Wednesday evening, so it never feels like an alarm.
  for (let i = 0; i < 4; i++) {
    const idea = pick(ideas(profile, week + i), week * 3 + i);
    const at = i % 2 === 0 ? nextWeekday(6, i * 7 + 1, 10) : nextWeekday(3, i * 7 + 1, 19);
    out.push({ id: `${PREFIX}idea-${i}`, at, ...idea });
  }
  // Countdowns for trips with dates: two weeks out, three days out, the morning of, and a welcome back.
  const now = Date.now();
  for (const t of trips) {
    if (!t.start) continue;
    const start = new Date(`${t.start}T09:00:00`);
    const where = nameOf(t.country);
    const steps: [number, string, string][] = [
      [-14, `2 weeks to ${t.name} ⏳`, `Visas, insurance and money for ${where}: check your to-do list while there's time.`],
      [-3, `3 days to ${where}! 🎒`, `Packing time. Your list is in the trip.`],
      [0, `Today's the day! ✈️`, `Have the best time in ${where}. Check in with someone when you land.`],
    ];
    for (const [d, title, body] of steps) {
      const at = new Date(start.getTime() + d * 864e5);
      if (at.getTime() > now) out.push({ id: `${PREFIX}trip-${t.id}-${d}`, at, title, body, url: `/trip/${t.id}` });
    }
    const end = new Date(`${t.end ?? t.start}T18:00:00`);
    const back = new Date(end.getTime() + 864e5);
    if (back.getTime() > now) out.push({ id: `${PREFIX}trip-${t.id}-back`, at: back, title: `Welcome back! 🏡`, body: `How was ${where}? Add it to your map and tell the community about your best spot.`, url: "/map" });
  }
  // Phones keep a limited number of scheduled notifications (64 on iPhone), so keep the soonest.
  return out.sort((a, b) => a.at.getTime() - b.at.getTime()).slice(0, 40);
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
