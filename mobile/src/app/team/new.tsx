// Plan a company retreat: company, destination, dates, headcount and budget. Creates a trip with the Team dashboard.
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { CountryPicker } from "@/components/CountryPicker";
import { DateField } from "@/components/DateField";
import { Button, Chip, Field, Label, Muted, Row, Screen, tap } from "@/components/ui";
import { useApp } from "@/lib/store";
import { currencyFor } from "@/shared/money";
import { RETREAT_IDEAS } from "@/shared/teams";
import { buildTrip } from "@/shared/tripBuild";
import { tripFromPlan, type AiPlan } from "@/shared/tripText";
import { API_URL, apiReady, authHeaders } from "@/lib/supabase";
import type { PlanItem, TripBrief } from "@/shared/tripTypes";
import { flag, nameOf } from "@/shared/world";
import { FONT, useTheme } from "@/theme";

const PURPOSES = ["Annual retreat", "Strategy offsite", "Team building", "Sales kickoff", "Leadership retreat", "Reward trip"];
const uid = () => String(Date.now()) + Math.random().toString(16).slice(2);

/** A starter agenda the organiser can change in the Plan tab. */
function starterAgenda(days: number, place: string): Omit<PlanItem, "id">[] {
  const out: Omit<PlanItem, "id">[] = [
    { day: 1, time: "14:00", title: "Arrivals and check-in", kind: "stay" },
    { day: 1, time: "18:30", title: "Welcome drinks and dinner", kind: "food" },
  ];
  for (let d = 2; d < Math.max(3, days); d++) {
    out.push({ day: d, time: "09:00", title: d === 2 ? "Kick-off: where we are and where we're going" : "Working sessions", kind: "event" });
    out.push({ day: d, time: "13:00", title: "Lunch", kind: "food" });
    out.push({ day: d, time: "15:00", title: d === 2 ? `Team activity in ${place}` : "Free afternoon", kind: "activity" });
    out.push({ day: d, time: "19:00", title: d === 2 ? "Team dinner" : "Dinner", kind: "food" });
  }
  out.push({ day: Math.max(3, days), time: "10:00", title: "Wrap-up and check-out", kind: "note" });
  return out;
}

