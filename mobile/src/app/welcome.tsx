// Step 2: three swipeable intro slides about what the app does. Skippable.
import { useRef, useState } from "react";
import { type NativeScrollEvent, type NativeSyntheticEvent, Pressable, ScrollView, type ScrollViewInstance, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Badge, Between, Body, Button, Card, H1, Muted, Progress, Row, Strong, tap } from "@/components/ui";
import { useApp, visaRow } from "@/lib/store";
import { COUNTRIES } from "@/shared/countries";
import { flag, nameOf, visaLabel, type VisaCode } from "@/shared/world";
import { FONT, R, useTheme, withAlpha } from "@/theme";

// Best guess at the person's passport before they tell us: the phone's region, else Kenya.
function guessPassport() {
  try {
    const region = new Intl.Locale(Intl.DateTimeFormat().resolvedOptions().locale).maximize().region;
    if (region && Object.keys(visaRow(region)).length) return region;
  } catch {}
  return "KE";
}

function VisaArt({ passport }: { passport: string }) {
  const row = visaRow(passport);
  // One of each kind, easiest first: visa-free, on arrival, online, visa needed.
  const kind = (v: VisaCode) => (typeof v === "number" || v === "vf" ? 0 : v === "voa" ? 1 : v === "ev" || v === "eta" ? 2 : v === "vr" ? 3 : 9);
  const pool = COUNTRIES.map((c) => c.code).filter((c) => c !== passport && row[c] != null);
  const out: string[] = [];
  for (const k of [0, 1, 2, 3]) { const c = pool.find((x) => kind(row[x] as VisaCode) === k); if (c) out.push(c); }
  for (const c of pool) if (out.length < 4 && !out.includes(c)) out.push(c);
  out.sort((a, b) => kind(row[a] as VisaCode) - kind(row[b] as VisaCode));
  return (
    <Card style={{ gap: 12 }}>
      <Muted>{flag(passport)}  {nameOf(passport)} passport</Muted>
      {out.map((c) => { const v = visaLabel(row[c] as VisaCode); return <Between key={c}><Strong>{flag(c)}  {nameOf(c)}</Strong><Badge label={v.label} t={v.tone} /></Between>; })}
    </Card>
  );
}
function CrewArt() {
  const t = useTheme();
  return (
    <Card style={{ gap: 14 }}>
      <Between>
        <Strong>Zanzibar birthday trip</Strong>
        <Row>{["A", "W", "Z", "N"].map((x, i) => <View key={x} style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: t.brand, alignItems: "center", justifyContent: "center", borderWidth: 2, borderColor: t.surface, marginLeft: i ? -8 : 0 }}><Text style={{ ...FONT.bodyBold, fontSize: 13, color: t.onBrand }}>{x}</Text></View>)}</Row>
      </Between>
      <View style={{ gap: 6 }}>
        <Between><Muted>Group pot</Muted><Muted>3 of 4 paid</Muted></Between>
        <Progress value={75} />
      </View>
      <View style={{ gap: 6 }}>
        <Between><Muted>Sunset dhow cruise?</Muted><Muted>4 votes</Muted></Between>
        <Progress value={80} color={t.go} />
      </View>
    </Card>
  );
}
function MapArt() {
  return (
    <Card style={{ gap: 12 }}>
      <Row gap={8} wrap>{["TZ", "RW", "ZA", "TH", "GH"].map((c) => <Text key={c} style={{ fontSize: 28 }}>{flag(c)}</Text>)}</Row>
      <Strong>5 countries · 2.6% of the world</Strong>
      <Muted>Snap a photo on every trip to keep your streak going.</Muted>
    </Card>
  );
}

const SLIDES = [
  { title: "Know where your passport can go", text: "See where you can go visa-free, get a visa on arrival or apply online, and exactly what the rest need.", Art: VisaArt },
  { title: "Plan it with your people", text: "Share a code, split the money, vote on plans, and let Aviora build the itinerary.", Art: CrewArt },
  { title: "Collect the world", text: "Map everywhere you've been, save your snaps and find hidden gems from real travellers.", Art: MapArt },
];

export default function Welcome() {
  const t = useTheme();
  const { markIntroSeen } = useApp();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const ref = useRef<ScrollViewInstance>(null);
  const [i, setI] = useState(0);
  const [passport] = useState(guessPassport);
  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => setI(Math.round(e.nativeEvent.contentOffset.x / width));
  const go = (n: number) => { ref.current?.scrollTo({ x: n * width, animated: true }); setI(n); };
  const last = i === SLIDES.length - 1;

  return (
    <View style={{ flex: 1, backgroundColor: t.bg, paddingTop: insets.top + 8, paddingBottom: insets.bottom + 16 }}>
      <View style={{ flexDirection: "row", justifyContent: "flex-end", paddingHorizontal: 18 }}>
        <Button label="Skip" kind="ghost" small onPress={markIntroSeen} />
      </View>
      <ScrollView ref={ref} horizontal pagingEnabled showsHorizontalScrollIndicator={false} onMomentumScrollEnd={onScroll} onScroll={onScroll} scrollEventThrottle={64} style={{ flex: 1 }}>
        {SLIDES.map(({ title, text, Art }) => (
          <View key={title} style={{ width, paddingHorizontal: 22, justifyContent: "center", gap: 26 }}>
            <View style={{ borderRadius: R.lg, borderWidth: 1, borderColor: t.line, padding: 20, backgroundColor: withAlpha(t.brand, 0.08) }}><Art passport={passport} /></View>
            <View style={{ gap: 10 }}>
              <H1 style={{ fontSize: 30, lineHeight: 35 }}>{title}</H1>
              <Body style={{ color: t.muted }}>{text}</Body>
            </View>
          </View>
        ))}
      </ScrollView>
      <View style={{ paddingHorizontal: 22, gap: 18 }}>
        <Row gap={6} style={{ justifyContent: "center" }}>
          {SLIDES.map((_, n) => <Pressable key={n} onPress={() => { tap(); go(n); }} hitSlop={8} style={{ width: n === i ? 26 : 8, height: 8, borderRadius: 4, backgroundColor: n === i ? t.brand : t.line }} />)}
        </Row>
        <Button label={last ? "Get started" : "Next"} onPress={() => (last ? markIntroSeen() : go(i + 1))} style={{ alignSelf: "stretch" }} />
      </View>
    </View>
  );
}
