// Home: animated artwork with your greeting, your next trip, what your passport unlocks, and places to go now.
import { router } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Avatar } from "@/components/Avatar";
import { FadeIn } from "@/components/FadeIn";
import { daypart, HomeHero } from "@/components/HomeHero";
import { BoardingPass } from "@/components/BoardingPass";
import { ModeSwitch, modeOf } from "@/components/ModePicker";
import { Postcard } from "@/components/Postcard";
import { formDone, hasFlight, RETREAT_IDEAS } from "@/shared/teams";
import { Icon } from "@/components/Icon";
import { Poster } from "@/components/Poster";
import { NextTripCard } from "@/components/TripCard";
import { Badge, Between, Card, H2, Muted, Row, Screen, tap } from "@/components/ui";
import { WorldMap } from "@/components/WorldMap";
import { useApp, useVisaRow } from "@/lib/store";
import { localDay, snapStreak } from "@/shared/badges";
import { dueDate, dueLabel, prepSteps } from "@/shared/travel";
import { useMoney } from "@/lib/useMoney";
import { COUNTRIES } from "@/shared/countries";
import { matchScore } from "@/shared/match";
import { countryPhoto } from "@/shared/photos";
import { daysUntil, tripPhase, type TripDoc } from "@/shared/tripTypes";
import { flag, nameOf, visaLabel, VISA_SOURCE, type VisaCode } from "@/shared/world";
import type { Place } from "@/shared/types";
import { FONT, tone, useTheme } from "@/theme";

const kind = (v: VisaCode | undefined) => (v == null ? 9 : typeof v === "number" || v === "vf" ? 0 : v === "voa" ? 1 : v === "ev" || v === "eta" ? 2 : v === "vr" ? 3 : 9);
const ease = (v: VisaCode | undefined) => [3, 3, 2, 1][kind(v)] ?? 1;

type Nudge = { emoji: string; title: string; sub: string; go: string };

/** The one thing that most needs doing right now, or nothing. */
function nudgeFor(trip: TripDoc | undefined, visa: VisaCode | undefined, places: Place[]): Nudge | null {
  if (trip) {
    // A dated step from the trip's "before you fly" plan that's due soon or overdue.
    const me = trip.members.find((m) => m.role === "owner") ?? trip.members[0];
    if (trip.start && me) {
      const step = prepSteps(trip, me.passport, visa).find((st) => {
        if (trip.checklist[me.id]?.[st.id]) return false;
        const due = dueDate(trip, st);
        return !!due && due.getTime() - Date.now() < 21 * 864e5;
      });
      if (step) return { emoji: step.emoji, title: step.title, sub: `${dueLabel(dueDate(trip, step))} · ${nameOf(trip.country)} trip`, go: `/trip/${trip.id}` };
    }
    const d = daysUntil(trip.start);
    const soon = d == null || d <= 120;
    const k = kind(visa);
    if (soon && k === 3) return { emoji: "🛂", title: `${nameOf(trip.country)} needs a visa`, sub: "Apply at the embassy 2–3 months before you fly. See what to prepare.", go: `/country/${trip.country}` };
    if (soon && k === 2) return { emoji: "🛂", title: `Get your ${nameOf(trip.country)} eVisa`, sub: "Apply online before you fly. It's quick, but don't leave it late.", go: `/country/${trip.country}` };
    if (!trip.start) return { emoji: "📅", title: `Pick dates for ${trip.name}`, sub: "Dates unlock the countdown, the checklist and flight prices.", go: `/trip/${trip.id}` };
    if (trip.members.length < 2) return trip.team
      ? { emoji: "📋", title: "Add your attendees", sub: "Paste them from a spreadsheet in the Team tab.", go: `/trip/${trip.id}` }
      : { emoji: "👯🏾", title: "Invite your friends", sub: `Share the code ${trip.code} and they join in seconds.`, go: `/trip/${trip.id}` };
    if (trip.pot.target > 0) {
      const paid = new Set(trip.pot.contributions.filter((c) => c.status === "confirmed").map((c) => c.memberId));
      const owe = trip.members.find((m) => !paid.has(m.id));
      if (owe) return { emoji: "💰", title: `${owe.name.split(" ")[0]} hasn't paid into the pot`, sub: "Send a reminder on WhatsApp from the Pot tab.", go: `/trip/${trip.id}` };
    }
    const open = trip.proposals.find((p) => !p.revealed);
    if (open) return { emoji: "🗳️", title: `Vote open: ${open.title}`, sub: "Cast your vote before it closes.", go: `/trip/${trip.id}` };
  }
  const streak = snapStreak(places);
  const today = localDay(new Date());
  const snappedToday = places.some((p) => (p.snaps ?? []).some((s) => localDay(new Date(s.at)) === today));
  if (streak > 0 && !snappedToday) return { emoji: "🔥", title: `Keep your ${streak}-day streak`, sub: "Add a snap today so it doesn't reset.", go: "/map" };
  return null;
}

