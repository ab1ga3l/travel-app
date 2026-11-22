// Visa check: pick passport and destination, get one clear answer, open details only if you need them.
import { router } from "expo-router";
import { type ReactNode, useState } from "react";
import { Linking, Pressable, Text, View } from "react-native";
import { CountryPicker } from "@/components/CountryPicker";
import { Icon } from "@/components/Icon";
import { Body, Button, Card, H1, Muted, Row, Screen, tap } from "@/components/ui";
import { useApp, visaRow } from "@/lib/store";
import { DESTINATIONS, GROUP_RULES, GUIDE } from "@/shared/visa";
import { flag, nameOf, visaLabel, VISA_SOURCE, type VisaCode } from "@/shared/world";
import { FONT, tone, useTheme, withAlpha } from "@/theme";

const BASICS = ["Passport valid for at least 6 months after you return", "A return or onward ticket", "Where you'll stay (booking or host's address)", "Proof you can pay for the trip (bank statement or card)", "Yellow fever card if you've been in a risk country"];

export default function Visa() {
  const t = useTheme();
  const { profile } = useApp();
  const [from, setFrom] = useState(profile?.passport ?? "KE");
  const [to, setTo] = useState<string | undefined>(undefined);
  const v = to ? (visaRow(from)[to] as VisaCode | undefined) : undefined;
  const label = visaLabel(v);
  const deep = to ? DESTINATIONS.find((d) => d.code === to) : undefined;
  const rule = deep ? GROUP_RULES[deep.group] : undefined;
  const needs = v === "vr" || v === "ev" || v === "eta";
  const color = tone(t, label.tone);
  const headline = label.tone === "free" ? (v === "voa" ? "Visa on arrival" : "No visa needed") : label.tone === "easy" ? "Apply online first" : label.tone === "hard" ? "Visa needed" : label.tone === "none" ? "Entry not allowed" : "Check with the embassy";
  const detail = label.tone === "free"
    ? `${nameOf(from)} passports can visit ${to ? nameOf(to) : ""}${typeof v === "number" ? ` for up to ${v} days` : ""} without applying in advance.`
    : label.tone === "easy" ? "Apply on the official government website before you fly. Fake sites charge more, so check the address."
    : label.tone === "hard" ? "Apply at the embassy or visa centre before you travel. Start 2–3 months early." : "";

  return (
    <Screen>
      <H1>Visa check</H1>
      <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 8 }}>
        <View style={{ flex: 1 }}><CountryPicker label="Passport" value={from} onChange={setFrom} /></View>
        <View style={{ paddingBottom: 14 }}><Icon name="arrow" color={t.muted} size={18} /></View>
        <View style={{ flex: 1 }}><CountryPicker label="Going to" value={to} onChange={setTo} placeholder="Choose" /></View>
      </View>

      {!to ? (
        <Muted>Pick where you&apos;re going to see if you need a visa with your {nameOf(from)} passport.</Muted>
      ) : to === from ? (
        <Muted>That&apos;s your home country. No visa needed!</Muted>
      ) : (
        <>
          <View style={{ borderRadius: 22, padding: 18, gap: 10, backgroundColor: withAlpha(color, 0.12), borderWidth: 1, borderColor: withAlpha(color, 0.35) }}>
            <Row gap={10}>
              <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: color, alignItems: "center", justifyContent: "center" }}>
                <Icon name={label.tone === "free" ? "check" : label.tone === "easy" ? "edit" : "lock"} color="#000" size={18} />
              </View>
              <Text style={{ ...FONT.bodyBold, fontSize: 22, color: t.ink, flex: 1 }}>{headline}</Text>
            </Row>
            <Text style={{ ...FONT.body, fontSize: 16, lineHeight: 22, color: t.ink }}>{flag(from)} → {flag(to)}  {detail}</Text>
            {rule && needs && (
              <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
                {[["Stay", rule.stay.split(",")[0]], ["Fee", rule.fee.split(",")[0]], ["Takes", rule.processing.split(".")[0]]].map(([k, val]) => (
                  <View key={k} style={{ backgroundColor: t.surface, borderRadius: 12, paddingVertical: 8, paddingHorizontal: 10, flexGrow: 1, flexBasis: "45%" }}>
                    <Text style={{ ...FONT.bodyMedium, fontSize: 12, color: t.muted }}>{k}</Text>
                    <Text style={{ ...FONT.bodySemi, fontSize: 14, color: t.ink }}>{val}</Text>
                  </View>
                ))}
              </View>
            )}
            <Row gap={8}>
              <Button label="Plan a trip" small onPress={() => router.push(`/trip/new?country=${to}`)} />
              <Button label="Country guide" kind="ghost" small onPress={() => router.push(`/country/${to}`)} />
            </Row>
          </View>
          <Muted style={{ fontSize: 12 }}>{VISA_SOURCE.name}, {VISA_SOURCE.updated}. Rules change: always confirm with the embassy before you book.</Muted>

          <View style={{ gap: 10 }}>
            <Fold title="What to bring" open>{BASICS.map((b) => <Body key={b} style={{ fontSize: 15 }}>☐  {b}</Body>)}</Fold>
            {rule && needs && <>
              <Fold title={`Documents for the ${rule.visaName.split(" (")[0]}`}>{rule.documents.map((d) => <Body key={d} style={{ fontSize: 15 }}>☐  {d}</Body>)}</Fold>
              <Fold title="How to apply"><Body style={{ fontSize: 15 }}>{rule.howToApply}</Body></Fold>
              <Fold title="Fees and payment"><Body style={{ fontSize: 15 }}>{rule.fee}</Body><Body style={{ fontSize: 15 }}>{rule.payment}</Body><Body style={{ fontSize: 15 }}>Money to show: {rule.money}</Body></Fold>
              <Fold title="Tips to get approved">{[...rule.tips, ...GUIDE.bestChance.slice(0, 3)].map((d) => <Body key={d} style={{ fontSize: 15 }}>•  {d}</Body>)}</Fold>
              <Fold title="Official sites">{rule.official.map((o) => <Pressable key={o.url} onPress={() => Linking.openURL(o.url)}><Text style={{ ...FONT.bodySemi, fontSize: 15, color: t.brandText }}>{o.label} ↗</Text></Pressable>)}</Fold>
            </>}
            <Fold title="Avoid visa scams">{GUIDE.scams.map((d) => <Body key={d} style={{ fontSize: 15 }}>🚩  {d}</Body>)}</Fold>
          </View>
        </>
      )}
    </Screen>
  );
}

/** A tap-to-open section. */
function Fold({ title, children, open: start = false }: { title: string; children: ReactNode; open?: boolean }) {
  const t = useTheme();
  const [open, setOpen] = useState(start);
  return (
    <Card style={{ gap: open ? 10 : 0, paddingVertical: 14 }}>
      <Pressable onPress={() => { tap(); setOpen(!open); }} style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <Text style={{ ...FONT.bodySemi, fontSize: 16, color: t.ink, flex: 1 }}>{title}</Text>
        <View style={{ transform: [{ rotate: open ? "90deg" : "0deg" }] }}><Icon name="chevron" color={t.muted} size={18} /></View>
      </Pressable>
      {open ? <View style={{ gap: 8 }}>{children}</View> : null}
    </Card>
  );
}
