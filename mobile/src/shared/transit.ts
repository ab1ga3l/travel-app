// GENERATED from src/lib/transit.ts by scripts/sync-shared.js. Do not edit here.
// Changing planes in another country. Most hubs let you connect "airside" (without passing immigration)
// with no visa, if both flights are on one ticket. The well-known exceptions are below; always confirm
// with the airline, because rules change and the airline checks before you board.
import type { VisaCode } from "./world";

export const SCHENGEN = ["AT", "BE", "BG", "HR", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IS", "IT", "LV", "LI", "LT", "LU", "MT", "NL", "NO", "PL", "PT", "RO", "SK", "SI", "ES", "SE", "CH"];
/** Passports every Schengen country asks for an airport transit visa (EU Visa Code, Annex IV). Some states add more. */
const SCHENGEN_ATV = ["AF", "BD", "CD", "ER", "ET", "GH", "IR", "IQ", "NG", "PK", "SO", "LK"];

export interface TransitAnswer { airside: "ok" | "visa" | "check"; airsideText: string; leaving: string; official?: { label: string; url: string } }

export function transitRule(passport: string, via: string, entry: VisaCode | undefined): TransitAnswer {
  const leaving = entry == null ? "Check the entry rules if you want to leave the airport."
    : typeof entry === "number" || entry === "vf" ? `To leave the airport: no visa needed${typeof entry === "number" ? ` (up to ${entry} days)` : ""}.`
    : entry === "voa" ? "To leave the airport: you can get a visa on arrival."
    : entry === "ev" || entry === "eta" ? "To leave the airport: apply online first (eVisa or travel authorisation)."
    : "To leave the airport: you need a visa from the embassy.";
  if (passport === via) return { airside: "ok", airsideText: "It's your own country, so no visa is needed.", leaving: "" };
  if (via === "US") return {
    airside: "visa", leaving,
    airsideText: "The US has no airside transit. Everyone changing planes there needs a US visa (a transit C-1 or visitor visa), or an ESTA if their passport qualifies.",
    official: { label: "US transit visa (State Department)", url: "https://travel.state.gov/content/travel/en/us-visas/other-visa-categories/transit.html" },
  };
  if (via === "CA") return {
    airside: entry === "vr" ? "visa" : "check", leaving,
    airsideText: "Canada has no airside transit for most flights. You need either a visitor or transit visa, or an eTA, depending on your passport. A few US-bound passengers can use special transit programmes.",
    official: { label: "Canada: transit through Canada", url: "https://www.canada.ca/en/immigration-refugees-citizenship/services/visit-canada/transit.html" },
  };
  if (via === "GB") return {
    airside: entry === "vr" ? "check" : "ok", leaving,
    airsideText: entry === "vr"
      ? "Some passports need a Direct Airside Transit Visa (DATV) even to change planes without leaving the airport. Check whether yours is on the UK list; some people are exempt if they hold a valid US, Canada, Schengen or other visa."
      : "You can usually change planes without a UK visa if you stay airside and fly out within 24 hours.",
    official: { label: "UK: check if you need a transit visa", url: "https://www.gov.uk/check-uk-visa" },
  };
  if (SCHENGEN.includes(via)) return {
    airside: SCHENGEN_ATV.includes(passport) ? "visa" : "ok", leaving,
    airsideText: SCHENGEN_ATV.includes(passport)
      ? "Your passport needs a Schengen Airport Transit Visa (type A) to change planes at an airport in Europe, unless you hold a valid visa or residence permit from the EU, US, Canada, Japan or another listed country."
      : "You can usually change planes in the Schengen area without a visa if you stay in the international area. Some countries add extra passports to their list, so check with the airline.",
    official: { label: "Schengen airport transit visa (EU)", url: "https://home-affairs.ec.europa.eu/policies/schengen-borders-and-visa/visa-policy_en" },
  };
  return {
    airside: "ok", leaving,
    airsideText: "Most hubs (like Dubai, Doha, Istanbul, Addis Ababa, Nairobi and Johannesburg) let you change planes without a visa if you stay in the airport and both flights are on one ticket. With separate tickets you may need to collect bags and pass immigration, which means a visa.",
  };
}