/** Counts up from 0 to `to` when it appears. */
function CountUp({ to, style }: { to: number; style: object }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    let raf = 0;
    const t0 = Date.now();
    const step = () => {
      const k = Math.min(1, (Date.now() - t0) / 1100);
      setN(Math.round(to * (1 - (1 - k) ** 3)));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return <Text style={style}>{n}</Text>;
}

export default function Home() {
  const t = useTheme();
  const { profile, tripDocs, places, saveProfile } = useApp();
  const [hidden, setHidden] = useState<string | null>(null);
  const row = useVisaRow(profile?.passport);
  const { usd } = useMoney();

  const counts = useMemo(() => {
    const c = [0, 0, 0, 0];
    for (const [code, v] of Object.entries(row) as [string, VisaCode][]) if (code !== profile?.passport && kind(v) < 4) c[kind(v)]++;
    return c;
  }, [row, profile?.passport]);

  const colors = useMemo(() => {
    const m: Record<string, string> = {};
    for (const [code, v] of Object.entries(row) as [string, VisaCode][]) m[code] = tone(t, visaLabel(v).tone);
    if (profile?.passport) m[profile.passport] = t.ink;
    return m;
  }, [row, profile?.passport, t]);

  const picks = useMemo(() => COUNTRIES.filter((c) => c.code !== profile?.passport)
    .map((c) => ({ c, s: matchScore(c, profile?.vibes ?? []) + ease(row[c.code] as VisaCode) * 12 + (c.region === "africa" ? 4 : 0) }))
    .sort((a, b) => b.s - a.s).slice(0, 6).map((x) => x.c), [profile, row]);

  if (!profile) return null;
  const first = profile.name.split(" ")[0] || "traveller";
  const mode = modeOf(profile);
  const teams = mode === "teams";
  const live = tripDocs.filter((x) => tripPhase(x) !== "past").sort((a, b) => (a.start ?? "9").localeCompare(b.start ?? "9"));
  const next = live.find((x) => !!x.team === teams);
  const retreats = live.filter((x) => x.team);
  const part = daypart();
  const hello = part === "morning" ? "Good morning" : part === "day" ? "Good afternoon" : "Good evening";
  const nudge = nudgeFor(next, next ? (row[next.country] as VisaCode) : undefined, places);
  const tiles = [
    { n: counts[0], label: "visa-free", color: t.go },
    { n: counts[1], label: "on arrival", color: t.go },
    { n: counts[2], label: "eVisa", color: t.ready },
  ];

  return (
    <Screen padBottom={150}>
      <FadeIn>
        <HomeHero part={part}>
          <View style={{ flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", gap: 12 }}>
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={{ ...FONT.bodySemi, fontSize: 15, color: "#fff", textShadowColor: "rgba(0,0,0,0.6)", textShadowRadius: 8 }}>{hello}, {first} {flag(profile.passport)}</Text>
              <Text style={{ ...FONT.displayBold, fontSize: 28, lineHeight: 32, color: "#fff", textShadowColor: "rgba(0,0,0,0.5)", textShadowRadius: 10 }}>{teams ? (profile.employer ? `${profile.employer}'s next retreat` : "Your team's next retreat") : "Where are we going next?"}</Text>
            </View>
            <Pressable onPress={() => { tap(); router.push("/profile"); }} hitSlop={10} accessibilityLabel="Your profile">
              <Avatar profile={profile} size={44} ring={false} />
            </Pressable>
          </View>
        </HomeHero>
      </FadeIn>

      {(profile.usesTeams || teams) && (
        <FadeIn delay={60}>
          <ModeSwitch value={mode} onChange={(m) => saveProfile({ ...profile, mode: m, usesTeams: true })} />
        </FadeIn>
      )}

      <FadeIn delay={120}>
        <Pressable accessibilityRole="button" onPress={() => { tap(); router.push(teams ? "/team/new" : "/trip/new"); }}
          style={({ pressed }) => ({ flexDirection: "row", alignItems: "center", gap: 14, backgroundColor: t.brand, borderRadius: 20, paddingVertical: 16, paddingHorizontal: 18, transform: [{ scale: pressed ? 0.98 : 1 }] })}>
          <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: "rgba(255,255,255,0.16)", alignItems: "center", justifyContent: "center" }}>
            <Icon name={teams ? "briefcase" : "aviora"} color="#fff" size={22} />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={{ ...FONT.displayBold, fontSize: 17, color: "#fff" }}>{teams ? "Plan a company retreat" : "Plan a trip"}</Text>
            <Text style={{ ...FONT.body, fontSize: 13, color: "rgba(255,255,255,0.75)" }}>{teams ? "Attendees, visas, budget and duty of care" : "Describe it and Aviora builds it"}</Text>
          </View>
          <Icon name="arrow" color="#fff" size={22} />
        </Pressable>
      </FadeIn>

      {nudge && hidden !== nudge.title && (
        <FadeIn delay={180}>
          <Pressable onPress={() => { tap(); router.push(nudge.go as never); }} style={{ flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: t.surface, borderRadius: 18, borderWidth: 1, borderColor: t.line, padding: 14 }}>
            <View style={{ width: 42, height: 42, borderRadius: 12, backgroundColor: t.surface2, alignItems: "center", justifyContent: "center" }}><Text style={{ fontSize: 21 }}>{nudge.emoji}</Text></View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={{ ...FONT.bodySemi, fontSize: 15, color: t.ink }}>{nudge.title}</Text>
              <Muted style={{ fontSize: 13 }}>{nudge.sub}</Muted>
            </View>
            <Pressable onPress={() => { tap(); setHidden(nudge.title); }} hitSlop={12} accessibilityLabel="Hide this reminder">
              <Text style={{ fontSize: 18, color: t.muted }}>×</Text>
            </Pressable>
          </Pressable>
        </FadeIn>
      )}

      {next && <FadeIn delay={220}><NextTripCard trip={next} /></FadeIn>}

      {teams ? (
        <>
          {next && (() => {
            const ppl = next.members.filter((m) => m.status !== "declined");
            const items: [string, string, boolean][] = [
              [`${next.members.filter((m) => m.status === "confirmed").length}/${next.members.length}`, "confirmed", next.members.every((m) => m.status === "confirmed")],
              [`${next.members.filter(formDone).length}/${next.members.length}`, "details in", next.members.every(formDone)],
              [`${ppl.filter((m) => hasFlight(next, m)).length}/${ppl.length}`, "flights added", ppl.every((m) => hasFlight(next, m))],
            ];
            return (
              <FadeIn delay={320} style={{ gap: 12 }}>
                <H2>Team at a glance</H2>
                <Row gap={10}>
                  {items.map(([n, l, ok]) => (
                    <Pressable key={l} onPress={() => { tap(); router.push(`/trip/${next.id}`); }} style={{ flex: 1, backgroundColor: t.surface, borderRadius: 18, borderWidth: 1, borderColor: t.line, paddingVertical: 14, paddingHorizontal: 12, gap: 2 }}>
                      <Text style={{ ...FONT.displayBold, fontSize: 24, color: ok ? t.go : t.ink }}>{n}</Text>
                      <Muted style={{ fontSize: 13 }}>{l}</Muted>
                    </Pressable>
                  ))}
                </Row>
              </FadeIn>
            );
          })()}
          {retreats.length > 1 && (
            <FadeIn delay={360} style={{ gap: 10 }}>
              <H2>All retreats</H2>
              {retreats.filter((x) => x.id !== next?.id).map((x) => <BoardingPass key={x.id} trip={x} />)}
            </FadeIn>
          )}
          <FadeIn delay={420} style={{ gap: 12 }}>
            <H2>Popular with teams</H2>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 16, paddingRight: 18, paddingVertical: 8 }} style={{ marginHorizontal: -18, paddingHorizontal: 18 }}>
              {RETREAT_IDEAS.map((r, i) => (
                <Postcard key={r.place} code={r.country} name={r.place} photo={r.photo ?? countryPhoto(r.country)?.url} status={visaLabel(row[r.country] as VisaCode).label} color={tone(t, visaLabel(row[r.country] as VisaCode).tone)} price={`From ${r.from}`} width={190} tilt={i % 2 ? 1.2 : -1} onPress={() => router.push(`/team/new?country=${r.country}&place=${encodeURIComponent(r.place)}`)} />
              ))}
            </ScrollView>
          </FadeIn>
        </>
      ) : (
      <>
      <FadeIn delay={320} style={{ gap: 12 }}>
        <H2>Your passport unlocks</H2>
        <Row gap={10}>
          {tiles.map((x) => (
            <Pressable key={x.label} onPress={() => { tap(); router.push("/visa"); }} style={{ flex: 1, backgroundColor: t.surface, borderRadius: 18, borderWidth: 1, borderColor: t.line, paddingVertical: 14, paddingHorizontal: 12, gap: 2 }}>
              <CountUp to={x.n} style={{ ...FONT.displayBold, fontSize: 28, color: x.color }} />
              <Muted style={{ fontSize: 13 }}>{x.label}</Muted>
            </Pressable>
          ))}
        </Row>
        <Card style={{ padding: 8, gap: 8 }}>
          <WorldMap colors={colors} onPick={(c) => router.push(`/country/${c}`)} />
          <Between style={{ paddingHorizontal: 6, paddingBottom: 4 }}>
            <Row gap={10} wrap>
              {[[t.go, "Visa-free"], [t.ready, "eVisa"], [t.stop, "Visa"], [t.ink, "Home"]].map(([c, l]) => (
                <Row key={l} gap={5}><View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: c }} /><Muted style={{ fontSize: 12 }}>{l}</Muted></Row>
              ))}
            </Row>
          </Between>
        </Card>
        <Muted style={{ fontSize: 12 }}>Tap a country · Data {VISA_SOURCE.updated}</Muted>
      </FadeIn>

      <FadeIn delay={420} style={{ gap: 12 }}>
        <Between>
          <H2>Go now</H2>
          <Pressable onPress={() => { tap(); router.push("/explore"); }} hitSlop={10}>
            <Text style={{ ...FONT.bodySemi, fontSize: 15, color: t.brandText }}>See all</Text>
          </Pressable>
        </Between>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12, paddingRight: 18 }} style={{ marginHorizontal: -18, paddingHorizontal: 18 }}>
          {picks.map((c) => {
            const v = visaLabel(row[c.code] as VisaCode);
            return (
              <Pressable key={c.code} onPress={() => { tap(); router.push(`/country/${c.code}`); }} style={{ width: 230 }}>
                <Poster code={c.code} region={c.region} title={c.name} pill={`${usd(c.dailyBudget[1])}/day`} height={200} photo={countryPhoto(c.code)?.url} sub={<Badge label={v.label} t={v.tone} onDark />} />
              </Pressable>
            );
          })}
        </ScrollView>
      </FadeIn>
      </>
      )}
    </Screen>
  );
}
