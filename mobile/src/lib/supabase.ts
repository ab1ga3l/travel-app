// In the browser, coming back from Google puts the session in the address; detectSessionInUrl reads it.
// Supabase client for accounts, group trips, votes and the community.
// Without EXPO_PUBLIC_SUPABASE_URL / EXPO_PUBLIC_SUPABASE_ANON_KEY the app runs in "on this phone" mode.
import "expo-sqlite/localStorage/install";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { Platform } from "react-native";

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const anon = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

let client: SupabaseClient | null = null;
export function sb(): SupabaseClient | null {
  if (!url || !anon) return null;
  if (!client) client = createClient(url, anon, { auth: { storage: localStorage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: Platform.OS === "web" } });
  return client;
}
export const cloudEnabled = Boolean(url && anon);

/** The web app's API (Aviora chat, trip text parsing). */
// On a phone, talk to the live website unless EXPO_PUBLIC_API_URL says otherwise. In the browser
// preview (served by the website at /app), use the same site.
export const LIVE_SITE = "https://travel-app-seven-lake.vercel.app";
export const API_URL = (process.env.EXPO_PUBLIC_API_URL || (Platform.OS === "web" ? "" : LIVE_SITE)).replace(/\/$/, "");
/** Whether Aviora can be reached: a configured server, or the website when the app runs as its /app preview. */
export const apiReady = Boolean(API_URL) || Platform.OS === "web";

/** Signs a request to the website's API as the signed-in traveller. On a phone it also says it comes from
 * the store app, so the server never mentions the paid pass there (store rules). The browser version at
 * /app is the website, so it may offer the pass. */
export async function authHeaders(): Promise<Record<string, string>> {
  const token = (await sb()?.auth.getSession())?.data.session?.access_token;
  return { ...(Platform.OS !== "web" ? { "x-tokende-client": "app" } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) };
}
