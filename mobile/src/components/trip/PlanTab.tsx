import { Linking, Pressable, Text, View } from "react-native";
import { useState } from "react";
import { Badge, Between, Body, Button, Card, Chip, Field, H3, Label, Muted, Progress, Row, Strong, tap } from "@/components/ui";
import { gemsFor } from "@/shared/gems";
import { tripDays } from "@/shared/tripBuild";
import type { ItemKind, PlanItem } from "@/shared/tripTypes";
import { nameOf } from "@/shared/world";
import { AltChoice, isSpot, SpotLinks, StaysCard, spotArea, spotName } from "./PlanBits";
import { mapsLink } from "@/shared/places";
import { defaultTown } from "@/shared/places";
import { headcountOf } from "@/shared/budget";
import { FONT, useTheme } from "@/theme";
import { MONO } from "@/components/BoardingPass";
import { type TabProps, uid } from "./shared";

const KINDS: [ItemKind, string][] = [["activity", "🎟️"], ["food", "🍲"], ["stay", "🛏️"], ["flight", "✈️"], ["transport", "🚌"], ["event", "🎉"], ["note", "📝"]];
const icon = (k: ItemKind) => KINDS.find(([x]) => x === k)?.[1] ?? "•";
export const spotLink = (i: Pick<PlanItem, "title" | "note">, country: string) => mapsLink(spotName(i.title), spotArea(i.note), nameOf(country));

