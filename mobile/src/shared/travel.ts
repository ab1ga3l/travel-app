// GENERATED from src/lib/travel.ts by scripts/sync-shared.js. Do not edit here.
// Time zones, and the dated "before you fly" plan for one traveller on one trip.
import { COUNTRIES } from "./countries";
import type { TripDoc } from "./tripTypes";
import { COMMON_DOCS, destinationByCode, GROUP_RULES } from "./visa";
import type { VisaCode } from "./world";

/** Main time zone for each country we cover (the capital or the main travel hub). */
export const TIME_ZONES: Record<string, string> = {
  KE: "Africa/Nairobi", TZ: "Africa/Dar_es_Salaam", RW: "Africa/Kigali", UG: "Africa/Kampala", ET: "Africa/Addis_Ababa", EG: "Africa/Cairo",
  MA: "Africa/Casablanca", SN: "Africa/Dakar", GH: "Africa/Accra", NG: "Africa/Lagos", ZA: "Africa/Johannesburg", NA: "Africa/Windhoek",
  MU: "Indian/Mauritius", CV: "Atlantic/Cape_Verde", TH: "Asia/Bangkok", ID: "Asia/Makassar", VN: "Asia/Ho_Chi_Minh", MY: "Asia/Kuala_Lumpur",
  SG: "Asia/Singapore", PH: "Asia/Manila", JP: "Asia/Tokyo", KR: "Asia/Seoul", IN: "Asia/Kolkata", LK: "Asia/Colombo", AE: "Asia/Dubai",
  CN: "Asia/Shanghai", PT: "Europe/Lisbon", ES: "Europe/Madrid", FR: "Europe/Paris", IT: "Europe/Rome", GR: "Europe/Athens",
  NL: "Europe/Amsterdam", GB: "Europe/London", DE: "Europe/Berlin", TR: "Europe/Istanbul", CZ: "Europe/Prague", US: "America/New_York",
  CA: "America/Toronto", MX: "America/Mexico_City", BR: "America/Sao_Paulo", AR: "America/Argentina/Buenos_Aires", PE: "America/Lima",
  CO: "America/Bogota", AU: "Australia/Sydney", NZ: "Pacific/Auckland", FJ: "Pacific/Fiji", UA: "Europe/Kyiv", ZM: "Africa/Lusaka",
  ZW: "Africa/Harare", BW: "Africa/Gaborone", MZ: "Africa/Maputo", MW: "Africa/Blantyre", CM: "Africa/Douala", CI: "Africa/Abidjan",
  SC: "Indian/Mahe", MG: "Indian/Antananarivo", TN: "Africa/Tunis", DZ: "Africa/Algiers", QA: "Asia/Qatar", SA: "Asia/Riyadh",
};
/** Countries with more than one time zone, so we can say "in the capital". */
const MULTI = new Set(["US", "CA", "MX", "BR", "AU", "ID", "RU", "CD", "KZ"]);

export const tzOf = (code: string) => TIME_ZONES[code.toUpperCase()];
export const cityOf = (code: string) => COUNTRIES.find((c) => c.code === code.toUpperCase())?.capital;

/** Minutes ahead of UTC in that country right now (handles daylight saving). */
export function utcOffset(code: string, at = new Date()) {
  const tz = tzOf(code);
  if (!tz) return null;
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).formatToParts(at);
  const g = (k: string) => Number(parts.find((p) => p.type === k)?.value);
  const asUtc = Date.UTC(g("year"), g("month") - 1, g("day"), g("hour") % 24, g("minute"));
  return Math.round((asUtc - Math.floor(at.getTime() / 60000) * 60000) / 60000);
}

/** The time there now, like "14:30". */
export function localTime(code: string, at = new Date()) {
  const tz = tzOf(code);
  if (!tz) return null;
  return new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour: "2-digit", minute: "2-digit" }).format(at);
}

/** "Same time as Kenya", "1 hour behind Kenya", "5½ hours ahead of Kenya". */
export function timeDiff(home: string, there: string, at = new Date()) {
  const a = utcOffset(home, at), b = utcOffset(there, at);
  if (a == null || b == null) return null;
  const m = b - a;
  if (m === 0) return "same time as home";
  const h = Math.abs(m) / 60;
  const txt = `${Math.floor(h)}${h % 1 ? "½" : ""} ${h === 1 ? "hour" : "hours"}`;
  return `${txt} ${m > 0 ? "ahead of" : "behind"} home`;
}
export const multiZone = (code: string) => MULTI.has(code.toUpperCase());

export interface PrepStep {
  id: string;
  /** Days before departure it's due. 0 = the day you fly. */
  before: number;
  emoji: string;
  title: string;
  detail: string;
  docs?: string[];
}

const kindOf = (v: VisaCode | undefined) => (v == null ? "unknown" : typeof v === "number" || v === "vf" ? "free" : v === "voa" ? "voa" : v === "ev" || v === "eta" ? "online" : v === "vr" ? "embassy" : "unknown");
const YELLOW_FEVER_REGIONS = new Set(["africa", "south-america"]);

