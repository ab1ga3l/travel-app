// GENERATED from src/lib/types.ts by scripts/sync-shared.js. Do not edit here.
// Shared types for the web app and the mobile app. No imports from React, Next or Expo here.
import type { AssistantStyle, Interest, Vibe } from "./site";

export type PlaceStatus = "been" | "going" | "dream";
export interface Snap { uri: string; at: string }
export interface Place { id: string; country: string; status: PlaceStatus; start?: string; end?: string; note?: string; snaps?: Snap[] }
export interface Profile {
  name: string;
  passport: string; // ISO2: where you're from
  home?: string; // ISO2: where you live now
  currency?: string;
  vibes: Vibe[];
  interests?: Interest[];
  picks?: string[]; // what they chose on "What's your vibe?" (vibes + interests are derived from these)
  customVibe?: string; // "Other": their own words, e.g. "jazz bars, birdwatching"
  budget: "backpacker" | "comfy" | "treat";
  company: "solo" | "couple" | "friends" | "family";
  pace: "slow" | "balanced" | "packed";
  assistantStyle?: AssistantStyle;
  assistantNickname?: string;
  onboarded?: boolean;
  publicMap?: boolean;
  /** Phone app: playful trip ideas and trip countdowns as notifications. */
  nudges?: boolean;
  /** Nudges in the language of where they live ("local", the default) or in English. */
  /** Language for travel nudges: "local" (or unset) picks it from the phone and country; otherwise a language code like "fr". */
  nudgeLang?: "local" | "en" | "zh" | "zt" | "hi" | "es" | "ar" | "fr" | "bn" | "pt" | "id" | "ur" | "sw";
  /** Holidays they celebrate, for holiday nudges (ids from mobile/src/lib/holidays.ts). Unset means the ones widely kept where they live. */
  holidays?: string[];
  avatar?: string; // photo picked on the phone (local file or data URL)
  avatarEmoji?: string; // animated emoji avatar, used when there is no photo
  /** How they use the app: their own trips, or company retreats. Switchable any time. */
  mode?: "personal" | "teams";
  /** They use Teams (chose it at setup or in Profile), so Home shows the Personal | Teams switch. */
  usesTeams?: boolean;
  employer?: string; // company name in Teams mode
}
export type Vote = "yes" | "no" | "abstain";
