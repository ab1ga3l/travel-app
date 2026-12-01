// New trip: describe it in your own words and Aviora builds the whole trip.
// "Fill it in myself" stays as a quiet option for people who know exactly what they want.
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { CountryPicker } from "@/components/CountryPicker";
import { Icon } from "@/components/Icon";
import { ActionRow } from "@/components/ActionRow";
import { DateField } from "@/components/DateField";
import { Button, Card, Eyebrow, Field, H1, Hi, Label, Muted, Row, Screen, tap } from "@/components/ui";
import { useApp } from "@/lib/store";
import { currencyFor } from "@/shared/money";
import { API_URL, apiReady } from "@/lib/supabase";
import { APP } from "@/shared/site";
import { buildTrip, type TripAnswers } from "@/shared/tripBuild";
import { tripFromPlan, tripFromText, type AiPlan } from "@/shared/tripText";
import { nameOf } from "@/shared/world";
import { FONT, R, useTheme } from "@/theme";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const IDEAS: [string, string][] = [
  ["Birthday in Zanzibar", "My birthday in Zanzibar with 4 friends in February. Beach, boat parties and good food."],
  ["Solo week, visa-free", "A cheap solo week somewhere visa-free in Africa next month. I love hiking and coffee."],
  ["Honeymoon by the sea", "Honeymoon for 7 nights in May, somewhere romantic by the sea with a pool villa."],
  ["Girls' trip to Cape Town", "Girls' trip to Cape Town for 5 days in March: wine, beaches, brunch and nightlife."],
  ["December in Accra", "Detty December in Accra with friends: concerts, beach parties and jollof."],
];