/** Everything one traveller should do before this trip, earliest first. */
export function prepSteps(trip: TripDoc, passport: string, visa: VisaCode | undefined): PrepStep[] {
  const out: PrepStep[] = [];
  const dest = COUNTRIES.find((c) => c.code === trip.country);
  const home = passport === trip.country;
  out.push({ id: "passport", before: 120, emoji: "🛂", title: "Check your passport", detail: "It should be valid for 6 months after you come back, with at least 2 blank pages. Renewing can take weeks." });

  if (!home) {
    const k = kindOf(visa);
    const rule = destinationByCode(trip.country);
    if (k === "embassy") {
      const docs = rule ? GROUP_RULES[rule.group].documents : COMMON_DOCS;
      out.push({ id: "visa-book", before: 90, emoji: "📅", title: "Book your visa appointment", detail: rule ? GROUP_RULES[rule.group].howToApply : "Appointments at embassies and visa centres fill up fast. Book as soon as your dates are set." });
      out.push({ id: "visa-docs", before: 75, emoji: "🗂️", title: "Gather your visa documents", detail: "Collect these before your appointment. Copies and originals.", docs });
      out.push({ id: "visa-apply", before: 60, emoji: "🏛️", title: "Apply for your visa", detail: rule ? `${GROUP_RULES[rule.group].visaName}. ${GROUP_RULES[rule.group].processing}` : "Processing usually takes 2–6 weeks. Don't book non-refundable flights until it's approved." });
    } else if (k === "online") {
      out.push({ id: "evisa", before: 21, emoji: "💻", title: visa === "eta" ? "Apply for your travel authorisation" : "Apply for your eVisa", detail: "Only use the official government website. Most are approved in a few days, but some take two weeks.", docs: ["Passport scan (photo page)", "Passport photo", "Flight booking", "Where you're staying", "Card to pay the fee"] });
      out.push({ id: "evisa-print", before: 3, emoji: "🖨️", title: "Save your approval", detail: "Print it and keep a copy on your phone. Airlines check it at check-in." });
    } else if (k === "voa") {
      out.push({ id: "voa", before: 3, emoji: "💵", title: "Get ready for visa on arrival", detail: "Bring the fee in cash (usually US dollars in clean, recent notes) and show your return ticket and where you're staying.", docs: ["Return or onward ticket", "Hotel booking or host's address", "Cash for the fee", "Passport photo, just in case"] });
    } else if (k === "free") {
      out.push({ id: "entry", before: 2, emoji: "✅", title: "No visa needed", detail: "Officers can still ask for your return ticket, where you're staying and proof you can pay for the trip. Keep them handy." });
    }
    if (dest && YELLOW_FEVER_REGIONS.has(dest.region)) {
      out.push({ id: "yellow-fever", before: 30, emoji: "💉", title: "Yellow fever certificate", detail: "Many countries ask for it if you're coming from (or through) a yellow fever country. Get the jab at least 10 days before you fly." });
    }
  }
  out.push({ id: "insurance", before: 14, emoji: "🩺", title: "Buy travel insurance", detail: "Covers medical costs, delays and lost bags. Some visas (like Schengen) require it." });
  if (!(trip.flights ?? []).length) out.push({ id: "flights", before: 60, emoji: "✈️", title: "Book your flights", detail: "Prices usually rise in the last 6 weeks. Add them in the Travel tab once booked." });
  if (!(trip.stays ?? []).some((s) => s.status === "booked")) out.push({ id: "stay", before: 45, emoji: "🛏️", title: "Book where you'll stay", detail: "Add options in the Travel tab and let the crew vote." });
  out.push({ id: "money", before: 5, emoji: "💳", title: "Sort money and data", detail: "Tell your bank you're travelling, get some local cash and an eSIM or local SIM." });
  out.push({ id: "checkin", before: 1, emoji: "📲", title: "Check in online", detail: "Usually opens 24–48 hours before. Save your boarding pass, visa, insurance and hotel booking offline." });
  out.push({ id: "airport", before: 0, emoji: "🧳", title: "Leave for the airport", detail: "Be there 3 hours before an international flight. Passport in your hand luggage." });
  return out.sort((a, b) => b.before - a.before);
}

/** The date a step is due, if the trip has dates. */
export function dueDate(trip: TripDoc, step: PrepStep) {
  if (!trip.start) return null;
  const d = new Date(trip.start + "T09:00:00");
  d.setDate(d.getDate() - step.before);
  return d;
}

/** "Overdue", "Today", "In 3 days", "12 Mar". */
export function dueLabel(due: Date | null) {
  if (!due) return "Once you have dates";
  const days = Math.ceil((due.getTime() - Date.now()) / 864e5);
  if (days < 0) return "Overdue";
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days <= 14) return `In ${days} days`;
  return due.toLocaleDateString(undefined, { day: "numeric", month: "short" });
}
