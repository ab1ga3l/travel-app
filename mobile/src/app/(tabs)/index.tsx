// Home: your greeting, Plan a trip, your year recap (in December), one reminder, and your trips with countdowns.
// With no trips yet, places to go now.
import { router } from "expo-router";
import { useMemo, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Avatar } from "@/components/Avatar";
import { FadeIn } from "@/components/FadeIn";
import { daypart, HomeHero } from "@/components/HomeHero";
import { CountdownCard } from "@/components/CountdownCard";
import { ModeSwitch, modeOf } from "@/components/ModePicker";
import { Postcard } from "@/components/Postcard";
import { formDone, hasFlight, RETREAT_IDEAS } from "@/shared/teams";
import { Icon } from "@/components/Icon";
import { Poster } from "@/components/Poster";
import { Badge, Between, H2, Muted, Row, Screen, tap } from "@/components/ui";
import { useApp, useVisaRow } from "@/lib/store";
import { localDay, snapStreak } from "@/shared/badges";
import { dueDate, dueLabel, prepSteps } from "@/shared/travel";
import { useMoney } from "@/lib/useMoney";
import { COUNTRIES } from "@/shared/countries";
import { matchScore } from "@/shared/match";
import { countryPhoto } from "@/shared/photos";
import { daysUntil, tripPhase, type TripDoc } from "@/shared/tripTypes";
import { flag, nameOf, visaLabel, type VisaCode } from "@/shared/world";
import { buildRecap, recapYear } from "@/shared/recap";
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

type Group = "upcoming" | "planning" | "past";

