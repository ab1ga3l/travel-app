// Passport control: choose passport and destination, and the answer lands as an entry stamp.
// Before choosing, see every place your passport opens, grouped by how easy it is.
import { router } from "expo-router";
import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { Animated, Easing, Linking, Platform, Pressable, Text, View } from "react-native";
import { MONO } from "@/components/BoardingPass";
import { CountryPicker } from "@/components/CountryPicker";
import { Icon } from "@/components/Icon";
import { Guilloche } from "@/components/PassportPage";
import { Body, Button, Card, H1, Muted, Row, Screen, tap } from "@/components/ui";
import { useApp, visaRow } from "@/lib/store";
import { COUNTRIES } from "@/shared/countries";
import { DESTINATIONS, GROUP_RULES, GUIDE } from "@/shared/visa";
import { scamsFor } from "@/shared/scams";
import { transitRule } from "@/shared/transit";
import { flag, nameOf, visaLabel, VISA_SOURCE, type VisaCode } from "@/shared/world";
import { FONT, tone, useTheme } from "@/theme";

const BASICS = ["Passport valid for at least 6 months after you return, with 2 blank pages", "A return or onward ticket", "Where you'll stay (booking or host's address)", "Proof you can pay for the trip (bank statement or card)", "Yellow fever card if you've been in a risk country"];
type Kind = "free" | "voa" | "online" | "embassy";
const kindOf = (v: VisaCode | undefined): Kind | null => (v == null ? null : typeof v === "number" || v === "vf" ? "free" : v === "voa" ? "voa" : v === "ev" || v === "eta" ? "online" : v === "vr" ? "embassy" : null);
const KINDS: { id: Kind; label: string; tone: "free" | "easy" | "hard" }[] = [
  { id: "free", label: "Visa-free", tone: "free" }, { id: "voa", label: "On arrival", tone: "free" },
  { id: "online", label: "Online", tone: "easy" }, { id: "embassy", label: "Embassy", tone: "hard" },
];
const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

/** The big entry stamp that thumps down when you pick a destination. */
function Stamp({ v, from, to }: { v: VisaCode | undefined; from: string; to: string }) {
  const t = useTheme();
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    a.setValue(0);
    Animated.timing(a, { toValue: 1, duration: 420, easing: Easing.out(Easing.back(2.2)), useNativeDriver: Platform.OS !== "web" }).start();
  }, [a, to, from]);
  const lab = visaLabel(v);
  const ink = tone(t, lab.tone);
  const k = kindOf(v);
  const big = k === "free" ? "VISA FREE" : k === "voa" ? "ON ARRIVAL" : k === "online" ? (v === "eta" ? "ETA ONLINE" : "eVISA") : k === "embassy" ? "VISA REQUIRED" : lab.tone === "none" ? "NO ENTRY" : "CHECK RULES";
  const small = typeof v === "number" ? `UP TO ${v} DAYS` : k === "voa" ? "PAY AT THE BORDER" : k === "online" ? "APPLY BEFORE YOU FLY" : k === "embassy" ? "APPLY 2–3 MONTHS AHEAD" : "ASK THE EMBASSY";
  const d = new Date();
  return (
    <View style={{ alignItems: "center", paddingVertical: 6 }}>
      <Animated.View style={{ opacity: a, transform: [{ scale: a.interpolate({ inputRange: [0, 1], outputRange: [1.7, 1] }) }, { rotate: "-7deg" }] }}>
        <View style={{ borderWidth: 3, borderColor: ink, borderRadius: 18, paddingHorizontal: 22, paddingVertical: 14, alignItems: "center", gap: 4, minWidth: 250 }}>
          <View style={{ position: "absolute", top: 4, left: 4, right: 4, bottom: 4, borderWidth: 1, borderColor: ink, borderRadius: 13 }} />
          <Text style={{ fontFamily: MONO, fontSize: 11, fontWeight: "700", letterSpacing: 2, color: ink }}>{flag(from)} {from}  →  {to} {flag(to)}</Text>
          <Text style={{ ...FONT.displayBold, fontSize: 30, letterSpacing: 1, color: ink }}>{big}</Text>
          <Text style={{ fontFamily: MONO, fontSize: 11.5, fontWeight: "700", letterSpacing: 1.2, color: ink }}>{small}</Text>
          <Text style={{ fontFamily: MONO, fontSize: 10, letterSpacing: 1, color: ink, opacity: 0.8 }}>CHECKED {String(d.getDate()).padStart(2, "0")} {MONTHS[d.getMonth()]} {d.getFullYear()}</Text>
        </View>
      </Animated.View>
    </View>
  );
}

