import { DarkTheme, DefaultTheme, Stack, ThemeProvider, router, usePathname } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef, useState } from "react";
import { Platform } from "react-native";
import { AppProvider, useApp } from "@/lib/store";
import { onNudgeTap, scheduleNudges } from "@/lib/nudges";
import { FONT, useTheme } from "@/theme";

SplashScreen.preventAutoHideAsync().catch(() => {});

// Browser preview only: show country flags on Windows with the Twemoji flag font the website hosts.
if (Platform.OS === "web" && typeof document !== "undefined" && !document.getElementById("tk-flags")) {
  const style = document.createElement("style");
  style.id = "tk-flags";
  style.textContent = `@font-face{font-family:"Twemoji Country Flags";unicode-range:U+1F1E6-1F1FF,U+1F3F4,U+E0062-E0063,U+E0065,U+E0067,U+E006C,U+E006E,U+E0073-E0074,U+E0077,U+E007F;src:url("/fonts/TwemojiCountryFlags.woff2") format("woff2");font-display:swap}`;
  document.head.appendChild(style);
}

function Root() {
  const t = useTheme();
  const { ready, session, guest, seenIntro, profile, tripDocs } = useApp();
  // The app uses the phone's own font, so there's nothing to download before showing it.
  const loaded = ready;
  useEffect(() => {
    if (!loaded) return;
    SplashScreen.hideAsync().catch(() => {});
    // Browser preview: remove the "Loading Tokende…" screen from index.html (see scripts/postexport.js).
    if (Platform.OS === "web" && typeof document !== "undefined") {
      (window as unknown as { __tkStarted?: boolean }).__tkStarted = true;
      document.getElementById("tk-boot")?.remove();
    }
  }, [loaded]);
  // Travel nudges: keep the scheduled ones in step with the profile and trips, and open the right screen on tap.
  const nudgeKey = profile?.nudges ? `${profile.name}|${profile.budget}|${profile.home ?? profile.passport}|${profile.nudgeLang ?? ""}|${(profile.holidays ?? ["auto"]).join("+")}|${profile.assistantNickname ?? ""}|${tripDocs.map((d) => `${d.id}:${d.start}:${d.end}`).join(",")}` : "";
  useEffect(() => {
    if (!nudgeKey || !profile) return;
    scheduleNudges(profile, tripDocs).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nudgeKey]);
  useEffect(() => onNudgeTap((url) => router.push(url as never)), []);

  // First run: create account or log in → intro slides → about you. Then the app.
  const stage = !session && !guest ? "auth" : !seenIntro ? "intro" : !profile?.onboarded ? "setup" : "app";
  // When the stage changes (Get started, end of the intro, signing out), open that stage's screen
  // directly, so nobody lands on another screen that happens to be open to everyone (like a shared trip).
  // Setup → app is handled by the setup screen itself, which may open a next step on top of Home.
  // A shared trip link must open for anyone, even before they've set up the app. But the share page
  // mustn't be available otherwise: when the stage changes, the router falls back to the first screen
  // it may show (alphabetically "view" comes before "welcome"), and new people would land on it.
  const pathname = usePathname();
  const [viewOk, setViewOk] = useState(() => pathname.endsWith("/view"));
  useEffect(() => { if (viewOk && !pathname.endsWith("/view")) setViewOk(false); }, [pathname, viewOk]);
  const lastStage = useRef<string | null>(null); // the stage once the app has loaded
  useEffect(() => {
    if (!loaded) return;
    const from = lastStage.current;
    lastStage.current = stage;
    if (from === null || from === stage || (from === "setup" && stage === "app")) return;
    const to = { auth: "/auth", intro: "/welcome", setup: "/setup", app: "/" }[stage];
    setTimeout(() => router.replace(to as never), 0);
  }, [stage, loaded]);
  if (!loaded) return null;
  const base = t.scheme === "dark" ? DarkTheme : DefaultTheme;
  const nav = { ...base, colors: { ...base.colors, background: t.bg, card: t.bg, text: t.ink, border: t.line, primary: t.brandText } };

  return (
    <ThemeProvider value={nav}>
      <StatusBar style={t.scheme === "dark" ? "light" : "dark"} />
      <Stack screenOptions={{
        headerShown: false, contentStyle: { backgroundColor: t.bg },
        headerStyle: { backgroundColor: t.bg }, headerTintColor: t.ink, headerShadowVisible: false,
        headerTitleStyle: { ...FONT.displayBold }, headerBackButtonDisplayMode: "minimal",
      }}>
        <Stack.Protected guard={stage === "auth"}><Stack.Screen name="auth" /></Stack.Protected>
        <Stack.Protected guard={stage === "intro"}><Stack.Screen name="welcome" /></Stack.Protected>
        <Stack.Protected guard={stage === "setup"}><Stack.Screen name="setup" /></Stack.Protected>
        <Stack.Protected guard={stage === "app"}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="trip/[id]" options={{ headerShown: true, title: "" }} />
          <Stack.Screen name="trip/new" options={{ headerShown: true, title: "Plan a trip", presentation: "modal" }} />
          <Stack.Screen name="team/new" options={{ headerShown: true, title: "Company retreat", presentation: "modal" }} />
          <Stack.Screen name="join" options={{ headerShown: true, title: "Join a trip", presentation: "modal" }} />
          <Stack.Screen name="country/[code]" options={{ headerShown: true, title: "" }} />
          <Stack.Screen name="profile" options={{ headerShown: true, title: "Profile" }} />
          <Stack.Screen name="safety" options={{ headerShown: true, title: "Safety" }} />
          <Stack.Screen name="ask" options={{ headerShown: true, title: "Aviora" }} />
          <Stack.Screen name="gems" options={{ headerShown: true, title: "Hidden gems" }} />
          <Stack.Screen name="events" options={{ headerShown: true, title: "Events" }} />
          <Stack.Screen name="community" options={{ headerShown: true, title: "Community" }} />
          <Stack.Screen name="move" options={{ headerShown: true, title: "Move abroad" }} />
          <Stack.Screen name="visa" options={{ headerShown: true, title: "Visa checker" }} />
          <Stack.Screen name="recap" options={{ headerShown: false, presentation: "fullScreenModal", animation: "fade" }} />
          <Stack.Screen name="trips" />
        </Stack.Protected>
        {/* Shared trip links open for anyone at any stage. Keep this last: when the stage changes,
            the app opens the first screen it may show, and that must be the stage's own screen. */}
        <Stack.Protected guard={stage === "app" || viewOk}>
          <Stack.Screen name="view" options={{ headerShown: true, title: "Shared trip" }} />
        </Stack.Protected>
      </Stack>
    </ThemeProvider>
  );
}

export default function Layout() {
  return <AppProvider><Root /></AppProvider>;
}
