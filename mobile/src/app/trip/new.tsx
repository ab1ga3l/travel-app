// Plan a trip: where, when, how many days, who's coming, the vibe for this trip and a budget.
// Then choose: Aviora plans every day, or you plan it yourself. Describing it in your own words
// is still there for people who'd rather type a sentence.
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { ActionRow } from "@/components/ActionRow";
import { SharedTripBody } from "@/components/SharedTripBody";
import { packTrip } from "@/lib/shareTrip";
import { CountryPicker } from "@/components/CountryPicker";
import { DateField } from "@/components/DateField";
import { Icon } from "@/components/Icon";
import { Chip, Field, Label, Muted, Row, Screen, tap } from "@/components/ui";
import { useApp } from "@/lib/store";
import { useMoney } from "@/lib/useMoney";
import { budgetLines, EAT_STYLES, type EatStyle } from "@/shared/budget";
import { API_URL, apiReady, authHeaders } from "@/lib/supabase";
import { currencyFor } from "@/shared/money";
import { APP, fromPicks, OCCASIONS, type Occasion, VIBE_PICKS } from "@/shared/site";
import { buildTrip, occasionWord, type TripAnswers } from "@/shared/tripBuild";
import { tripFromPlan, tripFromText, type AiPlan } from "@/shared/tripText";
import type { TripDoc } from "@/shared/tripTypes";
import { nameOf } from "@/shared/world";
import { FONT, useTheme } from "@/theme";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAYS = [2, 3, 4, 5, 7, 10, 14];
const WHO: [TripDoc["company"], string][] = [["solo", "🧍🏾 Just me"], ["couple", "💑 Couple"], ["friends", "👯🏾 Friends"], ["family", "👨‍👩‍👧 Family"]];
const IDEAS: [string, string][] = [
  ["Birthday in Zanzibar", "My birthday in Zanzibar with 4 friends in February. Beach, boat parties and good food."],
  ["Solo week, visa-free", "A cheap solo week somewhere visa-free in Africa next month. I love hiking and coffee."],
  ["Honeymoon by the sea", "Honeymoon for 7 nights in May, somewhere romantic by the sea with a pool villa."],
  ["Girls' trip to Cape Town", "Girls' trip to Cape Town for 5 days in March: wine, beaches, brunch and nightlife."],
];
const addDays = (iso: string, n: number) => { const d = new Date(iso + "T12:00:00"); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };

