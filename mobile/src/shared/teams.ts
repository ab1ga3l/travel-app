// GENERATED from src/lib/teams.ts by scripts/sync-shared.js. Do not edit here.
// Company retreats: attendee status, readiness counts, exports for finance and HR, and visa support letters.
import { COUNTRIES } from "./countries";
import type { Member, TripDoc } from "./tripTypes";
import { nameOf } from "./world";

/** Ideas for retreat destinations. Real places; no prices, because group rates depend on dates and size.
 *  Photos: Wikipedia / Wikimedia Commons (credited on the About page). */
export const RETREAT_IDEAS: { country: string; place: string; why: string; from: string; photo?: string }[] = [
  { country: "KE", place: "Naivasha", why: "Lake views, conference-ready lodges and boat rides, 2 hours from Nairobi by road.", from: "Nairobi", photo: "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fd/Naivasha_lake.jpg/960px-Naivasha_lake.jpg" },
  { country: "KE", place: "Nanyuki", why: "Mount Kenya views, ranch lodges, cool air and game drives.", from: "Nairobi", photo: "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/87/Nanyuki_main_street.jpg/960px-Nanyuki_main_street.jpg" },
  { country: "KE", place: "Diani Beach", why: "Beach resorts with meeting rooms, short flight from Nairobi.", from: "Nairobi", photo: "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2d/Diani_Beach_Ukunda.jpg/960px-Diani_Beach_Ukunda.jpg" },
  { country: "TZ", place: "Zanzibar", why: "Stone Town culture plus beach resorts; visa-free for East Africans.", from: "Nairobi, Dar es Salaam", photo: "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/73/Zanzibar_sultan_palace.jpg/960px-Zanzibar_sultan_palace.jpg" },
  { country: "RW", place: "Kigali", why: "Clean, safe and easy to move around, with a big conference centre and lake trips nearby.", from: "Across Africa", photo: "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2d/High_Angle_View_Of_Kigali_City_Street_on_November_29%2C_2018._Emmanuel_Kwizera.jpg/960px-High_Angle_View_Of_Kigali_City_Street_on_November_29%2C_2018._Emmanuel_Kwizera.jpg" },
  { country: "ZA", place: "Cape Town", why: "Winelands, mountains and world-class venues; check visas early for some passports.", from: "Johannesburg, Nairobi", photo: "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8d/Camps_bay_%2853460319478%29_%28cropped%29.jpg/960px-Camps_bay_%2853460319478%29_%28cropped%29.jpg" },
  { country: "MA", place: "Marrakech", why: "Riads, desert trips and great food for a memorable offsite.", from: "Europe, West Africa", photo: "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/07/Marrakech%2C_Morocco_%285421595453%29_%285%29.jpg/960px-Marrakech%2C_Morocco_%285421595453%29_%285%29.jpg" },
  { country: "MU", place: "Mauritius", why: "Resorts built for groups, and visa-free for many African passports.", from: "Nairobi, Johannesburg" },
];

export type Check = "ok" | "todo" | "warn";

/** Passport valid 6 months after the trip ends? */
export function passportCheck(m: Member, trip: TripDoc): Check {
  if (!m.passportExpiry) return "todo";
  const end = Date.parse((trip.end ?? trip.start ?? new Date().toISOString().slice(0, 10)) + "T00:00:00");
  return Date.parse(m.passportExpiry + "T00:00:00") - end >= 182 * 864e5 ? "ok" : "warn";
}
export const formDone = (m: Member) => !!(m.passportExpiry && m.emergencyName && m.emergencyPhone);
export const hasFlight = (trip: TripDoc, m: Member) => (trip.flights ?? []).some((f) => f.addedBy === m.id);
export const lastCheckIn = (trip: TripDoc, m: Member) => trip.safety.checkIns.find((c) => c.by === m.id);

const csvCell = (v: unknown) => { const s = String(v ?? ""); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
const csv = (rows: unknown[][]) => rows.map((r) => r.map(csvCell).join(",")).join("\n");

/** Attendee list for HR and the venue (no passport numbers). */
export function attendeesCsv(trip: TripDoc, visa: (m: Member) => string) {
  return csv([
    ["Name", "Email", "Department", "Status", "Passport", "Passport expiry", "Visa", "Flight added", "Room", "Dietary", "T-shirt", "Emergency contact", "Emergency phone"],
    ...trip.members.map((m) => [m.name, m.email, m.department, m.status ?? "invited", nameOf(m.passport), m.passportExpiry, visa(m), hasFlight(trip, m) ? "yes" : "no", m.room, m.dietary, m.shirt, m.emergencyName, m.emergencyPhone]),
  ]);
}

/** Every shilling in and out, for the finance team. */
export function financeCsv(trip: TripDoc) {
  const who = (id: string) => trip.members.find((m) => m.id === id)?.name ?? "";
  return csv([
    ["Date", "Type", "Description", "Category", "Person", "Method", "Reference", `Amount (${trip.currency})`],
    ...trip.pot.contributions.map((c) => [c.at.slice(0, 10), "Paid in", "Contribution", "", who(c.memberId), c.method, c.ref, c.amount]),
    ...trip.pot.spends.map((s) => [s.at.slice(0, 10), "Spent from pot", s.label, s.category, who(s.byMemberId), "", "", -s.amount]),
    ...trip.expenses.map((e) => [e.at.slice(0, 10), "Paid personally", e.label, "", who(e.paidBy), "", "", e.amount]),
  ]);
}

/** A visa support letter the company prints on letterhead and signs. */
export function supportLetter(trip: TripDoc, m: Member, signer: string) {
  const dest = COUNTRIES.find((c) => c.code === trip.country)?.name ?? nameOf(trip.country);
  const dates = trip.start ? `from ${trip.start}${trip.end ? ` to ${trip.end}` : ""}` : "on dates to be confirmed";
  const today = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  return `${today}

To: The Visa Officer, Embassy of ${dest}

Re: Visa application for ${m.name} (${nameOf(m.passport)} passport)

Dear Sir or Madam,

I confirm that ${m.name}${m.department ? `, of our ${m.department} team,` : ""} is employed by ${trip.team?.company ?? "our company"} and will travel to ${dest} ${dates} to attend our company retreat${trip.team?.purpose ? ` (${trip.team.purpose})` : ""}.

${trip.team?.company ?? "The company"} will cover travel, accommodation and programme costs for the retreat. ${m.name} will return to their role at the end of the trip.

Please contact me if you need any further information.

Yours faithfully,

${signer}
${trip.team?.company ?? ""}

[Print on company letterhead, sign and stamp before submitting.]`;
}
