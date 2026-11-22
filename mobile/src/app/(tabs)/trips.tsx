// Trips: your next trip up top with a countdown, then tabs for Upcoming, Planning and Past.
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { ActionRow } from "@/components/ActionRow";
import { Icon } from "@/components/Icon";
import { Poster } from "@/components/Poster";
import { Avatars, TripCard } from "@/components/TripCard";
import { Empty, H1, Progress, Screen, tap } from "@/components/ui";
import { useApp } from "@/lib/store";
import { countryByCode } from "@/shared/countries";
import { countryPhoto } from "@/shared/photos";
import { daysUntil, potRaised, READY_ITEMS, tripPhase, type TripDoc } from "@/shared/tripTypes";
import { nameOf } from "@/shared/world";
import { FONT, useTheme } from "@/theme";

type Tab = "upcoming" | "planning" | "past";

export default function Trips() {
  const t = useTheme();
  const { tripDocs } = useApp();
  const [picked, setTab] = useState<Tab | null>(null);
  const byStart = (a: TripDoc, b: TripDoc) => (a.start ?? "9").localeCompare(b.start ?? "9");
  const groups: Record<Tab, TripDoc[]> = {
    upcoming: tripDocs.filter((x) => ["now", "upcoming"].includes(tripPhase(x))).sort(byStart),
    planning: tripDocs.filter((x) => tripPhase(x) === "planning"),
    past: tripDocs.filter((x) => tripPhase(x) === "past").sort(byStart).reverse(),
  };
  const next = groups.upcoming[0] ?? groups.planning[0];
  const tab: Tab = picked ?? (groups.upcoming.length ? "upcoming" : groups.planning.length ? "planning" : groups.past.length ? "past" : "upcoming");

  return (
    <Screen>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <H1>Trips</H1>
        <Pressable accessibilityLabel="Plan a new trip" onPress={() => { tap(); router.push("/trip/new"); }} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: t.brand, alignItems: "center", justifyContent: "center" }}>
          <Text style={{ color: t.onBrand, fontSize: 26, lineHeight: 28 }}>+</Text>
        </Pressable>
      </View>

      {tripDocs.length === 0 ? (
        <View style={{ gap: 12 }}>
          <Empty emoji="🧳" title="No trips yet" text="Describe a trip and Aviora plans it, or join your friends with their code." />
          <ActionRow icon="sparkle" title="Plan a trip" sub="Describe it and Aviora builds it" primary onPress={() => router.push("/trip/new")} />
          <ActionRow icon="key" title="Join a friend's trip" sub="Use the code they sent you" onPress={() => router.push("/join")} />
        </View>
      ) : (
        <>
          {next && <NextTrip trip={next} />}

          <View style={{ flexDirection: "row", backgroundColor: t.surface, borderRadius: 14, padding: 4, borderWidth: 1, borderColor: t.line }}>
            {(["upcoming", "planning", "past"] as Tab[]).map((k) => (
              <Pressable key={k} onPress={() => { tap(); setTab(k); }} style={{ flex: 1, paddingVertical: 9, borderRadius: 10, alignItems: "center", backgroundColor: tab === k ? t.surface2 : "transparent" }}>
                <Text style={{ ...FONT.bodySemi, fontSize: 14, color: tab === k ? t.ink : t.muted }}>{k[0].toUpperCase() + k.slice(1)} · {groups[k].length}</Text>
              </Pressable>
            ))}
          </View>
          {groups[tab].length === 0
            ? <Empty emoji={tab === "past" ? "📸" : "🗓️"} title={tab === "past" ? "No past trips yet" : tab === "planning" ? "Nothing in planning" : "Nothing booked yet"} text={tab === "planning" ? "Trips without dates show here." : undefined} />
            : groups[tab].map((x) => <TripCard key={x.id} t={x} />)}
          <ActionRow icon="key" title="Join a friend's trip" sub="Use the code they sent you" onPress={() => router.push("/join")} />
        </>
      )}
    </Screen>
  );
}

function NextTrip({ trip }: { trip: TripDoc }) {
  const t = useTheme();
  const d = daysUntil(trip.start);
  const ready = Math.round((trip.members.reduce((a, m) => a + READY_ITEMS.filter((i) => trip.checklist[m.id]?.[i.id]).length, 0) / Math.max(1, trip.members.length * READY_ITEMS.length)) * 100);
  const pot = trip.pot.target ? Math.min(100, Math.round((potRaised(trip) / trip.pot.target) * 100)) : null;
  return (
    <Pressable onPress={() => { tap(); router.push(`/trip/${trip.id}`); }}>
      <Poster code={trip.country} seedKey={trip.country + trip.id.slice(0, 4)} region={countryByCode(trip.country)?.region ?? "africa"} title={trip.name} height={260} photo={countryPhoto(trip.country)?.url}
        pill={tripPhase(trip) === "now" ? "On the trip 🎉" : d != null && d >= 0 ? `${d} ${d === 1 ? "day" : "days"} to go` : "Next up"}
        sub={
          <View style={{ gap: 10 }}>
            <Text style={{ ...FONT.bodyMedium, fontSize: 14, color: "rgba(255,255,255,0.85)" }}>{nameOf(trip.country)}{trip.start ? ` · ${trip.start}` : ""}</Text>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={{ ...FONT.bodyMedium, fontSize: 12, color: "rgba(255,255,255,0.8)" }}>Ready {ready}%</Text>
                <Progress value={ready} color="#34c759" />
              </View>
              {pot != null && (
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={{ ...FONT.bodyMedium, fontSize: 12, color: "rgba(255,255,255,0.8)" }}>Pot {pot}%</Text>
                  <Progress value={pot} color="#ffffff" />
                </View>
              )}
              <Avatars names={trip.members.map((m) => m.name)} size={28} />
              <Icon name="chevron" color="#ffffff" size={20} />
            </View>
          </View>
        } />
    </Pressable>
  );
}
