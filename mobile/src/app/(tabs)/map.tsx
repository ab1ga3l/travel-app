// My map: where you've been, are going and dream of. Stats, stamps, badges and streaks.
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import { Modal, Pressable, ScrollView, Share, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MONO } from "@/components/BoardingPass";
import { CountryPicker } from "@/components/CountryPicker";
import { Guilloche, Stamps } from "@/components/PassportPage";
import Svg, { Circle } from "react-native-svg";
import { Badge, Between, Button, Card, Chip, Eyebrow, Field, H1, H2, H3, Hi, Muted, Progress, Row, Screen, Segments, Stat } from "@/components/ui";
import { WorldMap } from "@/components/WorldMap";
import { newId, useApp, useVisaRow, type PlaceStatus } from "@/lib/store";
import { badgesFor, snapStreak, travelStreak } from "@/shared/badges";
import { CONTINENTS, continentOf } from "@/shared/geo";
import { APP } from "@/shared/site";
import { flag, nameOf, visaLabel, type VisaCode } from "@/shared/world";
import { FONT, tone, useTheme, withAlpha } from "@/theme";

const STATUS: [PlaceStatus, string][] = [["been", "✅ Been"], ["going", "🧳 Going"], ["dream", "✨ Dream"]];

export default function MyMap() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { profile, places, tripDocs, upsertPlace, removePlace } = useApp();
  const row = useVisaRow(profile?.passport);
  const [mode, setMode] = useState<"travels" | "passport">("travels");
  const [picked, setPicked] = useState<string | null>(null);
  const [year, setYear] = useState("");

  const been = useMemo(() => Array.from(new Set(places.filter((p) => p.status === "been").map((p) => p.country))), [places]);
  const streak = travelStreak(places);
  const snapDays = snapStreak(places);
  const snaps = places.flatMap((p) => (p.snaps ?? []).map((sn) => ({ ...sn, country: p.country }))).sort((a, b) => b.at.localeCompare(a.at));
  const badges = badgesFor(places, tripDocs, streak);
  const pct = ((been.length / 195) * 100).toFixed(1);
  const statusColor = { been: t.brandText, going: t.ready, dream: withAlpha(t.ink, 0.55) };

  const colors = useMemo(() => {
    const m: Record<string, string> = {};
    if (mode === "travels") for (const s of ["dream", "going", "been"] as PlaceStatus[]) for (const p of places.filter((x) => x.status === s)) m[p.country] = statusColor[s];
    else { for (const [c, v] of Object.entries(row) as [string, VisaCode][]) m[c] = tone(t, visaLabel(v).tone); for (const c of been) m[c] = t.crew; }
    if (profile?.passport) m[profile.passport] = t.ink;
    return m;
  }, [mode, places, row, been, profile?.passport, t]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!profile) return null;
  const existing = picked ? places.find((p) => p.country === picked) : undefined;
  const setStatus = (code: string, status: PlaceStatus) => upsertPlace({ id: existing?.id ?? newId(), country: code, status, start: status === "been" && /^\d{4}$/.test(year) ? `${year}-01-01` : existing?.start });
  const conts = Object.entries(CONTINENTS).map(([name, list]) => ({ name, n: been.filter((c) => continentOf(c) === name).length, of: list.length }));
  const share = () => Share.share({ message: `I've been to ${been.length} countries (${pct}% of the world) 🌍 ${been.map(flag).join("")}\nMapped on ${APP.name}.` });

  return (
    <Screen>
      <Between>
        <H1>My map</H1>
        <Pressable accessibilityRole="button" onPress={() => router.push(`/recap?y=${new Date().getFullYear()}`)} style={{ borderRadius: 999, borderWidth: 1, borderColor: t.brandText, paddingHorizontal: 12, paddingVertical: 7 }}>
          <Text style={{ ...FONT.bodySemi, fontSize: 13, color: t.brandText }}>✨ {new Date().getFullYear()} recap</Text>
        </Pressable>
      </Between>
      {/* Travel record */}
      <View style={{ borderRadius: 22, overflow: "hidden", backgroundColor: "#1c0911", borderWidth: 1, borderColor: "rgba(224,87,125,0.25)" }}>
        <Guilloche color={t.brandText} />
        <View style={{ padding: 16, gap: 12 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
            <Text style={{ ...FONT.bodySemi, fontSize: 13, color: "rgba(255,255,255,0.75)" }}>Travel record</Text>
            <Pressable onPress={share} disabled={!been.length}><Text style={{ ...FONT.bodySemi, fontSize: 13, color: been.length ? t.brandText : "rgba(255,255,255,0.3)" }}>Share ↗</Text></Pressable>
          </View>
          <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 8 }}>
            <Text style={{ ...FONT.displayBold, fontSize: 54, lineHeight: 58, color: "#fff" }}>{pct}%</Text>
            <Text style={{ ...FONT.body, fontSize: 15, color: "rgba(255,255,255,0.7)", paddingBottom: 10 }}>of the world</Text>
          </View>
          <View style={{ flexDirection: "row", borderTopWidth: 1, borderTopColor: "rgba(255,255,255,0.1)", paddingTop: 12 }}>
            {[[String(been.length), "COUNTRIES"], [`${conts.filter((c) => c.n).length}/6`, "CONTINENTS"], [snapDays ? `🔥${snapDays}` : streak ? `🔥${streak}` : "0", snapDays ? "DAY STREAK" : "YEAR STREAK"]].map(([n, l], i) => (
              <View key={l} style={{ flex: 1, gap: 2, borderLeftWidth: i ? 1 : 0, borderLeftColor: "rgba(255,255,255,0.1)", paddingLeft: i ? 12 : 0 }}>
                <Text style={{ ...FONT.displayBold, fontSize: 22, color: "#fff" }}>{n}</Text>
                <Text style={{ fontFamily: MONO, fontSize: 9.5, letterSpacing: 1, color: "rgba(255,255,255,0.55)" }}>{l}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>
      <Segments items={[["travels", "🗺️ My travels"], ["passport", "🛂 Where I can go"]]} value={mode} onChange={setMode} />
      <Card style={{ padding: 10 }}>
        <WorldMap colors={colors} onPick={setPicked} />
        <Row gap={12} wrap style={{ paddingHorizontal: 6 }}>
          {(mode === "travels" ? [[t.brandText, "Been"], [t.ready, "Going"], [withAlpha(t.ink, 0.55), "Dream"], [t.ink, "Home"]] : [[t.go, "Visa-free"], [t.ready, "eVisa"], [t.stop, "Visa needed"], [t.crew, "Been"], [t.ink, "Home"]]).map(([c, l]) => (
            <Row key={l} gap={5}><View style={{ width: 9, height: 9, borderRadius: 3, backgroundColor: c }} /><Muted style={{ fontSize: 12 }}>{l}</Muted></Row>
          ))}
        </Row>
      </Card>
      <CountryPicker value={undefined} placeholder="＋ Add a country you've been to" onChange={setPicked} />

      {snaps.length > 0 && (
        <View style={{ gap: 10 }}>
          <H2>Snaps</H2>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingRight: 18 }} style={{ marginRight: -18 }}>
            {snaps.slice(0, 30).map((sn) => (
              <View key={sn.uri + sn.at} style={{ width: 128, backgroundColor: "#f3ede2", padding: 6, paddingBottom: 8, borderRadius: 3, gap: 6, transform: [{ rotate: `${((sn.at.charCodeAt(18) || 0) % 7) - 3}deg` }], marginVertical: 6 }}>
                <Image source={{ uri: sn.uri }} style={{ width: 116, height: 128 }} contentFit="cover" />
                <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 2 }}>
                  <Text style={{ fontSize: 15 }}>{flag(sn.country)}</Text>
                  <Text style={{ fontFamily: MONO, fontSize: 10.5, color: "#6b5f4c" }}>{sn.at.slice(5, 10).split("-").reverse().join("/")}</Text>
                </View>
              </View>
            ))}
          </ScrollView>
        </View>
      )}

      <H2>Continents</H2>
      <View style={{ flexDirection: "row", flexWrap: "wrap", rowGap: 14 }}>
        {conts.map((c) => {
          const R0 = 30, C = 2 * Math.PI * R0, k = Math.min(1, c.n / Math.max(1, c.of));
          return (
            <View key={c.name} style={{ width: "33.33%", alignItems: "center", gap: 6 }}>
              <View style={{ width: 76, height: 76, alignItems: "center", justifyContent: "center" }}>
                <Svg width={76} height={76} style={{ position: "absolute", transform: [{ rotate: "-90deg" }] }}>
                  <Circle cx={38} cy={38} r={R0} stroke={t.surface2} strokeWidth={6} fill="none" />
                  {c.n > 0 && <Circle cx={38} cy={38} r={R0} stroke={t.brandText} strokeWidth={6} fill="none" strokeLinecap="round" strokeDasharray={`${Math.max(4, C * k)} ${C}`} />}
                </Svg>
                <Text style={{ ...FONT.displayBold, fontSize: 18, color: c.n ? t.ink : t.muted }}>{c.n}</Text>
              </View>
              <Text style={{ ...FONT.bodySemi, fontSize: 13, color: t.ink }}>{c.name}</Text>
              <Text style={{ fontFamily: MONO, fontSize: 10, color: t.muted }}>{c.n}/{c.of}</Text>
            </View>
          );
        })}
      </View>

      <View style={{ gap: 12 }}>
        <H2>Passport stamps</H2>
        <Stamps codes={been} onPress={() => {}} max={60} />
      </View>

      <H2>Badges · {badges.filter((b) => b.earned).length}/{badges.length}</H2>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
        {badges.map((b) => (
          <View key={b.id} style={{ width: "31%", alignItems: "center", gap: 4, opacity: b.earned ? 1 : 0.4 }}>
            <View style={{ width: 78, height: 78, borderRadius: 39, backgroundColor: b.earned ? t.brand : t.surface, alignItems: "center", justifyContent: "center", borderWidth: 3, borderColor: b.earned ? "#5c1229" : t.line }}>
              <View style={{ position: "absolute", width: 64, height: 64, borderRadius: 32, borderWidth: 1.5, borderStyle: "dashed", borderColor: b.earned ? "rgba(255,255,255,0.55)" : t.lineStrong }} />
              <Text style={{ fontSize: 28 }}>{b.emoji}</Text>
            </View>
            <Text style={{ ...FONT.bodyBold, fontSize: 12, color: t.ink, textAlign: "center" }}>{b.name}</Text>
            <Text style={{ ...FONT.body, fontSize: 10.5, color: t.muted, textAlign: "center" }}>{b.how}{!b.earned && b.progress ? ` · ${b.progress}` : ""}</Text>
          </View>
        ))}
      </View>

      <Modal visible={!!picked} transparent animationType="slide" onRequestClose={() => setPicked(null)}>
        <Pressable style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.45)" }} onPress={() => setPicked(null)} />
        {picked && (
          <View style={{ backgroundColor: t.surface, borderTopLeftRadius: 26, borderTopRightRadius: 26, padding: 20, paddingBottom: insets.bottom + 20, gap: 14, borderWidth: 1, borderColor: t.line }}>
            <View style={{ alignSelf: "center", width: 40, height: 5, borderRadius: 3, backgroundColor: t.lineStrong }} />
            <Between><H3>{flag(picked)}  {nameOf(picked)}</H3>{picked !== profile.passport && <Badge label={visaLabel(row[picked] as VisaCode).label} t={visaLabel(row[picked] as VisaCode).tone} />}</Between>
            <Row gap={8} wrap>
              {STATUS.map(([s, l]) => <Chip key={s} label={l} on={existing?.status === s} onPress={() => setStatus(picked, s)} />)}
              {existing && <Chip label="Remove" onPress={() => { removePlace(existing.id); setPicked(null); }} />}
            </Row>
            <Field label="Year you went (for streaks)" value={year} onChangeText={(v) => setYear(v.replace(/\D/g, "").slice(0, 4))} placeholder={existing?.start?.slice(0, 4) ?? String(new Date().getFullYear())} keyboardType="number-pad" />
            <Button label="📸 Add a snap" kind="soft" small onPress={async () => {
              const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: "images", quality: 0.6 });
              if (res.canceled || !res.assets[0]) return;
              const place = existing ?? { id: newId(), country: picked, status: "been" as PlaceStatus };
              upsertPlace({ ...place, snaps: [...(place.snaps ?? []), { uri: res.assets[0].uri, at: new Date().toISOString() }] });
            }} />
            <Row gap={10}>
              <Button label="Plan a trip" kind="soft" small onPress={() => { const c = picked; setPicked(null); router.push(`/trip/new?country=${c}`); }} />
              <Button label="Country guide" kind="ghost" small onPress={() => { const c = picked; setPicked(null); router.push(`/country/${c}`); }} />
              <Button label="Done" small onPress={() => setPicked(null)} />
            </Row>
          </View>
        )}
      </Modal>
    </Screen>
  );
}