export default function NewRetreat() {
  const t = useTheme();
  const { profile, session, saveTrip } = useApp();
  const q = useLocalSearchParams<{ country?: string; place?: string }>();
  const [company, setCompany] = useState(profile?.employer ?? "");
  const [name, setName] = useState("");
  const [country, setCountry] = useState<string | undefined>(q.country);
  const [place, setPlace] = useState(q.place ?? "");
  const [start, setStart] = useState<string | undefined>(undefined);
  const [end, setEnd] = useState<string | undefined>(undefined);
  const [people, setPeople] = useState("20");
  const [budget, setBudget] = useState("");
  const [purpose, setPurpose] = useState(PURPOSES[0]);
  const [busy, setBusy] = useState(false);
  if (!profile) return null;
  const currency = currencyFor(profile);
  const ok = company.trim() && country;

  const create = async () => {
    if (!ok || !country) return;
    setBusy(true); tap();
    const n = Math.max(1, Number(people) || 1);
    const days = start && end ? Math.max(1, Math.round((Date.parse(end) - Date.parse(start)) / 864e5) + 1) : 3;
    const base = buildTrip({ name: name.trim() || `${company.trim()} retreat`, country, vibes: [], occasion: "work", company: "friends", people: n, start, end, budgetPerPerson: Number(budget) || 0, currency }, { ...profile }, session?.user.id);
    // Ask Aviora for a real agenda; fall back to our starter agenda and an organiser checklist.
    let items = starterAgenda(days, place || nameOf(country)).map((i) => ({ ...i, id: uid() }));
    let brief: TripBrief = {
      summary: `${days}-day ${purpose.toLowerCase()} for ${n} people from ${company.trim()} in ${place || nameOf(country)}. A starter agenda you can change in the Plan tab.`,
      budget: Number(budget) ? [{ label: "Budget a head", amount: Number(budget) }] : [],
      tips: [
        "Book the venue and a block of rooms first; group rates usually need a signed contract and a deposit.",
        "Ask everyone to fill in their details in the Team tab: passport expiry, dietary needs and an emergency contact.",
        "Check visas in the Team tab early. Anyone who needs an embassy visa should apply 2–3 months before.",
        "Agree airport transfers and a meeting point, and share the agenda link with everyone.",
        "Plan one session people will remember and leave real free time. Tired teams don't do strategy well.",
      ],
      packing: ["Laptop and charger", "Smart-casual outfit for dinner", "Comfortable shoes for the activity", "Passport and visa approval"],
      by: "quick",
    };
    if (apiReady) {
      try {
        const sentence = `A ${days}-day company retreat (${purpose}) for ${n} people from ${company.trim()} in ${place ? `${place}, ` : ""}${nameOf(country)}${place ? " (keep it in this place)" : ""}${start ? ` starting ${start}` : ""}. Include arrivals, working sessions, a team activity, meals, free time and departure.${Number(budget) ? ` Budget about ${currency} ${Number(budget).toLocaleString()} a head.` : ""}`;
        const res = await fetch(`${API_URL}/api/plan-trip`, { method: "POST", headers: { "Content-Type": "application/json", ...(await authHeaders()) }, body: JSON.stringify({ text: sentence, currency, passport: profile.passport, home: profile.home, vibes: [], budget: profile.budget, pace: "balanced" }) });
        const j = await res.json().catch(() => ({}));
        if (res.ok && j.plan?.days?.length) {
          const ai = tripFromPlan(j.plan as AiPlan, profile, session?.user.id);
          if (ai.items.length) { items = ai.items; brief = ai.brief ?? brief; }
        }
      } catch { /* offline: keep the starter agenda */ }
    }
    const trip = {
      ...base,
      items,
      brief,
      members: base.members.map((m) => (m.role === "owner" ? { ...m, status: "confirmed" as const } : m)),
      team: { company: company.trim(), budgetPerHead: Number(budget) || undefined, purpose },
      pot: { ...base.pot, target: 0 },
    };
    await saveTrip(trip);
    setBusy(false);
    router.replace(`/trip/${trip.id}`);
  };

  return (
    <Screen header padBottom={60}>
      <View style={{ gap: 6 }}>
        <Text style={{ ...FONT.displayBold, fontSize: 28, color: t.ink }}>Plan a company retreat</Text>
        <Muted>One place for attendees, visas, flights, rooms, the agenda, budget and everyone&apos;s safety.</Muted>
      </View>

      <Field label="Company" value={company} onChangeText={setCompany} placeholder="Attention Media" maxLength={60} />
      <Field label="Retreat name (optional)" value={name} onChangeText={setName} placeholder={company ? `${company} retreat` : "2027 team retreat"} maxLength={60} />
      <View style={{ gap: 8 }}>
        <Label>What&apos;s it for?</Label>
        <Row gap={8} wrap>{PURPOSES.map((p) => <Chip key={p} label={p} on={purpose === p} onPress={() => setPurpose(p)} />)}</Row>
      </View>

      <View style={{ gap: 8 }}>
        <Label>Where? Popular with teams</Label>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingRight: 18 }} style={{ marginRight: -18 }}>
          {RETREAT_IDEAS.map((r) => {
            const on = country === r.country && place === r.place;
            return (
              <Pressable key={r.place} onPress={() => { tap(); setCountry(r.country); setPlace(r.place); }} style={{ width: 200, backgroundColor: on ? t.brand : t.surface, borderRadius: 16, borderWidth: 1, borderColor: on ? t.brand : t.line, padding: 12, gap: 4 }}>
                <Text style={{ ...FONT.bodyBold, fontSize: 15, color: on ? "#fff" : t.ink }}>{flag(r.country)} {r.place}</Text>
                <Text numberOfLines={3} style={{ ...FONT.body, fontSize: 12.5, lineHeight: 17, color: on ? "rgba(255,255,255,0.85)" : t.muted }}>{r.why}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
        <CountryPicker label="Or search any country or city" cities value={country} city={place || undefined} onChange={(c, cityName) => { setCountry(c); setPlace(cityName ?? ""); }} placeholder="Country or city" />
      </View>

      <Row gap={8}>
        <View style={{ flex: 1 }}><DateField label="Starts" value={start} onChange={setStart} /></View>
        <View style={{ flex: 1 }}><DateField label="Ends" value={end} onChange={setEnd} min={start} /></View>
      </Row>
      <Row gap={8}>
        <Field label="How many people?" value={people} onChangeText={(v) => setPeople(v.replace(/\D/g, "").slice(0, 4))} keyboardType="number-pad" />
        <Field label={`Budget a head (${currency})`} value={budget} onChangeText={(v) => setBudget(v.replace(/\D/g, ""))} placeholder="Optional" keyboardType="number-pad" />
      </Row>
      {Number(budget) > 0 && Number(people) > 0 && <Muted>Total budget: {currency} {(Number(budget) * Number(people)).toLocaleString()}</Muted>}

      <Button label="Create the retreat" busy={busy} disabled={!ok} onPress={create} />
      <Muted style={{ fontSize: 12.5 }}>Next you&apos;ll add attendees (paste them from a spreadsheet), and everyone gets their own visa and travel checklist for their passport.</Muted>
    </Screen>
  );
}