export default function NewTrip() {
  const t = useTheme();
  const q = useLocalSearchParams<{ country?: string; month?: string; name?: string }>();
  const { profile, session, saveTrip } = useApp();
  const seed = q.country || q.name ? [q.name ? `A trip for ${q.name}` : "A trip", q.country ? `to ${nameOf(q.country)}` : "", q.month ? `in ${MONTHS[Number(q.month) - 1]}` : ""].filter(Boolean).join(" ") + ". " : "";
  const [text, setText] = useState(seed);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [manual, setManual] = useState(false);
  const [a, setA] = useState<TripAnswers>({ country: q.country?.toUpperCase() ?? "", vibes: profile?.vibes ?? [], occasion: "none", company: profile?.company ?? "friends", people: 2, budgetPerPerson: 0, currency: profile ? currencyFor(profile) : "USD" });
  if (!profile) return null;

  const build = async () => {
    if (text.trim().length < 10) { setMsg("Tell Aviora a little more: where, when, who and your budget."); return; }
    setBusy(true); setMsg("");
    let trip = null;
    if (apiReady) {
      try {
        const r = await fetch(`${API_URL}/api/plan-trip`, {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text, currency: currencyFor(profile), passport: profile.passport, home: profile.home, vibes: profile.vibes, budget: profile.budget, pace: profile.pace }),
        });
        const j = await r.json().catch(() => ({}));
        if (r.ok && j.plan?.country_code) trip = tripFromPlan(j.plan as AiPlan, profile, session?.user.id);
      } catch { /* offline: fall back below */ }
    }
    if (!trip) trip = tripFromText(text, profile, session?.user.id);
    setBusy(false);
    if (!trip) { setMsg("Add where you want to go, like a country or city (e.g. \"Zanzibar\"), and try again."); return; }
    await saveTrip(trip);
    router.replace(`/trip/${trip.id}`);
  };

  const createManual = async () => {
    if (!a.country) { setMsg("Pick a destination first."); return; }
    const trip = buildTrip(a, profile, session?.user.id);
    await saveTrip(trip);
    router.replace(`/trip/${trip.id}`);
  };

  if (manual) {
    return (
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <Screen header>
          <Eyebrow>Fill it in yourself</Eyebrow>
          <H1>Set up <Hi>your trip</Hi></H1>
          <Card style={{ gap: 14 }}>
            <Field label="Trip name" value={a.name ?? ""} onChangeText={(name) => setA({ ...a, name })} placeholder="Zanzibar with the girls" maxLength={60} />
            <CountryPicker label="Destination" value={a.country || undefined} onChange={(country) => setA({ ...a, country })} />
            <Row gap={10}><DateField label="Start" value={a.start} onChange={(start) => setA({ ...a, start, end: a.end && a.end < start ? start : a.end })} /><DateField label="End" value={a.end} min={a.start} onChange={(end) => setA({ ...a, end })} /></Row>
            <Row gap={10}>
              <Field label="People" value={String(a.people)} onChangeText={(v) => setA({ ...a, people: Math.max(1, Number(v.replace(/\D/g, "")) || 1) })} keyboardType="number-pad" />
              <Field label={`Budget each (${a.currency})`} value={a.budgetPerPerson ? String(a.budgetPerPerson) : ""} onChangeText={(v) => setA({ ...a, budgetPerPerson: Number(v.replace(/\D/g, "")) || 0 })} keyboardType="number-pad" />
            </Row>
          </Card>
          {msg ? <Muted>{msg}</Muted> : null}
          <Row gap={10}><Button label="Back" kind="ghost" onPress={() => setManual(false)} /><Button label="Create trip" onPress={createManual} /></Row>
        </Screen>
      </KeyboardAvoidingView>
    );
  }

  const canSend = text.trim().length >= 10 && !busy;
  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <Screen header padBottom={60}>
        <View style={{ gap: 6 }}>
          <H1>Where to?</H1>
          <Muted>Describe your trip and {APP.assistant} plans it: every day, costs and what to pack.</Muted>
        </View>

        {/* Composer: the card is the text box, with a send button inside */}
        <View style={{ backgroundColor: t.surface, borderRadius: 24, borderWidth: 1, borderColor: busy ? t.brandText : t.line, padding: 16, gap: 10 }}>
          <TextInput multiline value={text} onChangeText={setText} autoFocus maxLength={2000} editable={!busy}
            placeholder="A birthday in Zanzibar with 4 friends in February, about KES 80,000 each…"
            placeholderTextColor={t.muted}
            style={{ minHeight: 120, textAlignVertical: "top", color: t.ink, ...FONT.body, fontSize: 17, lineHeight: 24, padding: 0, outlineWidth: 0 }} />
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
              <Icon name="aviora" color={t.brandText} size={16} />
              <Text style={{ ...FONT.bodyMedium, fontSize: 13, color: t.muted }}>{busy ? `${APP.assistant} is planning your trip…` : APP.assistant}</Text>
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel="Build my trip" disabled={!canSend} onPress={() => { tap(); build(); }}
              style={({ pressed }) => ({ width: 44, height: 44, borderRadius: 22, backgroundColor: canSend ? t.brand : t.surface2, alignItems: "center", justifyContent: "center", transform: [{ scale: pressed ? 0.92 : 1 }] })}>
              {busy ? <ActivityIndicator color={t.onBrand} /> : <Icon name="arrow" color={canSend ? t.onBrand : t.muted} size={20} />}
            </Pressable>
          </View>
        </View>
        {msg ? <Text style={{ ...FONT.body, fontSize: 14, color: t.stop }}>{msg}</Text> : null}

        {!text && !busy && (
          <View style={{ gap: 10 }}>
            <Text style={{ ...FONT.bodySemi, fontSize: 15, color: t.muted }}>Ideas</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingRight: 18 }} style={{ marginRight: -18 }}>
              {IDEAS.map(([label, full]) => (
                <Pressable key={label} onPress={() => { tap(); setText(full); }} style={{ borderRadius: 999, borderWidth: 1, borderColor: t.line, backgroundColor: t.surface, paddingVertical: 10, paddingHorizontal: 14 }}>
                  <Text style={{ ...FONT.bodyMedium, fontSize: 14, color: t.ink }}>{label}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        )}

        <View style={{ gap: 10, marginTop: 6 }}>
          <ActionRow icon="briefcase" title="Plan a company retreat" sub="Attendees, visas, budget and duty of care in one place" onPress={() => router.replace("/team/new")} />
          <ActionRow icon="key" title="Join a friend's trip" sub="Use the code they sent you" onPress={() => router.replace("/join")} />
          <ActionRow icon="edit" title="Fill it in myself" sub="Pick the place, dates and budget" onPress={() => setManual(true)} />
          <ActionRow icon="home" title="Back to home" sub="See where your passport can take you" onPress={() => (router.canDismiss() ? router.dismissAll() : router.replace("/"))} />
        </View>
      </Screen>
    </KeyboardAvoidingView>
  );
}
