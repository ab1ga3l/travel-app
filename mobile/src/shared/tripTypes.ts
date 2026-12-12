// GENERATED from src/lib/tripTypes.ts by scripts/sync-shared.js. Do not edit here.
// A planned trip, solo or group. Stored as one document so it works the same on the device
// and in the cloud (where every member of the trip can read and update it).
import type { Occasion, Vibe } from "./site";

export interface Member {
  id: string;
  name: string;
  passport: string; // ISO2
  userId?: string; // set when the member has an account and joined with the code
  role: "owner" | "treasurer" | "member";
  /** Company retreats: details each attendee fills in once. No passport numbers are stored. */
  email?: string;
  department?: string;
  status?: "invited" | "confirmed" | "declined";
  passportExpiry?: string; // YYYY-MM-DD
  dietary?: string;
  shirt?: string;
  room?: string;
  emergencyName?: string;
  emergencyPhone?: string;
}

export type ItemKind = "activity" | "stay" | "flight" | "transport" | "food" | "event" | "note";
/** cost is per person, in the trip currency. alt is a second choice, e.g. a fancier (or more local) dinner. */
export interface PlanItem { id: string; day: number; time?: string; title: string; kind: ItemKind; note?: string; gemId?: string; cost?: number; alt?: { title: string; note?: string; cost?: number } }

export interface Contribution { id: string; memberId: string; amount: number; method: string; ref?: string; status: "pending" | "confirmed"; at: string }
export interface Spend { id: string; label: string; amount: number; category: string; byMemberId: string; at: string }
export interface Expense { id: string; label: string; amount: number; paidBy: string; split: "equal" | Record<string, number>; at: string }
export interface Proposal { id: string; title: string; detail?: string; kind: "activity" | "place" | "date" | "other"; deadline?: string; sealed: boolean; revealed?: boolean; createdBy: string; at: string; localVote?: "yes" | "no" | "abstain" }
export interface CheckIn { id: string; at: string; message: string; by?: string }
export interface Announcement { id: string; text: string; at: string; by: string }
/** Set when the trip is a company retreat. */
export interface TeamInfo { company: string; budgetPerHead?: number; approver?: string; purpose?: string }

export interface Signature { memberId: string; name: string; text: string; at: string }
export interface TripSnap { uri: string; by: string; at: string }

export interface Flight { id: string; airline?: string; number?: string; from: string; to: string; departs?: string; arrives?: string; ref?: string; addedBy: string }
export interface Stay { id: string; name: string; area?: string; checkIn?: string; checkOut?: string; pricePerNight?: number; link?: string; ref?: string; status: "option" | "booked"; votes: string[]; addedBy: string }

export interface ChatMsg { id: string; by: string; text: string; at: string; added?: number }

export interface TripBrief {
  summary: string;
  budget: { label: string; amount: number }[]; // per person, in the trip currency
  tips: string[];
  packing: string[];
  by: "aviora" | "quick";
}

export interface TripDoc {
  id: string;
  code: string; // 6-letter invite code
  name: string;
  country: string; // ISO2 destination
  start?: string;
  end?: string;
  month?: number; // flexible month (1–12)
  days?: number; // trip length when there are no dates yet
  customVibe?: string; // a vibe the person typed themselves
  places?: string[]; // towns or areas the trip is in, e.g. ["Malindi", "Watamu"]
  vibes: Vibe[];
  occasion: Occasion;
  company: "solo" | "couple" | "friends" | "family";
  budgetPerPerson: number;
  currency: string;
  members: Member[];
  items: PlanItem[];
  checklist: Record<string, Record<string, boolean>>; // memberId → item → done
  pot: { target: number; payTo?: string; payNote?: string; contributions: Contribution[]; spends: Spend[] };
  expenses: Expense[];
  proposals: Proposal[];
  safety: { contactName?: string; contactPhone?: string; checkIns: CheckIn[] };
  /** Aviora's write-up when the trip was built from a description. */
  brief?: TripBrief;
  /** The crew's group chat, with Aviora. `by` is a member id, or "aviora". */
  chat?: ChatMsg[];
  /** The trip's passport page: photos and the crew's signatures. */
  snaps?: TripSnap[];
  signatures?: Signature[];
  flights?: Flight[];
  team?: TeamInfo;
  announcements?: Announcement[];
  stays?: Stay[];
  /** How they like to eat: local spots, a mix, or nice restaurants. */
  eat?: "local" | "mix" | "treat";
  /** How many people are going, from Plan a trip (members can join later). */
  people?: number;
  /** Who the budget is for: each person (default) or the whole group. */
  budgetFor?: "each" | "group";
  createdAt: string;
  updatedAt: string;
}

