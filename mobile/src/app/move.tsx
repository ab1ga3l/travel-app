// Move abroad: a few questions, then a plan: routes, costs in your currency, timeline, settling in, scams.
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { ActionRow } from "@/components/ActionRow";
import { CountryPicker } from "@/components/CountryPicker";
import { Badge, Between, Body, Button, Card, Chip, H1, H2, Label, Muted, Progress, Row, Screen, Stat } from "@/components/ui";
import { useApp, useVisaRow } from "@/lib/store";
import { useMoney } from "@/lib/useMoney";
import { countryByCode } from "@/shared/countries";
import { EXTRAS } from "@/shared/countryExtras";
import { nameOf, visaLabel, type VisaCode } from "@/shared/world";
import { FONT, useTheme } from "@/theme";

type Why = "work" | "remote" | "study" | "business" | "family" | "retire";
const WHYS: [Why, string][] = [["work", "💼 A job"], ["remote", "💻 Remote work"], ["study", "🎓 Study"], ["business", "🚀 Business"], ["family", "💞 Family"], ["retire", "🌴 Slow down"]];
const ROUTE_HINT: Record<Why, RegExp> = {
  work: /work|employ|skill|talent|job|class d|h-1b|express entry/i, remote: /nomad|remote|digital/i, study: /stud/i,
  business: /invest|business|entrepreneur|start|eb-5|class g/i, family: /depend|family|spouse|partner/i, retire: /retire|passive|pension|rentista|income/i,
};
const SCAMS = [
  "Anyone who “guarantees” a visa for a fee. Only governments decide.",
  "Job offers that ask you to pay for your work permit. Real employers pay.",
  "Landlords who want a deposit before you've seen the place.",
  "Unofficial visa websites that charge several times the real fee.",
];
const SETTLE = ["Get a local SIM and mobile money or a bank account", "Register with your embassy", "Find a doctor and get health cover", "Learn 20 phrases in the local language", "Join a community group from home", "Sort out tax: where you pay and what you declare"];