export function PlanTab({ trip, update }: TabProps) {
  const t = useTheme();
  const days = Math.max(tripDays(trip), ...trip.items.map((i) => i.day), 1);
  const [open, setOpen] = useState<string | null>(null);
  const [form, setForm] = useState<{ day: number; time: string; title: string; kind: ItemKind }>({ day: 1, time: "", title: "", kind: "activity" });
  const gems = gemsFor(trip.country).filter((g) => !trip.items.some((i) => i.gemId === g.id));
  const add = (item: Omit<PlanItem, "id">) => update((x) => ({ ...x, items: [...x.items, { ...item, id: uid() }] }));
  const remove = (id: string) => update((x) => ({ ...x, items: x.items.filter((i) => i.id !== id) }));
  // Switch a dinner to its second choice (the first becomes the second)
  const swap = (id: string) => { tap(); update((x) => ({ ...x, items: x.items.map((i) => i.id === id && i.alt ? { ...i, title: `${i.title.startsWith("Dinner: ") ? "Dinner: " : ""}${i.alt.title}`, note: i.alt.note, cost: i.alt.cost, alt: { title: spotName(i.title), note: i.note, cost: i.cost } } : i) })); };
  const bookStay = (sid: string) => { tap(); update((x) => ({ ...x, stays: (x.stays ?? []).map((st) => st.id === sid ? { ...st, status: "booked" as const } : st) })); };
  const place = trip.places?.[0] ?? (defaultTown(trip.country) ?? nameOf(trip.country)).replace(/\b\w/g, (c: string) => c.toUpperCase());
  const move = (id: string, day: number) => update((x) => ({ ...x, items: x.items.map((i) => (i.id === id ? { ...i, day: Math.max(1, day) } : i)) }));
  const route = (list: PlanItem[]) => {
    const stops = list.filter((i) => i.kind !== "note").map((i) => `${i.title}, ${nameOf(trip.country)}`);
    if (!stops.length) return;
    const url = stops.length < 2 ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(stops[0])}`
      : `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(stops[0])}&destination=${encodeURIComponent(stops[stops.length - 1])}&waypoints=${encodeURIComponent(stops.slice(1, -1).join("|"))}`;
    Linking.openURL(url);
  };

  const b = trip.brief;
  const perPerson = b ? b.budget.reduce((x, y) => x + y.amount, 0) : 0;
  return (
    <View style={{ gap: 14 }}>
      {b && (
        <Card glow style={{ gap: 12 }}>
          <Between><Label>{b.by === "aviora" ? "Planned by Aviora" : "Starter plan"}</Label>{perPerson > 0 && <Badge label={`${trip.currency} ${perPerson.toLocaleString()} each`} t="free" />}</Between>
          <Body>{b.summary}</Body>
          {b.budget.length > 0 && (
            <View style={{ gap: 8 }}>
              <Label>Budget per person</Label>
              {b.budget.map((x) => (
                <View key={x.label} style={{ gap: 4 }}>
                  <Between><Muted style={{ fontSize: 13 }}>{x.label}</Muted><Strong style={{ fontSize: 13 }}>{trip.currency} {x.amount.toLocaleString()}</Strong></Between>
                  <Progress value={(x.amount / Math.max(1, perPerson)) * 100} />
                </View>
              ))}
            </View>
          )}
          {b.tips.length > 0 && <View style={{ gap: 6 }}><Label>Good to know</Label>{b.tips.map((x) => <Body key={x} style={{ fontSize: 14.5 }}>💡 {x}</Body>)}</View>}
          {b.packing.length > 0 && <View style={{ gap: 6 }}><Label>Pack</Label><Row gap={6} wrap>{b.packing.map((x) => <Badge key={x} label={`🎒 ${x}`} />)}</Row></View>}
        </Card>
      )}
      {trip.items.length > 0 && <StaysCard stays={trip.stays ?? []} currency={trip.currency} country={trip.country} place={place} people={headcountOf(trip)} start={trip.start} end={trip.end} days={days} onBook={bookStay} />}
      {Array.from({ length: days }, (_, k) => k + 1).map((d) => {
        const list = trip.items.filter((i) => i.day === d).sort((a, b) => (a.time ?? "99").localeCompare(b.time ?? "99"));
        const date = trip.start ? new Date(Date.parse(trip.start + "T12:00:00") + (d - 1) * 864e5) : null;
        const spend = list.reduce((a, i) => a + (i.cost ?? 0), 0);
        return (
          <View key={d} style={{ gap: 10 }}>
            {/* Day header, like a ticket stub */}
            <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
              <View style={{ width: 54, height: 54, borderRadius: 14, backgroundColor: d === 1 ? t.brand : t.surface, borderWidth: 1, borderColor: d === 1 ? t.brand : t.line, alignItems: "center", justifyContent: "center" }}>
                <Text style={{ fontFamily: MONO, fontSize: 9, letterSpacing: 1, color: d === 1 ? "rgba(255,255,255,0.75)" : t.muted }}>DAY</Text>
                <Text style={{ ...FONT.displayBold, fontSize: 22, lineHeight: 24, color: d === 1 ? "#fff" : t.ink }}>{d}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ ...FONT.bodyBold, fontSize: 16, color: t.ink }}>{date ? date.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "short" }) : `Day ${d}`}</Text>
                <Muted style={{ fontSize: 13 }}>{list.length ? `${list.length} ${list.length === 1 ? "plan" : "plans"}${spend ? ` · about ${trip.currency} ${spend.toLocaleString()}` : ""}` : "Free day"}</Muted>
              </View>
              {list.some((i) => i.kind !== "note") && (
                <Pressable onPress={() => { tap(); route(list); }} style={{ borderRadius: 999, borderWidth: 1, borderColor: t.line, paddingHorizontal: 12, paddingVertical: 7 }}>
                  <Text style={{ ...FONT.bodySemi, fontSize: 13, color: t.ink }}>🗺️ Route</Text>
                </Pressable>
              )}
            </View>
            {list.map((i, n) => (
              <View key={i.id} style={{ flexDirection: "row", gap: 12, marginLeft: 6 }}>
                <View style={{ width: 42, alignItems: "center" }}>
                  <Text style={{ fontFamily: MONO, fontSize: 11.5, color: i.time ? t.ink : t.muted, fontWeight: "700" }}>{i.time ?? "—"}</Text>
                  {n < list.length - 1 && <View style={{ flex: 1, width: 2, backgroundColor: t.line, marginTop: 4 }} />}
                </View>
                <Pressable onPress={() => setOpen(open === i.id ? null : i.id)} style={{ flex: 1, backgroundColor: t.surface, borderRadius: 16, borderWidth: 1, borderColor: open === i.id ? t.lineStrong : t.line, padding: 12, marginBottom: 6, gap: 6 }}>
                  <View style={{ flexDirection: "row", gap: 10, alignItems: "flex-start" }}>
                    <Text style={{ fontSize: 20 }}>{icon(i.kind)}</Text>
                    <View style={{ flex: 1, gap: 2 }}>
                      <Text style={{ ...FONT.bodySemi, fontSize: 15, color: t.ink }}>{i.title}</Text>
                      {i.note ? <Muted style={{ fontSize: 13 }}>{i.note}</Muted> : null}
                    </View>
                    {i.cost ? <Text style={{ fontFamily: MONO, fontSize: 11.5, color: t.muted }}>{trip.currency} {i.cost.toLocaleString()}</Text> : null}
                  </View>
                  {isSpot(i.title, i.kind) && <SpotLinks title={i.title} note={i.note} country={trip.country} />}
                  {i.alt && <AltChoice alt={i.alt} currency={trip.currency} fancy={(i.alt.cost ?? 0) > (i.cost ?? 0)} onSwap={() => swap(i.id)} country={trip.country} />}
                  {open === i.id && (
                    <Row gap={8} wrap>
                      <Chip label="← Earlier day" onPress={() => { tap(); move(i.id, d - 1); }} />
                      <Chip label="Later day →" onPress={() => { tap(); move(i.id, d + 1); }} />
                      <Chip label="Remove" onPress={() => { tap(); remove(i.id); setOpen(null); }} />
                    </Row>
                  )}
                </Pressable>
              </View>
            ))}
          </View>
        );
      })}
      <Card style={{ gap: 12 }}>
        <H3>Add to the plan</H3>
        <Row gap={6} wrap>{KINDS.map(([k, e]) => <Chip key={k} label={`${e} ${k}`} on={form.kind === k} onPress={() => setForm({ ...form, kind: k })} />)}</Row>
        <Field value={form.title} onChangeText={(title) => setForm({ ...form, title })} placeholder="Sunset dhow cruise" maxLength={100} />
        <Row gap={10}>
          <Field label="Day" value={String(form.day)} onChangeText={(v) => setForm({ ...form, day: Math.max(1, Number(v.replace(/\D/g, "")) || 1) })} keyboardType="number-pad" />
          <Field label="Time" value={form.time} onChangeText={(time) => setForm({ ...form, time })} placeholder="18:30" />
        </Row>
        <Button label="Add" disabled={!form.title.trim()} onPress={() => { add({ day: form.day, time: form.time || undefined, title: form.title.trim(), kind: form.kind }); setForm({ ...form, title: "" }); }} />
      </Card>
      {gems.length > 0 && (
        <Card style={{ gap: 10 }}>
          <H3>💎 Gems you haven&apos;t added</H3>
          <Row gap={6} wrap>{gems.map((g) => <Chip key={g.id} label={`＋ ${g.name}`} onPress={() => add({ day: 1, title: g.name, kind: "activity", gemId: g.id, note: g.area })} />)}</Row>
        </Card>
      )}
    </View>
  );
}
