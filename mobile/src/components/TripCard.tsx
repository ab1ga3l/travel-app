import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { Icon } from "./Icon";
import { countryByCode } from "@/shared/countries";
import { daysUntil, potRaised, tripPhase, type TripDoc } from "@/shared/tripTypes";
import { prepSteps } from "@/shared/travel";
import type { VisaCode } from "@/shared/world";
import { visaRow } from "@/lib/store";
import { countryPhoto } from "@/shared/photos";
import { nameOf } from "@/shared/world";
import { FONT, useTheme } from "@/theme";
import { Poster } from "./Poster";
import { Badge, Between, Card, Muted, Progress, Row, tap } from "./ui";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const initials = (n: string) => n.split(/\s+/).map((x) => x[0]).join("").slice(0, 2).toUpperCase() || "?";

export function Avatars({ names, size = 30 }: { names: string[]; size?: number }) {
  const t = useTheme();
  return (
    <Row gap={0}>
      {names.slice(0, 5).map((n, i) => (
        <View key={i} style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: t.crew, alignItems: "center", justifyContent: "center", borderWidth: 2, borderColor: t.surface, marginLeft: i ? -8 : 0 }}>
          <Text style={{ ...FONT.display, fontSize: size * 0.36, color: "#0d0d0f" }}>{initials(n)}</Text>
        </View>
      ))}
    </Row>
  );
}

export function tripPill(t: TripDoc) {
  const phase = tripPhase(t), d = daysUntil(t.start);
  return phase === "now" ? "On the trip 🎉" : phase === "past" ? "Done ✓" : d != null ? `${d} days to go` : t.month ? `${MONTHS[t.month - 1]} · flexible` : "Planning";
}

export function TripCard({ t }: { t: TripDoc }) {
  const raised = potRaised(t);
  const pct = t.pot.target ? Math.min(100, Math.round((raised / t.pot.target) * 100)) : 0;
  return (
    <Card onPress={() => router.push(`/trip/${t.id}`)} style={{ padding: 0, overflow: "hidden", gap: 0 }}>
      <Poster code={t.country} seedKey={t.country + t.id.slice(0, 4)} region={countryByCode(t.country)?.region ?? "africa"} title={t.name} pill={tripPill(t)} height={150} style={{ borderRadius: 0 }} photo={countryPhoto(t.country)?.url} />
      <View style={{ padding: 16, gap: 10 }}>
        <Between><Muted>{nameOf(t.country)}{t.start ? ` · ${t.start}` : ""}</Muted><Avatars names={t.members.map((m) => m.name)} /></Between>
        {t.members.length > 1 && t.pot.target > 0 && (
          <View style={{ gap: 6 }}>
            <Between><Muted style={{ fontSize: 13 }}>💰 Pot</Muted><Muted style={{ fontSize: 13 }}>{pct}% · {t.currency} {raised.toLocaleString()} / {t.pot.target.toLocaleString()}</Muted></Between>
            <Progress value={pct} />
          </View>
        )}
        {t.proposals.length > 0 && <Badge label={`🗳️ ${t.proposals.length} to vote on`} t="lilac" />}
      </View>
    </Card>
  );
}

/** Share of everyone's "before you fly" steps ticked off, 0–100. */
export function readyPct(trip: TripDoc) {
  let done = 0, total = 0;
  for (const m of trip.members) {
    const steps = prepSteps(trip, m.passport, visaRow(m.passport)[trip.country] as VisaCode);
    total += steps.length;
    done += steps.filter((st) => trip.checklist[m.id]?.[st.id]).length;
  }
  return total ? Math.round((done / total) * 100) : 0;
}

/** What to do next on this trip, in a few words. */
export function nextStep(trip: TripDoc) {
  if (!trip.start) return "Next: pick your dates";
  if (trip.members.length < 2) return "Next: invite your friends";
  if (readyPct(trip) < 100) return "Next: finish your checklist";
  return "You're ready to fly";
}

/** The big photo card for your next trip: countdown, readiness, pot and the next step. */
export function NextTripCard({ trip, height = 310 }: { trip: TripDoc; height?: number }) {
  const d = daysUntil(trip.start);
  const ready = readyPct(trip);
  const pot = trip.pot.target ? Math.min(100, Math.round((potRaised(trip) / trip.pot.target) * 100)) : null;
  return (
    <Pressable onPress={() => { tap(); router.push(`/trip/${trip.id}`); }}>
      <Poster code={trip.country} seedKey={trip.country + trip.id.slice(0, 4)} region={countryByCode(trip.country)?.region ?? "africa"} title={trip.name} height={height} photo={countryPhoto(trip.country)?.url}
        pill={tripPhase(trip) === "now" ? "On the trip 🎉" : d != null && d >= 0 ? `${d} ${d === 1 ? "day" : "days"} to go` : trip.month ? `${MONTHS[trip.month - 1]} · dates not set` : "Dates not set"}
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
            </View>
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: "rgba(255,255,255,0.14)", borderRadius: 14, paddingVertical: 10, paddingHorizontal: 14 }}>
              <Text style={{ ...FONT.bodySemi, fontSize: 14, color: "#fff" }}>{nextStep(trip)}</Text>
              <Icon name="chevron" color="#ffffff" size={18} />
            </View>
          </View>
        } />
    </Pressable>
  );
}
