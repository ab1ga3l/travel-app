// Trips: your next trip up top with a countdown, then tabs for Upcoming, Planning and Past.
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { ActionRow } from "@/components/ActionRow";
import { BoardingPass } from "@/components/BoardingPass";
import { NextTripCard } from "@/components/TripCard";
import { modeOf } from "@/components/ModePicker";
import { Empty, H1, Screen, tap } from "@/components/ui";
import { useApp } from "@/lib/store";
import { tripPhase, type TripDoc } from "@/shared/tripTypes";
import { FONT, useTheme } from "@/theme";

type Tab = "upcoming" | "planning" | "past";

export default function Trips() {
  const t = useTheme();
  const { tripDocs, profile } = useApp();
  const [picked, setTab] = useState<Tab | null>(null);
  const byStart = (a: TripDoc, b: TripDoc) => (a.start ?? "9").localeCompare(b.start ?? "9");
  const groups: Record<Tab, TripDoc[]> = {
    upcoming: tripDocs.filter((x) => ["now", "upcoming"].includes(tripPhase(x))).sort(byStart),
    planning: tripDocs.filter((x) => tripPhase(x) === "planning"),
    past: tripDocs.filter((x) => tripPhase(x) === "past").sort(byStart).reverse(),
  };
  const teams = modeOf(profile) === "teams";
  const pick = (l: TripDoc[]) => l.find((x) => !!x.team === teams) ?? l[0];
  const next = pick(groups.upcoming) ?? pick(groups.planning);
  const tab: Tab = picked ?? (groups.upcoming.length ? "upcoming" : groups.planning.length ? "planning" : groups.past.length ? "past" : "upcoming");

  return (
    <Screen>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <H1>Trips</H1>
        <Pressable accessibilityLabel="Plan a new trip" onPress={() => { tap(); router.push(modeOf(profile) === "teams" ? "/team/new" : "/trip/new"); }} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: t.brand, alignItems: "center", justifyContent: "center" }}>
          <Text style={{ color: t.onBrand, fontSize: 26, lineHeight: 28 }}>+</Text>
        </Pressable>
      </View>

      {tripDocs.length === 0 ? (
        <View style={{ gap: 12 }}>
          <Empty emoji="🧳" title="No trips yet" text="Describe a trip and Aviora plans it, or join your friends with their code." />
          <ActionRow icon="aviora" title="Plan a trip" sub="Describe it and Aviora builds it" primary onPress={() => router.push("/trip/new")} />
          <ActionRow icon="key" title="Join a friend's trip" sub="Use the code they sent you" onPress={() => router.push("/join")} />
          <ActionRow icon="briefcase" title="Plan a company retreat" sub="For teams: attendees, visas, budget, duty of care" onPress={() => router.push("/team/new")} />
        </View>
      ) : (
        <>
          {next && <NextTripCard trip={next} />}

          <View style={{ flexDirection: "row", backgroundColor: t.surface, borderRadius: 14, padding: 4, borderWidth: 1, borderColor: t.line }}>
            {(["upcoming", "planning", "past"] as Tab[]).map((k) => (
              <Pressable key={k} onPress={() => { tap(); setTab(k); }} style={{ flex: 1, paddingVertical: 9, borderRadius: 10, alignItems: "center", backgroundColor: tab === k ? t.surface2 : "transparent" }}>
                <Text style={{ ...FONT.bodySemi, fontSize: 14, color: tab === k ? t.ink : t.muted }}>{k[0].toUpperCase() + k.slice(1)} · {groups[k].length}</Text>
              </Pressable>
            ))}
          </View>
          {groups[tab].length === 0
            ? <Empty emoji={tab === "past" ? "📸" : "🗓️"} title={tab === "past" ? "No past trips yet" : tab === "planning" ? "Nothing in planning" : "Nothing booked yet"} text={tab === "planning" ? "Trips without dates show here." : undefined} />
            : groups[tab].map((x) => <BoardingPass key={x.id} trip={x} />)}
          <ActionRow icon="key" title="Join a friend's trip" sub="Use the code they sent you" onPress={() => router.push("/join")} />
          <ActionRow icon="briefcase" title="Plan a company retreat" sub="For teams: attendees, visas, budget, duty of care" onPress={() => router.push("/team/new")} />
        </>
      )}
    </Screen>
  );
}