export default function Home() {
  const t = useTheme();
  const { profile, tripDocs, places, saveProfile } = useApp();
  const [hidden, setHidden] = useState<string | null>(null);
  const [picked, setPicked] = useState<Group | null>(null);
  const row = useVisaRow(profile?.passport);
  const { usd } = useMoney();

  const picks = useMemo(() => COUNTRIES.filter((c) => c.code !== profile?.passport)
    .map((c) => ({ c, s: matchScore(c, profile?.vibes ?? []) + ease(row[c.code] as VisaCode) * 12 + (c.region === "africa" ? 4 : 0) }))
    .sort((a, b) => b.s - a.s).slice(0, 6).map((x) => x.c), [profile, row]);
  const ry = recapYear();
  const recap = useMemo(() => (ry ? buildRecap(ry, tripDocs, places) : null), [ry, tripDocs, places]);

  if (!profile) return null;
  const first = profile.name.split(" ")[0] || "traveller";
  const mode = modeOf(profile);
  const teams = mode === "teams";
  const mine = tripDocs.filter((x) => !!x.team === teams);
  const byStart = (a: TripDoc, b: TripDoc) => (a.start ?? "9").localeCompare(b.start ?? "9");
  const groups: Record<Group, TripDoc[]> = {
    upcoming: mine.filter((x) => ["now", "upcoming"].includes(tripPhase(x))).sort(byStart),
    planning: mine.filter((x) => tripPhase(x) === "planning"),
    past: mine.filter((x) => tripPhase(x) === "past").sort(byStart).reverse(),
  };
  const shown = (["upcoming", "planning", "past"] as Group[]).filter((k) => groups[k].length);
  const group: Group = picked && groups[picked].length ? picked : shown[0] ?? "upcoming";
  const next = groups.upcoming[0] ?? groups.planning[0];
  const part = daypart();
  const hello = part === "morning" ? "Good morning" : part === "day" ? "Good afternoon" : "Good evening";
  const nudge = nudgeFor(next, next ? (row[next.country] as VisaCode) : undefined, places);
  const LABEL: Record<Group, string> = { upcoming: "Coming up", planning: "Planning", past: "Been" };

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
            <Text style={{ ...FONT.body, fontSize: 13, color: "rgba(255,255,255,0.75)" }}>{teams ? "Attendees, visas, budget and duty of care" : "Where to stay, eat and go, inside your budget"}</Text>
          </View>
          <Icon name="arrow" color="#fff" size={22} />
        </Pressable>
      </FadeIn>

      {recap && recap.trips.length > 0 && !teams && (
        <FadeIn delay={160}>
          <Pressable accessibilityRole="button" onPress={() => { tap(); router.push(`/recap?y=${recap.year}`); }}
            style={({ pressed }) => ({ borderRadius: 20, backgroundColor: "#0b0b0c", borderWidth: 1, borderColor: t.brandText, padding: 16, flexDirection: "row", alignItems: "center", gap: 14, opacity: pressed ? 0.9 : 1 })}>
            <Text style={{ ...FONT.displayBold, fontSize: 34, color: "#e8a0b4" }}>{recap.countries.length}</Text>
            <View style={{ flex: 1 }}>
              <Text style={{ ...FONT.bodyBold, fontSize: 16, color: "#f4f1ea" }}>Your {recap.year} in travel is ready</Text>
              <Text style={{ ...FONT.body, fontSize: 13, color: "rgba(244,241,234,0.7)" }}>{recap.countries.map(flag).join(" ")} · tap to watch and share</Text>
            </View>
            <Icon name="arrow" color="#f4f1ea" size={20} />
          </Pressable>
        </FadeIn>
      )}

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

      {shown.length > 0 && (
        <FadeIn delay={220} style={{ gap: 12 }}>
          <Between>
            <H2>{teams ? "Your retreats" : "Your trips"}</H2>
            <Pressable onPress={() => { tap(); router.push("/join"); }} hitSlop={10}>
              <Text style={{ ...FONT.bodySemi, fontSize: 14, color: t.brandText }}>Join with a code</Text>
            </Pressable>
          </Between>
          {shown.length > 1 && (
            <View style={{ flexDirection: "row", backgroundColor: t.surface, borderRadius: 14, padding: 4, borderWidth: 1, borderColor: t.line }}>
              {shown.map((k) => (
                <Pressable key={k} onPress={() => { tap(); setPicked(k); }} style={{ flex: 1, paddingVertical: 9, borderRadius: 10, alignItems: "center", backgroundColor: group === k ? t.surface2 : "transparent" }}>
                  <Text style={{ ...FONT.bodySemi, fontSize: 14, color: group === k ? t.ink : t.muted }}>{LABEL[k]} · {groups[k].length}</Text>
                </Pressable>
              ))}
            </View>
          )}
          {groups[group].map((x) => <CountdownCard key={x.id} trip={x} />)}
        </FadeIn>
      )}

      {teams && next && (() => {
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

      {shown.length === 0 && (
        <FadeIn delay={260} style={{ gap: 12 }}>
          <Between>
            <H2>{teams ? "Popular with teams" : "Go now"}</H2>
            {!teams && <Pressable onPress={() => { tap(); router.push("/explore"); }} hitSlop={10}><Text style={{ ...FONT.bodySemi, fontSize: 15, color: t.brandText }}>See all</Text></Pressable>}
          </Between>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: teams ? 16 : 12, paddingRight: 18, paddingVertical: teams ? 8 : 0 }} style={{ marginHorizontal: -18, paddingHorizontal: 18 }}>
            {teams ? RETREAT_IDEAS.map((r, i) => (
              <Postcard key={r.place} code={r.country} name={r.place} photo={r.photo ?? countryPhoto(r.country)?.url} status={visaLabel(row[r.country] as VisaCode).label} color={tone(t, visaLabel(row[r.country] as VisaCode).tone)} price={`From ${r.from}`} width={190} tilt={i % 2 ? 1.2 : -1} onPress={() => router.push(`/team/new?country=${r.country}&place=${encodeURIComponent(r.place)}`)} />
            )) : picks.map((c) => {
              const v = visaLabel(row[c.code] as VisaCode);
              return (
                <Pressable key={c.code} onPress={() => { tap(); router.push(`/country/${c.code}`); }} style={{ width: 230 }}>
                  <Poster code={c.code} region={c.region} title={c.name} pill={`${usd(c.dailyBudget[1])}/day`} height={200} photo={countryPhoto(c.code)?.url} sub={<Badge label={v.label} t={v.tone} onDark />} />
                </Pressable>
              );
            })}
          </ScrollView>
          <Pressable onPress={() => { tap(); router.push("/join"); }} style={{ paddingVertical: 4 }}>
            <Text style={{ ...FONT.bodySemi, fontSize: 15, color: t.brandText }}>Got a code from a friend? Join their trip</Text>
          </Pressable>
        </FadeIn>
      )}
    </Screen>
  );
}