export const READY_ITEMS = [
  { id: "passport", label: "Passport valid 6+ months after the trip" },
  { id: "visa", label: "Visa / eVisa / entry approval sorted" },
  { id: "insurance", label: "Travel insurance" },
  { id: "health", label: "Vaccines & yellow fever certificate (if required)" },
  { id: "money", label: "Card that works abroad + some cash" },
  { id: "flights", label: "Flights booked" },
  { id: "stay", label: "Where you'll stay" },
  { id: "esim", label: "Phone data / eSIM" },
  { id: "copies", label: "Copies of documents saved offline" },
] as const;

const LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ";
export const makeCode = () => Array.from({ length: 6 }, () => LETTERS[Math.floor(Math.random() * LETTERS.length)]).join("");

/** Who owes whom, from shared expenses. Returns minimal transfers. */
export function settleUp(trip: TripDoc) {
  const net: Record<string, number> = Object.fromEntries(trip.members.map((m) => [m.id, 0]));
  for (const e of trip.expenses) {
    net[e.paidBy] = (net[e.paidBy] ?? 0) + e.amount;
    if (e.split === "equal") {
      const share = e.amount / Math.max(1, trip.members.length);
      trip.members.forEach((m) => (net[m.id] -= share));
    } else {
      for (const [mid, amt] of Object.entries(e.split)) net[mid] = (net[mid] ?? 0) - amt;
    }
  }
  const debt = Object.entries(net).filter(([, v]) => v < -0.5).map(([k, v]) => [k, -v] as [string, number]).sort((a, b) => b[1] - a[1]);
  const cred = Object.entries(net).filter(([, v]) => v > 0.5).sort((a, b) => b[1] - a[1]);
  const out: { from: string; to: string; amount: number }[] = [];
  let i = 0, j = 0;
  while (i < debt.length && j < cred.length) {
    const x = Math.min(debt[i][1], cred[j][1]);
    out.push({ from: debt[i][0], to: cred[j][0], amount: x });
    debt[i][1] -= x; cred[j][1] -= x;
    if (debt[i][1] < 0.5) i++;
    if (cred[j][1] < 0.5) j++;
  }
  return out;
}

export const daysUntil = (iso?: string) => (iso ? Math.ceil((Date.parse(iso) - Date.now()) / 864e5) : null);
export const tripPhase = (t: TripDoc): "planning" | "upcoming" | "now" | "past" => {
  const s = daysUntil(t.start), e = daysUntil(t.end ?? t.start);
  if (s == null) return "planning";
  if (e != null && e < 0) return "past";
  if (s <= 0) return "now";
  return "upcoming";
};
export const potRaised = (t: TripDoc) => t.pot.contributions.filter((c) => c.status === "confirmed").reduce((a, c) => a + c.amount, 0);
/** Each person's share of the pot: the planned budget per person, or the target split across the crew. */
export const potShare = (t: TripDoc) => (t.budgetPerPerson > 0 ? t.budgetPerPerson : t.pot.target / Math.max(1, t.members.length));
export const potSpent = (t: TripDoc) => t.pot.spends.reduce((a, s) => a + s.amount, 0);
