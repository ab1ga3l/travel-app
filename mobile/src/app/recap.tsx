// Your year in travel: tap through the story, then share the card to Instagram, TikTok or WhatsApp.
import { useLocalSearchParams, router } from "expo-router";
import * as Sharing from "expo-sharing";
import { useMemo, useRef, useState } from "react";
import { Linking, Platform, Pressable, Text, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { tap } from "@/components/ui";
import { useApp } from "@/lib/store";
import { buildRecap, type Recap } from "@/shared/recap";
import { APP } from "@/shared/site";
import { flag, nameOf } from "@/shared/world";
import { FONT } from "@/theme";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const BURGUNDY = "#8b1e3f", INK = "#0b0b0c", CREAM = "#f4f1ea";

/** The lines of the share card, used by both the on-screen card and the image. */
function cardLines(r: Recap) {
  return [
    [`${r.days}`, r.days === 1 ? "day away" : "days away"],
    [`${r.trips.length}`, r.trips.length === 1 ? "trip" : "trips"],
    ...(r.longest ? [[`${r.longest.days} days`, `longest: ${r.longest.name}`]] : []),
    ...(r.topMonth != null ? [[MONTHS[r.topMonth], "busiest month"]] : []),
    ...(r.firstTime.length ? [[`${r.firstTime.length}`, r.firstTime.length === 1 ? "country for the first time" : "countries for the first time"]] : []),
  ] as [string, string][];
}

/** Draws the share card as a 1080×1920 story image in the browser. */
async function drawCard(r: Recap, who: string): Promise<Blob | null> {
  const c = document.createElement("canvas");
  c.width = 1080; c.height = 1920;
  const g = c.getContext("2d");
  if (!g) return null;
  const grad = g.createLinearGradient(0, 0, 0, 1920);
  grad.addColorStop(0, BURGUNDY); grad.addColorStop(0.62, "#3d0c1c"); grad.addColorStop(1, INK);
  g.fillStyle = grad; g.fillRect(0, 0, 1080, 1920);
  const font = (w: number, s: number) => `${w} ${s}px -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif`;
  g.fillStyle = "rgba(255,255,255,0.75)"; g.font = font(700, 34); g.fillText(`${APP.name.toUpperCase()} · ${r.year} RECAP`, 90, 170);
  g.fillStyle = CREAM; g.font = font(800, 300); g.fillText(String(r.countries.length), 80, 500);
  g.font = font(700, 64); g.fillText(r.countries.length === 1 ? "country" : "countries", 90, 590);
  g.font = font(400, 96);
  r.countries.slice(0, 14).forEach((cc, i) => g.fillText(flag(cc), 90 + (i % 7) * 130, 760 + Math.floor(i / 7) * 120));
  let y = r.countries.length > 7 ? 1060 : 940;
  for (const [big, small] of cardLines(r)) {
    g.fillStyle = CREAM; g.font = font(800, 72); g.fillText(big, 90, y);
    g.fillStyle = "rgba(255,255,255,0.7)"; g.font = font(500, 38); g.fillText(small.slice(0, 40), 90, y + 52);
    y += 150;
  }
  g.fillStyle = "rgba(255,255,255,0.85)"; g.font = font(700, 40); g.fillText(who ? `${who}'s year in travel` : "My year in travel", 90, 1800);
  g.fillStyle = "rgba(255,255,255,0.55)"; g.font = font(500, 32); g.fillText(`Plan yours on ${APP.name}`, 90, 1850);
  return new Promise((res) => c.toBlob((b) => res(b), "image/png"));
}

export default function RecapScreen() {
  const { profile, tripDocs, places } = useApp();
  const q = useLocalSearchParams<{ y?: string }>();
  const year = Number(q.y) || new Date().getFullYear();
  const r = useMemo(() => buildRecap(year, tripDocs, places), [year, tripDocs, places]);
  const [step, setStep] = useState(0);
  const [msg, setMsg] = useState("");
  const card = useRef(null);
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const who = profile?.name.split(" ")[0] ?? "";
  const text = `My ${r.year} in travel: ${r.countries.length} ${r.countries.length === 1 ? "country" : "countries"} ${r.countries.map(flag).join("")}, ${r.days} days away. Planned on ${APP.name} ✈️`;

  const slides: { big: string; small: string; extra?: string }[] = r.trips.length === 0 ? [] : [
    { big: `${r.year}`, small: `${who ? `${who}, here's` : "Here's"} your year in travel` },
    { big: `${r.countries.length}`, small: r.countries.length === 1 ? "country this year" : "countries this year", extra: r.countries.map((c) => `${flag(c)} ${nameOf(c)}`).join("\n") },
    { big: `${r.days}`, small: `days away from home. That's ${Math.round((r.days / 365) * 100)}% of your year.` },
    ...(r.longest ? [{ big: `${r.longest.days} days`, small: `Your longest trip: ${r.longest.name} ${flag(r.longest.country)}` }] : []),
    ...(r.topMonth != null ? [{ big: MONTHS[r.topMonth], small: "was your most travelled month" }] : []),
    ...(r.firstTime.length ? [{ big: `${r.firstTime.length} new`, small: r.firstTime.length === 1 ? "country you'd never been to before" : "countries you'd never been to before", extra: r.firstTime.map((c) => `${flag(c)} ${nameOf(c)}`).join("\n") }] : []),
  ];
  const last = slides.length; // the share card comes after the slides

  const shareImage = async () => {
    tap(); setMsg("");
    try {
      if (Platform.OS === "web") {
        const blob = await drawCard(r, who);
        if (!blob) return;
        const file = new File([blob], `${APP.name.toLowerCase()}-${r.year}-recap.png`, { type: "image/png" });
        const nav = navigator as Navigator & { canShare?: (d: object) => boolean };
        if (nav.canShare?.({ files: [file] })) { await nav.share({ files: [file], text }); return; }
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob); a.download = file.name; a.click();
        setMsg("Saved. Post it to your Instagram or TikTok story from your photos.");
        return;
      }
      const { captureRef } = await import("react-native-view-shot");
      const uri = await captureRef(card.current as never, { format: "png", quality: 1 });
      await Sharing.shareAsync(uri, { mimeType: "image/png", dialogTitle: `${r.year} recap` });
    } catch { /* cancelled */ }
  };

  const bg = { flex: 1, backgroundColor: INK } as const;
  if (r.trips.length === 0) {
    return (
      <View style={{ ...bg, padding: 28, paddingTop: insets.top + 60, gap: 16 }}>
        <Text style={{ ...FONT.displayBold, fontSize: 40, color: CREAM }}>Your {r.year} recap</Text>
        <Text style={{ ...FONT.body, fontSize: 17, lineHeight: 25, color: "rgba(255,255,255,0.8)" }}>
          It fills up as you travel. Finish a trip in {APP.name}, or mark the places you&apos;ve been this year on My map with their dates.
        </Text>
        <Pressable onPress={() => router.replace("/map")} style={{ alignSelf: "flex-start", backgroundColor: BURGUNDY, borderRadius: 16, paddingVertical: 14, paddingHorizontal: 20 }}>
          <Text style={{ ...FONT.bodySemi, fontSize: 16, color: "#fff" }}>Add places I&apos;ve been</Text>
        </Pressable>
        <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}><Text style={{ ...FONT.body, fontSize: 15, color: "rgba(255,255,255,0.6)" }}>Close</Text></Pressable>
      </View>
    );
  }

  const cardW = Math.min(width - 48, (height - insets.top - 260) * 9 / 16, 420);
  return (
    <View style={bg}>
      {/* Story progress */}
      <View style={{ flexDirection: "row", gap: 4, paddingHorizontal: 12, paddingTop: insets.top + 10 }}>
        {Array.from({ length: last + 1 }, (_, i) => <View key={i} style={{ flex: 1, height: 3, borderRadius: 2, backgroundColor: i <= step ? CREAM : "rgba(255,255,255,0.25)" }} />)}
      </View>
      <Pressable accessibilityLabel="Close" onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))} style={{ position: "absolute", right: 16, top: insets.top + 22, zIndex: 2, padding: 6 }}>
        <Text style={{ fontSize: 22, color: CREAM }}>✕</Text>
      </Pressable>

      {step < last ? (
        <Pressable style={{ flex: 1, justifyContent: "center", padding: 32, gap: 14 }} onPress={(e) => { tap(); setStep(e.nativeEvent.locationX < width / 3 ? Math.max(0, step - 1) : step + 1); }}>
          <Text style={{ ...FONT.displayBold, fontSize: slides[step].big.length > 6 ? 64 : 110, lineHeight: slides[step].big.length > 6 ? 70 : 116, color: step % 2 ? CREAM : "#e8a0b4" }}>{slides[step].big}</Text>
          <Text style={{ ...FONT.bodySemi, fontSize: 24, lineHeight: 31, color: CREAM }}>{slides[step].small}</Text>
          {slides[step].extra ? <Text style={{ ...FONT.body, fontSize: 18, lineHeight: 28, color: "rgba(255,255,255,0.8)" }}>{slides[step].extra}</Text> : null}
          <Text style={{ ...FONT.body, fontSize: 13, color: "rgba(255,255,255,0.45)", marginTop: 30 }}>Tap to continue</Text>
        </Pressable>
      ) : (
        <View style={{ flex: 1, alignItems: "center", paddingTop: 20, gap: 16 }}>
          <View ref={card} collapsable={false} style={{ width: cardW, aspectRatio: 9 / 16, borderRadius: 22, overflow: "hidden", backgroundColor: BURGUNDY, padding: cardW * 0.08, justifyContent: "space-between" }}>
            <View style={{ gap: 4 }}>
              <Text style={{ ...FONT.bodyBold, fontSize: cardW * 0.035, letterSpacing: 1.5, color: "rgba(255,255,255,0.75)" }}>{APP.name.toUpperCase()} · {r.year} RECAP</Text>
              <Text style={{ ...FONT.displayBold, fontSize: cardW * 0.28, lineHeight: cardW * 0.3, color: CREAM }}>{r.countries.length}</Text>
              <Text style={{ ...FONT.bodyBold, fontSize: cardW * 0.06, color: CREAM }}>{r.countries.length === 1 ? "country" : "countries"}</Text>
              <Text style={{ fontSize: cardW * 0.08, marginTop: 6 }}>{r.countries.slice(0, 14).map(flag).join(" ")}</Text>
            </View>
            <View style={{ gap: cardW * 0.025 }}>
              {cardLines(r).slice(0, 4).map(([big, small]) => (
                <View key={small}>
                  <Text style={{ ...FONT.displayBold, fontSize: cardW * 0.065, color: CREAM }}>{big}</Text>
                  <Text style={{ ...FONT.body, fontSize: cardW * 0.035, color: "rgba(255,255,255,0.75)" }} numberOfLines={1}>{small}</Text>
                </View>
              ))}
            </View>
            <Text style={{ ...FONT.bodySemi, fontSize: cardW * 0.035, color: "rgba(255,255,255,0.8)" }}>{who ? `${who}'s year in travel` : "My year in travel"} · {APP.name}</Text>
          </View>
          <View style={{ width: cardW, gap: 10 }}>
            <Pressable accessibilityRole="button" onPress={shareImage} style={{ backgroundColor: CREAM, borderRadius: 16, paddingVertical: 14, alignItems: "center" }}>
              <Text style={{ ...FONT.bodyBold, fontSize: 16, color: INK }}>Share to your story</Text>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={() => { tap(); Linking.openURL(`https://wa.me/?text=${encodeURIComponent(text)}`); }} style={{ borderWidth: 1, borderColor: "rgba(255,255,255,0.35)", borderRadius: 16, paddingVertical: 13, alignItems: "center" }}>
              <Text style={{ ...FONT.bodySemi, fontSize: 15, color: CREAM }}>Send on WhatsApp</Text>
            </Pressable>
            {msg ? <Text style={{ ...FONT.body, fontSize: 13, color: "rgba(255,255,255,0.7)", textAlign: "center" }}>{msg}</Text> : null}
            <Pressable onPress={() => setStep(0)}><Text style={{ ...FONT.body, fontSize: 14, color: "rgba(255,255,255,0.55)", textAlign: "center" }}>Watch again</Text></Pressable>
          </View>
        </View>
      )}
    </View>
  );
}
