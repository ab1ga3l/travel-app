// A trip's dashboard: Plan · Ready · Vote · Pot · Split · Safety · Crew.
import { Stack, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { Pressable, View } from "react-native";
import { Icon } from "@/components/Icon";
import { shareTrip } from "@/lib/shareTrip";
import { EditTripSheet } from "@/components/trip/EditTripSheet";
import { Poster } from "@/components/Poster";
import { readyPct, tripPill } from "@/components/TripCard";
import { ChatTab } from "@/components/trip/ChatTab";
import { CrewTab } from "@/components/trip/CrewTab";
import { PageTab } from "@/components/trip/PageTab";
import { PlanTab } from "@/components/trip/PlanTab";
import { PotTab } from "@/components/trip/PotTab";
import { ReadyTab } from "@/components/trip/ReadyTab";
import { TravelTab } from "@/components/trip/TravelTab";
import { TeamTab } from "@/components/trip/TeamTab";
import { SafetyPanel } from "@/components/trip/SafetyPanel";
import { SplitTab } from "@/components/trip/SplitTab";
import { VoteTab } from "@/components/trip/VoteTab";
import { Empty, Row, Screen, Segments, Stat, tap } from "@/components/ui";
import { useApp } from "@/lib/store";
import { countryByCode } from "@/shared/countries";
import { OCCASIONS } from "@/shared/site";
import { potRaised, tripPhase, type TripDoc } from "@/shared/tripTypes";
import { nameOf } from "@/shared/world";
import { FONT, useTheme } from "@/theme";
import { Text } from "react-native";

const TABS = [["plan", "🗓️ Plan"], ["page", "📖 Page"], ["travel", "✈️ Travel"], ["ready", "✅ Before you fly"], ["chat", "💬 Chat"], ["vote", "🗳️ Vote"], ["pot", "💰 Pot"], ["split", "🧾 Split"], ["safety", "🛡️ Safety"], ["crew", "👥 Crew"]] as [Tab, string][];
type Tab = "team" | "plan" | "page" | "travel" | "chat" | "ready" | "vote" | "pot" | "split" | "safety" | "crew";

export default function TripScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { tripDocs, session, saveTrip } = useApp();
  const trip = tripDocs.find((x) => x.id === id);
  const [tab, setTab] = useState<Tab>(() => { const x = tripDocs.find((d) => d.id === id); return x?.team ? "team" : x && tripPhase(x) === "past" ? "page" : "plan"; });
  const latest = useRef(tripDocs);
  const [copied, setCopied] = useState(false);
  const [editing, setEditing] = useState(false);
  const t = useTheme();
  useEffect(() => { latest.current = tripDocs; }, [tripDocs]);

  const update = useCallback(async (fn: (t: TripDoc) => TripDoc) => {
    const cur = latest.current.find((x) => x.id === id);
    if (!cur) return;
    const next = fn(cur);
    latest.current = latest.current.map((x) => (x.id === id ? next : x));
    await saveTrip(next);
  }, [id, saveTrip]);

  if (!trip) return <Screen header><Stack.Screen options={{ title: "Trip" }} /><Empty emoji="🧭" title="We can't find that trip." text="It may have been deleted, or it lives on another device." /></Screen>;

  const uid = session?.user.id;
  const me = trip.members.find((m) => uid && m.userId === uid) ?? trip.members.find((m) => m.role === "owner") ?? trip.members[0];
  const canManage = me.role === "owner" || me.role === "treasurer";
  const ready = readyPct(trip);
  const occ = OCCASIONS.find((o) => o.id === trip.occasion);
  const props = { trip, me, canManage, update };

  return (
    <Screen header padBottom={60}>
      <Stack.Screen options={{ title: trip.name }} />
      <Poster code={trip.country} seedKey={trip.country + trip.id.slice(0, 4)} region={countryByCode(trip.country)?.region ?? "africa"} title={trip.name} pill={tripPill(trip)} height={190}
        sub={<Text style={{ ...FONT.bodyMedium, fontSize: 13.5, color: "rgba(244,241,234,0.85)" }}>{nameOf(trip.country)}{trip.start ? ` · ${trip.start}${trip.end ? ` → ${trip.end}` : ""}` : ""}{occ && occ.id !== "none" ? ` · ${occ.emoji} ${occ.label}` : ""}</Text>} />
      <Row gap={10}>
        <Stat value={trip.members.length} label="in the crew" />
        <Stat value={`${ready}%`} label="ready to fly" />
        <Stat value={trip.pot.target ? `${Math.round((potRaised(trip) / trip.pot.target) * 100)}%` : "—"} label="pot filled" />
      </Row>
      <Row gap={10}>
      <Pressable accessibilityRole="button" onPress={() => { tap(); setEditing(true); }}
        style={({ pressed }) => ({ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, borderRadius: 16, borderWidth: 1, borderColor: t.line, backgroundColor: t.surface, paddingVertical: 12, paddingHorizontal: 16, opacity: pressed ? 0.85 : 1 })}>
        <Icon name="edit" color={t.ink} size={18} />
        <Text style={{ ...FONT.bodySemi, fontSize: 15, color: t.ink }}>Edit details</Text>
      </Pressable>
      <Pressable accessibilityRole="button" onPress={async () => { tap(); const r = await shareTrip(trip); if (r === "copied") { setCopied(true); setTimeout(() => setCopied(false), 2500); } }}
        style={({ pressed }) => ({ flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, borderRadius: 16, borderWidth: 1, borderColor: t.line, backgroundColor: t.surface, paddingVertical: 12, opacity: pressed ? 0.85 : 1 })}>
        <Icon name="link" color={t.ink} size={18} />
        <Text style={{ ...FONT.bodySemi, fontSize: 15, color: t.ink }}>{copied ? "Link copied" : trip.team ? "Share retreat" : "Share"}</Text>
      </Pressable>
      </Row>
      <EditTripSheet key={editing ? "open" : "closed"} trip={trip} open={editing} onClose={() => setEditing(false)} update={update} />
      <View style={{ marginRight: -18 }}><Segments items={trip.team ? [["team", "🏢 Team"], ...TABS] as [Tab, string][] : TABS} value={tab} onChange={setTab} /></View>
      {tab === "plan" && <PlanTab {...props} />}
      {tab === "team" && trip.team && <TeamTab {...props} />}
      {tab === "page" && <PageTab {...props} />}
      {tab === "travel" && <TravelTab {...props} />}
      {tab === "chat" && <ChatTab {...props} />}
      {tab === "ready" && <ReadyTab {...props} />}
      {tab === "vote" && <VoteTab {...props} />}
      {tab === "pot" && <PotTab {...props} />}
      {tab === "split" && <SplitTab {...props} />}
      {tab === "safety" && <SafetyPanel trip={trip} update={update} me={me.id} />}
      {tab === "crew" && <CrewTab {...props} />}
    </Screen>
  );
}