export default function Visa() {
  const t = useTheme();
  const { profile } = useApp();
  const [from, setFrom] = useState(profile?.passport ?? "KE");
  const [to, setTo] = useState<string | undefined>(undefined);
  const [toCity, setToCity] = useState<string | undefined>(undefined);
  const [via, setVia] = useState<string | undefined>(undefined);
  const [viaCity, setViaCity] = useState<string | undefined>(undefined);
  const [browse, setBrowse] = useState<Kind>("free");
  const [ticks, setTicks] = useState<Record<string, boolean>>({});
  const row = useMemo(() => visaRow(from), [from]);
  const v = to ? (row[to] as VisaCode | undefined) : undefined;
  const k = kindOf(v);
  const deep = to ? DESTINATIONS.find((d) => d.code === to) : undefined;
  const rule = deep && (k === "embassy" || k === "online") ? GROUP_RULES[deep.group] : undefined;

  const groups = useMemo(() => {
    const out: Record<Kind, string[]> = { free: [], voa: [], online: [], embassy: [] };
    for (const [c, val] of Object.entries(row) as [string, VisaCode][]) { const kk = kindOf(val); if (kk && c !== from) out[kk].push(c); }
    const known = new Set(COUNTRIES.map((c) => c.code));
    for (const kk of Object.keys(out) as Kind[]) out[kk].sort((a, b) => Number(known.has(b)) - Number(known.has(a)) || nameOf(a).localeCompare(nameOf(b)));
    return out;
  }, [row, from]);

  const checklist = [...BASICS, ...(rule?.documents ?? []).filter((d) => !/^Passport valid/i.test(d))];
  const label = { fontFamily: MONO, fontSize: 9.5, letterSpacing: 1, color: "rgba(255,255,255,0.55)" } as const;

  return (
    <Screen>
      <H1>Passport control</H1>

      <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 8 }}>
        <View style={{ flex: 1 }}><CountryPicker label="Your passport" value={from} onChange={(c) => { setFrom(c); setTicks({}); }} /></View>
        <View style={{ paddingBottom: 14 }}><Icon name="arrow" color={t.muted} size={18} /></View>
        <View style={{ flex: 1 }}><CountryPicker label="Going to" cities value={to} city={toCity} onChange={(c, cityName) => { setTo(c); setToCity(cityName); setTicks({}); }} placeholder="Country or city" /></View>
      </View>

      {!to || to === from ? (
        <>
          {to === from && <Muted>That&apos;s your own passport&apos;s country. Welcome home!</Muted>}
          {/* What this passport opens */}
          <View style={{ borderRadius: 22, overflow: "hidden", backgroundColor: "#1c0911", borderWidth: 1, borderColor: "rgba(224,87,125,0.25)" }}>
            <Guilloche color={t.brandText} />
            <View style={{ padding: 16, gap: 14 }}>
              <Text style={{ ...FONT.bodySemi, fontSize: 15, color: "rgba(255,255,255,0.85)" }}>{flag(from)}  Where a {nameOf(from)} passport can go</Text>
              <View style={{ flexDirection: "row", gap: 8 }}>
                {KINDS.map((x) => (
                  <Pressable key={x.id} onPress={() => { tap(); setBrowse(x.id); }} style={{ flex: 1, alignItems: "center", paddingVertical: 10, borderRadius: 14, borderWidth: 1.5, borderColor: browse === x.id ? tone(t, x.tone) : "rgba(255,255,255,0.1)", backgroundColor: browse === x.id ? "rgba(255,255,255,0.06)" : "transparent" }}>
                    <Text style={{ ...FONT.displayBold, fontSize: 24, color: tone(t, x.tone) }}>{groups[x.id].length}</Text>
                    <Text style={{ ...label, color: "rgba(255,255,255,0.75)" }}>{x.label.toUpperCase()}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          </View>
          <Muted style={{ fontSize: 13 }}>Tap a stamp to check it.</Muted>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
            {groups[browse].slice(0, 60).map((c, i) => {
              const ink = tone(t, KINDS.find((x) => x.id === browse)!.tone);
              const val = row[c] as VisaCode;
              return (
                <Pressable key={c} onPress={() => { tap(); setTo(c); setToCity(undefined); }} style={{ width: "22.6%", aspectRatio: 1, borderRadius: 999, borderWidth: 1.5, borderColor: ink, borderStyle: i % 3 === 1 ? "dashed" : "solid", alignItems: "center", justifyContent: "center", transform: [{ rotate: `${((i * 41) % 17) - 8}deg` }] }}>
                  <Text style={{ fontSize: 20 }}>{flag(c)}</Text>
                  <Text numberOfLines={1} adjustsFontSizeToFit style={{ fontFamily: MONO, fontSize: 9, fontWeight: "700", color: ink, maxWidth: "80%" }}>{nameOf(c).toUpperCase()}</Text>
                  {typeof val === "number" && <Text style={{ fontFamily: MONO, fontSize: 8.5, color: ink }}>{val}D</Text>}
                </Pressable>
              );
            })}
          </View>
          {groups[browse].length > 60 && <Muted style={{ fontSize: 13 }}>+ {groups[browse].length - 60} more. Search above to check any country.</Muted>}
        </>
      ) : (
        <>
          {toCity && <Muted style={{ textAlign: "center", marginBottom: -6 }}>{toCity} is in {nameOf(to)}, so {nameOf(to)}&apos;s rules apply.</Muted>}
          <Stamp v={v} from={from} to={to} />

          {rule ? (
            /* Visa sticker: the key facts, laid out like the visa page in a passport */
            <View style={{ borderRadius: 18, overflow: "hidden", backgroundColor: "#1c0911", borderWidth: 1, borderColor: "rgba(224,87,125,0.25)" }}>
              <Guilloche color={t.brandText} />
              <View style={{ padding: 16, gap: 12 }}>
                <Text style={{ ...FONT.bodyBold, fontSize: 16, color: "#fff" }}>{rule.visaName}</Text>
                {[["STAY", rule.stay], ["FEE", rule.fee], ["PROCESSING", rule.processing], ["HOW TO APPLY", rule.howToApply]].map(([kk, val]) => (
                  <View key={kk} style={{ gap: 2 }}><Text style={label}>{kk}</Text><Text style={{ ...FONT.body, fontSize: 14.5, lineHeight: 20, color: "#f3e7ea" }}>{val}</Text></View>
                ))}
              </View>
            </View>
          ) : (
            <Card style={{ gap: 6 }}>
              <Text style={{ ...FONT.bodySemi, fontSize: 16, color: t.ink }}>
                {k === "free" ? `Just bring your passport${typeof v === "number" ? `. You can stay up to ${v} days.` : "."}` : k === "voa" ? "You get the visa when you land." : k === "online" ? "Apply on the official government website before you fly." : k === "embassy" ? "Apply at the embassy or visa centre before you travel." : "We don't have this route yet. Ask the embassy."}
              </Text>
              <Muted style={{ fontSize: 14 }}>
                {k === "voa" ? "Bring the fee in cash (often US dollars), your return ticket and where you're staying." : k === "online" ? "Most are approved within a few days. Fake sites charge extra, so check the web address." : k === "embassy" ? "Start 2–3 months before you fly and don't book non-refundable flights until it's approved." : "Border officers can still ask for your return ticket and hotel booking."}
              </Muted>
            </Card>
          )}

          <Row gap={8}>
            <Button label="Plan a trip here" onPress={() => router.push(`/trip/new?country=${to}`)} style={{ flex: 1 }} />
            <Button label="Country guide" kind="ghost" onPress={() => router.push(`/country/${to}`)} />
          </Row>

          {/* Checklist you can tick off */}
          <View style={{ gap: 10 }}>
            <Row gap={8}>
              <Text style={{ ...FONT.bodyBold, fontSize: 18, color: t.ink, flex: 1 }}>Your checklist</Text>
              <Muted style={{ fontSize: 13 }}>{checklist.filter((c) => ticks[c]).length}/{checklist.length}</Muted>
            </Row>
            <Card style={{ gap: 0, paddingVertical: 4 }}>
              {checklist.map((c, i) => (
                <Pressable key={c} onPress={() => { tap(); setTicks({ ...ticks, [c]: !ticks[c] }); }} style={{ flexDirection: "row", gap: 12, paddingVertical: 11, borderTopWidth: i ? 1 : 0, borderTopColor: t.line, alignItems: "flex-start" }}>
                  <View style={{ width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: ticks[c] ? t.go : t.lineStrong, backgroundColor: ticks[c] ? t.go : "transparent", alignItems: "center", justifyContent: "center", marginTop: 1 }}>
                    {ticks[c] && <Text style={{ color: "#000", fontSize: 12, fontWeight: "800" }}>✓</Text>}
                  </View>
                  <Text style={{ ...FONT.body, fontSize: 15, lineHeight: 21, color: ticks[c] ? t.muted : t.ink, flex: 1, textDecorationLine: ticks[c] ? "line-through" : "none" }}>{c}</Text>
                </Pressable>
              ))}
            </Card>
          </View>

          <View style={{ gap: 10 }}>
            {rule && <>
              <Fold title="Fees and payment"><Body style={{ fontSize: 15 }}>{rule.fee}</Body><Body style={{ fontSize: 15 }}>{rule.payment}</Body><Body style={{ fontSize: 15 }}>Money to show: {rule.money}</Body></Fold>
              <Fold title="Tips to get approved">{[...rule.tips, ...GUIDE.bestChance.slice(0, 3)].map((d) => <Body key={d} style={{ fontSize: 15 }}>•  {d}</Body>)}</Fold>
              <Fold title="Official sites">{rule.official.map((o) => <Pressable key={o.url} onPress={() => Linking.openURL(o.url)}><Text style={{ ...FONT.bodySemi, fontSize: 15, color: t.brandText }}>{o.label} ↗</Text></Pressable>)}</Fold>
            </>}
            <Fold title="Avoid visa scams">{GUIDE.scams.map((d) => <Body key={d} style={{ fontSize: 15 }}>🚩  {d}</Body>)}</Fold>
          </View>

          {/* Changing planes on the way */}
          <View style={{ gap: 10 }}>
            <Text style={{ ...FONT.bodyBold, fontSize: 18, color: t.ink }}>Changing planes on the way?</Text>
            <CountryPicker label="Connecting in (optional)" cities value={via} city={viaCity} onChange={(c, cityName) => { setVia(c); setViaCity(cityName); }} placeholder="e.g. Dubai, Doha, Istanbul, London" />
            {via && (() => {
              const tr = transitRule(from, via, visaRow(from)[via] as VisaCode);
              const ink = tr.airside === "ok" ? t.go : tr.airside === "visa" ? t.stop : t.ready;
              return (
                <Card style={{ gap: 8, borderColor: ink }}>
                  <Text style={{ ...FONT.bodyBold, fontSize: 16, color: ink }}>{tr.airside === "ok" ? "Staying in the airport: usually no visa" : tr.airside === "visa" ? "You need a transit visa" : "Check: you may need a transit visa"}</Text>
                  <Body style={{ fontSize: 15 }}>{tr.airsideText}</Body>
                  {tr.leaving ? <Muted style={{ fontSize: 14 }}>{tr.leaving}</Muted> : null}
                  {tr.official && <Pressable onPress={() => Linking.openURL(tr.official!.url)}><Text style={{ ...FONT.bodySemi, fontSize: 14, color: t.brandText }}>{tr.official.label} ↗</Text></Pressable>}
                  <Muted style={{ fontSize: 12 }}>Confirm with your airline before you fly. They check transit rules at check-in.</Muted>
                </Card>
              );
            })()}
          </View>

          {/* Tourist scams at the destination */}
          <View style={{ gap: 10 }}>
            <Text style={{ ...FONT.bodyBold, fontSize: 18, color: t.ink }}>Tourist scams in {nameOf(to)}</Text>
            <Card style={{ gap: 10 }}>{scamsFor(to).slice(0, 7).map((d) => <Body key={d} style={{ fontSize: 15 }}>🚩  {d}</Body>)}</Card>
          </View>
          <View>
          </View>
          <Muted style={{ fontSize: 12 }}>{VISA_SOURCE.name}, {VISA_SOURCE.updated}. Rules change: always confirm with the embassy before you book.</Muted>
          <Pressable onPress={() => { tap(); setTo(undefined); setToCity(undefined); }}><Text style={{ ...FONT.bodySemi, fontSize: 15, color: t.brandText }}>← See everywhere your passport can go</Text></Pressable>
        </>
      )}
    </Screen>
  );
}

/** A tap-to-open section. */
function Fold({ title, children }: { title: string; children: ReactNode }) {
  const t = useTheme();
  const [open, setOpen] = useState(false);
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