export default function Move() {
  const t = useTheme();
  const { profile } = useApp();
  const row = useVisaRow(profile?.passport);
  const { usd } = useMoney();
  const [to, setTo] = useState<string | undefined>(undefined);
  const [why, setWhy] = useState<Why>("work");
  const [months, setMonths] = useState(6);
  const [people, setPeople] = useState(1);
  const [plan, setPlan] = useState(false);
  const [done, setDone] = useState<Record<string, boolean>>({});
  const ex = to ? EXTRAS[to] : undefined;
  const c = to ? countryByCode(to) : undefined;

  if (!plan || !to || !ex || !c) {
    return (
      <Screen header padBottom={60}>
        <H1>Thinking of moving?</H1>
        <Muted>Answer four quick questions and get a plan: the right visa route, real costs and a timeline.</Muted>
        <CountryPicker label="Where to?" value={to} onChange={setTo} placeholder="Choose a country" />
        {to && !EXTRAS[to] && <Muted>We don&apos;t have a move guide for {nameOf(to)} yet. Try another country.</Muted>}
        <View style={{ gap: 8 }}><Label>Why are you moving?</Label><Row gap={8} wrap>{WHYS.map(([w, l]) => <Chip key={w} label={l} on={why === w} onPress={() => setWhy(w)} />)}</Row></View>
        <View style={{ gap: 8 }}><Label>When?</Label><Row gap={8} wrap>{[[3, "In 3 months"], [6, "In 6 months"], [12, "In a year"], [24, "Someday"]].map(([m, l]) => <Chip key={m} label={l as string} on={months === m} onPress={() => setMonths(m as number)} />)}</Row></View>
        <View style={{ gap: 8 }}><Label>Who&apos;s moving?</Label><Row gap={8} wrap>{[[1, "Just me"], [2, "Me and a partner"], [3, "Family of 3"], [4, "Family of 4+"]].map(([n, l]) => <Chip key={n} label={l as string} on={people === n} onPress={() => setPeople(n as number)} />)}</Row></View>
        <Button label="Make my move plan" disabled={!to || !EXTRAS[to]} onPress={() => setPlan(true)} style={{ alignSelf: "stretch" }} />
      </Screen>
    );
  }

  const routes = [...ex.living.routes].sort((x, y) => Number(ROUTE_HINT[why].test(y)) - Number(ROUTE_HINT[why].test(x)));
  const scale = people === 1 ? 1 : people === 2 ? 1.6 : 1.6 + (people - 2) * 0.35;
  const monthly = ex.living.monthlyUSD * scale;
  const v = visaLabel(row[to] as VisaCode);
  const steps: [string, string][] = [
    [months >= 1 ? `${months} months before` : "Now", "Pick your route and read the official immigration site."],
    [`${Math.max(1, Math.round(months * 0.8))} months before`, "Do a scouting trip of 1–2 weeks to test neighbourhoods."],
    [`${Math.max(1, Math.round(months * 0.6))} months before`, "Gather documents: passport valid 12+ months, police clearance, certificates, bank statements."],
    [`${Math.max(1, Math.round(months * 0.4))} months before`, "Apply for your visa or permit. Book a month of short-term housing."],
    ["Moving week", "Health insurance, flights, tell your bank, then land, get a SIM and settle in."],
  ];

  return (
    <Screen header padBottom={60}>
      <H1>Moving to {c.name}</H1>
      <Muted>{ex.living.note}</Muted>
      <Row gap={10}>
        <Stat value={usd(monthly)} label={`a month for ${people === 1 ? "one person" : `${people} people`}`} />
        <Stat value={usd(monthly * 3 + 600 * people)} label="to set up (deposit, first month, permits)" />
      </Row>

      <H2>Your routes in</H2>
      <Card style={{ gap: 4, paddingVertical: 8 }}>
        {routes.map((r, i) => (
          <Between key={r} style={{ paddingVertical: 10, borderTopWidth: i ? 1 : 0, borderTopColor: t.line }}>
            <Body style={{ flex: 1 }}>{r}</Body>{i === 0 && ROUTE_HINT[why].test(r) ? <Badge label="Best fit" t="free" /> : null}
          </Between>
        ))}
        <Muted style={{ fontSize: 12, paddingTop: 4 }}>To visit first with your passport: {v.label}. Routes are real programmes as of November 2026; confirm rules and fees on the official site.</Muted>
      </Card>

      <H2>Timeline</H2>
      <View>
        {steps.map(([when, what], i) => (
          <View key={i} style={{ flexDirection: "row", gap: 12 }}>
            <View style={{ alignItems: "center", width: 20 }}>
              <View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: i === 0 ? t.brand : t.surface, borderWidth: 2, borderColor: i === 0 ? t.brand : t.lineStrong, marginTop: 3 }} />
              {i < steps.length - 1 && <View style={{ flex: 1, width: 2, backgroundColor: t.line }} />}
            </View>
            <View style={{ flex: 1, gap: 3, paddingBottom: 18 }}>
              <Text style={{ ...FONT.bodySemi, fontSize: 14, color: t.brandText }}>{when}</Text>
              <Body style={{ fontSize: 15 }}>{what}</Body>
            </View>
          </View>
        ))}
      </View>

      <H2>Settling in</H2>
      <Card style={{ gap: 0, paddingVertical: 4 }}>
        {SETTLE.map((s, i) => (
          <Pressable key={s} onPress={() => setDone({ ...done, [s]: !done[s] })} style={{ flexDirection: "row", gap: 12, paddingVertical: 11, borderTopWidth: i ? 1 : 0, borderTopColor: t.line }}>
            <View style={{ width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: done[s] ? t.go : t.lineStrong, backgroundColor: done[s] ? t.go : "transparent", alignItems: "center", justifyContent: "center" }}>{done[s] && <Text style={{ color: "#000", fontSize: 12, fontWeight: "800" }}>✓</Text>}</View>
            <Text style={{ ...FONT.body, fontSize: 15, color: done[s] ? t.muted : t.ink, flex: 1, textDecorationLine: done[s] ? "line-through" : "none" }}>{s}</Text>
          </Pressable>
        ))}
      </Card>
      <H2>Culture</H2>
      <Card style={{ gap: 8 }}>{[...ex.dos.map((d) => `👍🏾  ${d}`), ...ex.donts.map((d) => `🙅🏾  ${d}`)].map((d) => <Body key={d} style={{ fontSize: 15 }}>{d}</Body>)}</Card>
      <H2>Scams to avoid</H2>
      <Card style={{ gap: 8 }}>{SCAMS.map((s) => <Body key={s} style={{ fontSize: 15 }}>🚩  {s}</Body>)}</Card>

      <ActionRow icon="compass" title="Plan a scouting trip" sub={`1–2 weeks in ${c.name} before you commit`} primary onPress={() => router.push(`/trip/new?country=${to}&name=${encodeURIComponent(`Scouting ${c.name}`)}`)} />
      <ActionRow icon="chat" title="Ask people who moved" sub="The community knows what you wish you knew" onPress={() => router.push("/community")} />
      <Button label="Change answers" kind="ghost" onPress={() => setPlan(false)} />
    </Screen>
  );
}