export default function NewTrip() {
  const t = useTheme();
  const q = useLocalSearchParams<{ country?: string; month?: string; name?: string }>();
  const { profile, session, saveTrip } = useApp();
  const [country, setCountry] = useState<string | undefined>(q.country?.toUpperCase());
  const [place, setPlace] = useState("");
  const [start, setStart] = useState<string | undefined>(undefined);
  const [days, setDays] = useState(5);
  const [otherDays, setOtherDays] = useState("");
  const [who, setWho] = useState<TripDoc["company"]>(profile?.company ?? "friends");
  const [people, setPeople] = useState("4");
  const [picks, setPicks] = useState<string[]>(profile?.picks?.slice(0, 3) ?? []);
  const [other, setOther] = useState(false);
  const [custom, setCustom] = useState(profile?.customVibe ?? "");
  const [budget, setBudget] = useState("");
  const [budgetFor, setBudgetFor] = useState<"each" | "group">("each");
  const [eat, setEat] = useState<EatStyle>(profile?.budget === "treat" ? "treat" : profile?.budget === "backpacker" ? "local" : "mix");
  const { rates } = useMoney();
  const [how, setHow] = useState<"aviora" | "myself">("aviora");
  const [occasion, setOccasion] = useState<Occasion>("none");
  const [describe, setDescribe] = useState(false);
  const [text, setText] = useState(q.name ? `A trip for ${q.name}${q.country ? ` to ${nameOf(q.country)}` : ""}${q.month ? ` in ${MONTHS[Number(q.month) - 1]}` : ""}. ` : "");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [limitMsg, setLimitMsg] = useState("");
  const [draft, setDraft] = useState<TripDoc | null>(null);
  if (!profile) return null;
  const currency = currencyFor(profile);
  const n = otherDays ? Math.max(1, Math.min(30, Number(otherDays) || 1)) : days;
  const headcount = who === "solo" ? 1 : who === "couple" ? 2 : Math.max(2, Number(people) || 2);
  // "Malindi and Watamu" → ["Malindi", "Watamu"]: the plan stays in these places.
  const places = place.split(/,|&|\band\b|\+/i).map((x) => x.trim()).filter(Boolean).slice(0, 4);
  const vibeWords = [...VIBE_PICKS.filter((v) => picks.includes(v.id)).map((v) => v.label.toLowerCase()), ...(other && custom.trim() ? [custom.trim()] : [])];

  /** Ask Aviora for a full plan; null if Aviora can't be reached. */
  const askAviora = async (sentence: string) => {
    if (!apiReady) return null;
    try {
      const r = await fetch(`${API_URL}/api/plan-trip`, {
        method: "POST", headers: { "Content-Type": "application/json", ...(await authHeaders()) },
        body: JSON.stringify({ text: sentence, currency, passport: profile.passport, home: profile.home, vibes: profile.vibes, budget: profile.budget, pace: profile.pace }),
      });
      const j = await r.json().catch(() => ({}));
      if (r.status === 429 && j.error) setLimitMsg(`${j.error} Here's a quick plan instead.`);
      return r.ok && j.plan?.country_code ? tripFromPlan(j.plan as AiPlan, profile, session?.user.id) : null;
    } catch { return null; }
  };

  const create = async () => {
    if (!country) { setMsg("Pick where you're going first."); return; }
    setBusy(true); setMsg(""); setLimitMsg(""); tap();
    const answers: TripAnswers = {
      name: occasion !== "none"
        ? `${occasionWord(occasion)} in ${places.length ? places.join(" & ") : nameOf(country)}`
        : place.trim() ? places.join(" & ") : undefined,
      country, places, occasion, vibes: picks.length ? fromPicks(picks).vibes : profile.vibes, company: who, people: headcount,
      start, end: start ? addDays(start, n - 1) : undefined, days: n, budgetPerPerson: Number(budget) || 0, budgetFor, eat, rates, currency, customVibe: other ? custom : undefined,
    };
    const each = budgetFor === "group" ? Math.round((Number(budget) || 0) / headcount) : Number(budget) || 0;
    /** The budget, part by part, and whether the plan fits it. */
    const withBudget = (x: TripDoc, by: "aviora" | "quick", summary: string): TripDoc => {
      const lines = budgetLines(x, headcount, rates);
      const total = lines.reduce((s2, l) => s2 + l.amount, 0);
      const fmt = (v: number) => `${currency} ${Math.round(v).toLocaleString()}`;
      const verdict = !each ? `About ${fmt(total)} each, not counting flights.`
        : total <= each ? `Fits your budget of ${fmt(each)} each, with about ${fmt(each - total)} to spare (flights not included).`
        : `About ${fmt(total - each)} over your budget of ${fmt(each)} each. Pick a cheaper stay below, or swap a fancy dinner for a local one.`;
      return { ...x, brief: { summary: `${summary} ${verdict}`, budget: lines, tips: x.brief?.tips ?? [], packing: x.brief?.packing ?? [], by } };
    };
    let trip: TripDoc | null = null;
    if (how === "aviora") {
      const sentence = `A ${n}-day trip to ${places.length ? `${places.join(" and ")}, ` : ""}${nameOf(country)}${places.length ? ` (only these places)` : ""}${start ? ` starting ${start}` : ""}, ${who === "solo" ? "solo" : `${headcount} people (${who})`}.${occasion !== "none" ? ` It's for a ${OCCASIONS.find((o) => o.id === occasion)?.label.toLowerCase()}: plan something special for it.` : ""}${vibeWords.length ? ` Vibe: ${vibeWords.join(", ")}.` : ""}${each ? ` Budget about ${currency} ${each.toLocaleString()} each, everything except flights: include where to stay with prices for every night, and keep the total inside it.` : ""} Food: ${EAT_STYLES.find((e) => e.id === eat)?.sub.toLowerCase()}; for every dinner name a local spot and a fancier option.`;
      trip = await askAviora(sentence);
      if (trip) trip = { ...trip, stays: trip.stays?.length ? trip.stays : buildTrip(answers, profile, session?.user.id).stays, eat, budgetFor, name: answers.name ?? trip.name, occasion, start: answers.start ?? trip.start, end: answers.end ?? trip.end, days: n, company: who, customVibe: answers.customVibe, places: answers.places?.length ? answers.places : trip.places };
      if (!trip) {
        // Aviora isn't reachable: a starter plan from our own guides, clearly labelled.
        const base = buildTrip(answers, profile, session?.user.id);

        // The moment the trip is for, on the second evening (or the only one)
        const SPECIAL: Partial<Record<Occasion, string>> = {
          birthday: "🎂 Birthday dinner somewhere special", honeymoon: "💍 Sunset dinner for two", proposal: "💐 The proposal: book a private sunset spot",
          anniversary: "🥂 Anniversary dinner", wedding: "👰🏾 The wedding", bachelor: "🎊 The big night out", graduation: "🎓 Celebration dinner",
        };
        const special = SPECIAL[occasion];
        const items = special ? [...base.items, { id: `${base.id}-occ`, day: Math.min(2, n), time: "20:00", title: special, kind: "event" as const }] : base.items;
        trip = withBudget({ ...base, items }, "quick", `A ${n}-day plan for ${places.length ? places.join(" & ") : nameOf(country)} from our local guides: named places to eat, see and shop, with rough prices.`);
      }
      else if (!trip.brief?.budget?.length) trip = withBudget(trip, "aviora", trip.brief?.summary ?? "");
    } else {
      trip = { ...buildTrip(answers, profile, session?.user.id), items: [] };
    }
    setBusy(false);
    if (how === "myself") { await saveTrip(trip); router.replace(`/trip/${trip.id}`); return; } // they chose to create it
    setDraft(trip); // Aviora's plan is shown as a preview and saved only when they tap Save
  };

  const buildFromText = async () => {
    if (text.trim().length < 10) { setMsg(`Tell ${APP.assistant} a little more: where, when, who and your budget.`); return; }
    setBusy(true); setMsg(""); setLimitMsg("");
    const trip = (await askAviora(text)) ?? tripFromText(text, profile, session?.user.id);
    setBusy(false);
    if (!trip) {
      // We couldn't tell where it is (a small town we don't know yet): ask for the country above.
      setMsg("We couldn't tell which country that's in. Choose the country under \"Where to?\", type the town in \"Towns or areas\", then tap Plan.");
      return;
    }
    setDraft(trip);
  };

  if (draft) {
    const save = async () => { tap(); await saveTrip(draft); router.replace(`/trip/${draft.id}`); };
    const discard = () => { tap(); setDraft(null); if (router.canGoBack()) router.back(); else router.replace("/"); };
    return (
      <Screen header padBottom={60}>
        <View style={{ gap: 4 }}>
          <Text style={{ ...FONT.displayBold, fontSize: 28, color: t.ink }}>Here&apos;s your plan</Text>
          <Muted>Nothing is saved yet. Save it to your trips, change the details, or let {APP.assistant} try again.</Muted>
          {limitMsg ? <Muted style={{ color: t.stop }}>{limitMsg}</Muted> : null}
        </View>
        <SharedTripBody s={packTrip(draft)} />
        <View style={{ gap: 10 }}>
          <Pressable accessibilityRole="button" onPress={save} style={({ pressed }) => ({ height: 56, borderRadius: 18, backgroundColor: t.brand, alignItems: "center", justifyContent: "center", opacity: pressed ? 0.88 : 1 })}>
            <Text style={{ ...FONT.bodySemi, fontSize: 17, color: "#fff" }}>Save to my trips</Text>
          </Pressable>
          <Row gap={10}>
            <Pressable onPress={() => { tap(); setDraft(null); }} style={{ flex: 1, height: 50, borderRadius: 16, borderWidth: 1, borderColor: t.line, backgroundColor: t.surface, alignItems: "center", justifyContent: "center" }}>
              <Text style={{ ...FONT.bodySemi, fontSize: 15, color: t.ink }}>Change details</Text>
            </Pressable>
            {how === "aviora" && !describe && (
              <Pressable disabled={busy} onPress={() => { setDraft(null); create(); }} style={{ flex: 1, height: 50, borderRadius: 16, borderWidth: 1, borderColor: t.line, backgroundColor: t.surface, alignItems: "center", justifyContent: "center" }}>
                <Text style={{ ...FONT.bodySemi, fontSize: 15, color: t.ink }}>Plan again</Text>
              </Pressable>
            )}
          </Row>
          <Pressable onPress={discard} style={{ alignSelf: "center", paddingVertical: 8 }}>
            <Text style={{ ...FONT.body, fontSize: 15, color: t.muted }}>Discard</Text>
          </Pressable>
        </View>
      </Screen>
    );
  }

  const section = (title: string, children: React.ReactNode, hint?: string) => (
    <View style={{ gap: 10 }}>
      <Label>{title}</Label>
      {children}
      {hint ? <Muted style={{ fontSize: 13 }}>{hint}</Muted> : null}
    </View>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <Screen header padBottom={60}>

        {section("Where to?", <>
          <CountryPicker cities value={country} city={place || undefined} onChange={(c, cityName) => { setCountry(c); if (cityName) setPlace(cityName); }} placeholder="Country or city" />
          <Field value={place} onChangeText={setPlace} placeholder="Towns or areas (optional), e.g. Malindi and Watamu" maxLength={60} />
        </>)}

        {section("When do you leave?", <DateField label="" value={start} onChange={setStart} />, start ? undefined : "Not sure yet? Leave it empty and add dates later.")}

        {section("How many days?", <Row gap={8} wrap>
          {DAYS.map((d) => <Chip key={d} label={`${d} days`} on={!otherDays && days === d} onPress={() => { setDays(d); setOtherDays(""); }} />)}
          <View style={{ width: 110 }}><Field value={otherDays} onChangeText={(v) => setOtherDays(v.replace(/\D/g, "").slice(0, 2))} placeholder="Other" keyboardType="number-pad" /></View>
        </Row>)}

        {section("Who's coming?", <>
          <Row gap={8} wrap>{WHO.map(([k, l]) => <Chip key={k} label={l} on={who === k} onPress={() => setWho(k)} />)}</Row>
          {(who === "friends" || who === "family") && <View style={{ width: 160 }}><Field label="How many people, you included?" value={people} onChangeText={(v) => setPeople(v.replace(/\D/g, "").slice(0, 3))} keyboardType="number-pad" /></View>}
        </>)}

        {section("Is it for an occasion?", <Row gap={8} wrap>
          {OCCASIONS.map((o) => <Chip key={o.id} label={`${o.emoji} ${o.id === "none" ? "No, just because" : o.label}`} on={occasion === o.id} onPress={() => setOccasion(o.id)} />)}
        </Row>)}

        {section("What's the vibe for this trip?", <>
          <Row gap={8} wrap>
            {VIBE_PICKS.map((v) => <Chip key={v.id} label={`${v.emoji} ${v.label}`} on={picks.includes(v.id)} onPress={() => setPicks(picks.includes(v.id) ? picks.filter((x) => x !== v.id) : [...picks, v.id])} />)}
            <Chip label="✏️ Other" on={other} onPress={() => setOther(!other)} />
          </Row>
          {other && <Field value={custom} onChangeText={setCustom} placeholder="Type your own, e.g. jazz bars, birdwatching" maxLength={80} autoFocus />}
        </>)}

        {section(`Budget (${currency})`, <>
          <Field value={budget ? Number(budget).toLocaleString() : ""} onChangeText={(v) => setBudget(v.replace(/\D/g, "").slice(0, 10))} placeholder="e.g. 100,000" keyboardType="number-pad" />
          {headcount > 1 && <Row gap={8}>
            <Chip label="Per person" on={budgetFor === "each"} onPress={() => setBudgetFor("each")} />
            <Chip label={`For all ${headcount} of us`} on={budgetFor === "group"} onPress={() => setBudgetFor("group")} />
          </Row>}
        </>, "Everything except flights: where you stay, food, activities and getting around. We'll show places to stay for your nights that fit it.")}

        {section("How do you like to eat?", <View style={{ gap: 8 }}>
          {EAT_STYLES.map((e) => (
            <Pressable key={e.id} onPress={() => { tap(); setEat(e.id); }} style={{ flexDirection: "row", alignItems: "center", gap: 12, borderRadius: 16, borderWidth: 1.5, borderColor: eat === e.id ? t.brandText : t.line, backgroundColor: eat === e.id ? t.surface2 : t.surface, paddingVertical: 12, paddingHorizontal: 14 }}>
              <Text style={{ fontSize: 22 }}>{e.emoji}</Text>
              <View style={{ flex: 1 }}>
                <Text style={{ ...FONT.bodySemi, fontSize: 15, color: t.ink }}>{e.label}</Text>
                <Muted style={{ fontSize: 13 }}>{e.sub}</Muted>
              </View>
            </Pressable>
          ))}
        </View>, "Every dinner still comes with a second choice, so you can switch on the night.")}

        {section("How do you want to plan it?", <View style={{ flexDirection: "row", gap: 10 }}>
          {([["aviora", "aviora", `${APP.assistant} plans it`, "Every day, costs, tips and what to pack"], ["myself", "edit", "I'll plan it myself", "Empty days you fill in as you go"]] as const).map(([k, icon, title, sub]) => {
            const on = how === k;
            return (
              <Pressable key={k} onPress={() => { tap(); setHow(k); }} style={{ flex: 1, borderRadius: 18, borderWidth: 1.5, borderColor: on ? t.brandText : t.line, backgroundColor: on ? t.brand : t.surface, padding: 14, gap: 6 }}>
                <Icon name={icon} color={on ? "#fff" : t.ink} size={20} />
                <Text style={{ ...FONT.bodyBold, fontSize: 15, color: on ? "#fff" : t.ink }}>{title}</Text>
                <Text style={{ ...FONT.body, fontSize: 12.5, lineHeight: 17, color: on ? "rgba(255,255,255,0.8)" : t.muted }}>{sub}</Text>
              </Pressable>
            );
          })}
        </View>)}

        <Pressable accessibilityRole="button" disabled={busy || !country} onPress={create}
          style={({ pressed }) => ({ height: 56, borderRadius: 18, backgroundColor: t.brand, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 10, opacity: !country ? 0.45 : pressed ? 0.88 : 1 })}>
          {busy && <ActivityIndicator color="#fff" />}
          <Text style={{ ...FONT.bodySemi, fontSize: 17, color: "#fff" }}>{busy ? (how === "aviora" ? `${APP.assistant} is planning…` : "Creating…") : how === "aviora" ? `Plan my ${n}-day trip` : "Create my trip"}</Text>
        </Pressable>
        {msg ? <Text style={{ ...FONT.body, fontSize: 14, color: t.stop }}>{msg}</Text> : null}

        {/* Prefer to type it? */}
        <Pressable onPress={() => setDescribe(!describe)} style={{ paddingVertical: 4 }}>
          <Text style={{ ...FONT.bodySemi, fontSize: 15, color: t.brandText }}>{describe ? "Hide" : `Or describe it in your own words`}</Text>
        </Pressable>
        {describe && (
          <View style={{ gap: 10 }}>
            <View style={{ backgroundColor: t.surface, borderRadius: 24, borderWidth: 1, borderColor: t.line, padding: 16, gap: 10 }}>
              <TextInput multiline value={text} onChangeText={setText} maxLength={2000} editable={!busy} placeholder="A birthday in Zanzibar with 4 friends in February, about KES 80,000 each…" placeholderTextColor={t.muted}
                style={{ minHeight: 100, textAlignVertical: "top", color: t.ink, ...FONT.body, fontSize: 16, lineHeight: 23, padding: 0, outlineWidth: 0 }} />
              <Pressable accessibilityRole="button" accessibilityLabel="Build my trip" disabled={busy || text.trim().length < 10} onPress={() => { tap(); buildFromText(); }}
                style={{ alignSelf: "flex-end", width: 44, height: 44, borderRadius: 22, backgroundColor: text.trim().length >= 10 ? t.brand : t.surface2, alignItems: "center", justifyContent: "center" }}>
                <Icon name="arrow" color={text.trim().length >= 10 ? "#fff" : t.muted} size={20} />
              </Pressable>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingRight: 18 }} style={{ marginRight: -18 }}>
              {IDEAS.map(([label, full]) => (
                <Pressable key={label} onPress={() => { tap(); setText(full); }} style={{ borderRadius: 999, borderWidth: 1, borderColor: t.line, backgroundColor: t.surface, paddingVertical: 9, paddingHorizontal: 14 }}>
                  <Text style={{ ...FONT.bodyMedium, fontSize: 14, color: t.ink }}>{label}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        )}

        <View style={{ gap: 10, marginTop: 6 }}>
          <ActionRow icon="briefcase" title="Plan a company retreat" sub="Attendees, visas, budget and duty of care" onPress={() => router.replace("/team/new")} />
          <ActionRow icon="key" title="Join a friend's trip" sub="Use the code they sent you" onPress={() => router.replace("/join")} />
        </View>
      </Screen>
    </KeyboardAvoidingView>
  );
}
