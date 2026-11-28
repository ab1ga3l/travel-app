// Travel: the time there, your flights, and where you'll stay (booked, plus options the crew votes on).
import { useEffect, useState } from "react";
import { Linking, Pressable, Text, View } from "react-native";
import { MONO } from "@/components/BoardingPass";
import { DateField, prettyDate } from "@/components/DateField";
import { Button, Field, Muted, Row, tap } from "@/components/ui";
import { useApp } from "@/lib/store";
import { cityOf, localTime, multiZone, timeDiff } from "@/shared/travel";
import type { Flight, Stay } from "@/shared/tripTypes";
import { flag, nameOf } from "@/shared/world";
import { FONT, useTheme } from "@/theme";
import { type TabProps, money, uid } from "./shared";

function useNow() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => { const i = setInterval(() => setNow(new Date()), 30000); return () => clearInterval(i); }, []);
  return now;
}

function Section({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) {
  const t = useTheme();
  return (
    <View style={{ gap: 10 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
        <Text style={{ ...FONT.bodyBold, fontSize: 18, color: t.ink }}>{title}</Text>
        {action}
      </View>
      {children}
    </View>
  );
}

const hhmm = (s: string) => s.replace(/[^\d:]/g, "").slice(0, 5);

export function TravelTab({ trip, me, update }: TabProps) {
  const t = useTheme();
  const { profile } = useApp();
  const now = useNow();
  const home = profile?.home ?? me.passport;
  const flights = trip.flights ?? [];
  const stays = trip.stays ?? [];
  const booked = stays.filter((s) => s.status === "booked");
  const options = stays.filter((s) => s.status === "option").sort((a, b) => b.votes.length - a.votes.length);

  const [fOpen, setFOpen] = useState(false);
  const [f, setF] = useState<Partial<Flight> & { date?: string; time?: string; adate?: string; atime?: string }>({});
  const [sOpen, setSOpen] = useState<null | "option" | "booked">(null);
  const [s, setS] = useState<Partial<Stay> & { price?: string }>({});

  const saveFlight = () => {
    if (!f.from || !f.to) return;
    tap();
    const flight: Flight = { id: uid(), airline: f.airline?.trim(), number: f.number?.trim().toUpperCase(), from: f.from.trim().toUpperCase(), to: f.to.trim().toUpperCase(), departs: f.date ? `${f.date}T${f.time || "00:00"}` : undefined, arrives: f.adate ? `${f.adate}T${f.atime || "00:00"}` : undefined, ref: f.ref?.trim().toUpperCase(), addedBy: me.id };
    update((x) => ({ ...x, flights: [...(x.flights ?? []), flight].sort((a, b) => (a.departs ?? "9").localeCompare(b.departs ?? "9")) }));
    setF({}); setFOpen(false);
  };
  const saveStay = () => {
    if (!s.name?.trim() || !sOpen) return;
    tap();
    const stay: Stay = { id: uid(), name: s.name.trim(), area: s.area?.trim(), checkIn: s.checkIn ?? trip.start, checkOut: s.checkOut ?? trip.end, pricePerNight: Number(s.price) || undefined, link: s.link?.trim(), ref: s.ref?.trim(), status: sOpen, votes: sOpen === "option" ? [me.id] : [], addedBy: me.id };
    update((x) => ({ ...x, stays: [...(x.stays ?? []), stay] }));
    setS({}); setSOpen(null);
  };
  const vote = (id: string) => { tap(); update((x) => ({ ...x, stays: (x.stays ?? []).map((st) => st.id !== id ? st : { ...st, votes: st.votes.includes(me.id) ? st.votes.filter((v) => v !== me.id) : [...st.votes, me.id] }) })); };
  const book = (id: string) => { tap(); update((x) => ({ ...x, stays: (x.stays ?? []).map((st) => st.id === id ? { ...st, status: "booked" } : st) })); };
  const remove = (kind: "flights" | "stays", id: string) => update((x) => ({ ...x, [kind]: (x[kind] ?? []).filter((y: { id: string }) => y.id !== id) }));
  const city = cityOf(trip.country) ?? nameOf(trip.country);
  const q = encodeURIComponent(`${city}, ${nameOf(trip.country)}`);
  const dates = trip.start && trip.end ? `&checkin=${trip.start}&checkout=${trip.end}` : "";
  const card = { backgroundColor: t.surface, borderRadius: 18, borderWidth: 1, borderColor: t.line, padding: 14, gap: 8 } as const;
  const label = { fontFamily: MONO, fontSize: 9.5, letterSpacing: 0.8, color: t.muted } as const;

  return (
    <View style={{ gap: 22 }}>
      {/* Time zones */}
      <View style={{ ...card, flexDirection: "row", alignItems: "center", gap: 12 }}>
        {[[home, "Home"], [trip.country, multiZone(trip.country) ? city : nameOf(trip.country)]].map(([c, l], i) => (
          <View key={i} style={{ flex: 1, gap: 2, alignItems: i ? "flex-end" : "flex-start" }}>
            <Text style={label}>{i ? "THERE" : "HOME"}</Text>
            <Text style={{ ...FONT.displayBold, fontSize: 30, color: t.ink, fontVariant: ["tabular-nums"] }}>{localTime(c, now) ?? "—"}</Text>
            <Text numberOfLines={1} style={{ ...FONT.body, fontSize: 13, color: t.muted }}>{flag(c)} {l}</Text>
          </View>
        ))}
      </View>
      {home !== trip.country && <Muted style={{ marginTop: -14, fontSize: 13 }}>🕐 {nameOf(trip.country)} is {timeDiff(home, trip.country, now) ?? "in a different time zone"}.</Muted>}

      {/* Flights */}
      <Section title="Flights" action={!fOpen && <Pressable onPress={() => setFOpen(true)}><Text style={{ ...FONT.bodySemi, color: t.brandText }}>＋ Add flight</Text></Pressable>}>
        {flights.length === 0 && !fOpen && <Muted>No flights yet. Add yours once booked so the crew can see when everyone lands.</Muted>}
        {flights.map((fl) => (
          <View key={fl.id} style={card}>
            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
              <Text style={{ ...FONT.bodySemi, color: t.ink }}>{[fl.airline, fl.number].filter(Boolean).join(" · ") || "Flight"}</Text>
              <Text style={{ fontFamily: MONO, fontSize: 12, color: t.muted }}>{fl.ref ? `REF ${fl.ref}` : ""}</Text>
            </View>
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
              <View><Text style={{ ...FONT.displayBold, fontSize: 26, color: t.ink }}>{fl.from}</Text><Muted style={{ fontSize: 13 }}>{fl.departs ? `${prettyDate(fl.departs.slice(0, 10))} · ${fl.departs.slice(11, 16)}` : "Time not set"}</Muted></View>
              <Text style={{ color: t.brandText, fontSize: 18 }}>✈</Text>
              <View style={{ alignItems: "flex-end" }}><Text style={{ ...FONT.displayBold, fontSize: 26, color: t.ink }}>{fl.to}</Text><Muted style={{ fontSize: 13 }}>{fl.arrives ? `${fl.arrives.slice(11, 16)} local` : ""}</Muted></View>
            </View>
            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
              <Muted style={{ fontSize: 12 }}>Added by {trip.members.find((x) => x.id === fl.addedBy)?.name.split(" ")[0] ?? "someone"}</Muted>
              <Pressable onPress={() => remove("flights", fl.id)}><Text style={{ ...FONT.body, fontSize: 13, color: t.muted }}>Remove</Text></Pressable>
            </View>
          </View>
        ))}
        {fOpen && (
          <View style={card}>
            <Row gap={8}><Field label="Airline" value={f.airline ?? ""} onChangeText={(v) => setF({ ...f, airline: v })} placeholder="Kenya Airways" /><Field label="Flight no." value={f.number ?? ""} onChangeText={(v) => setF({ ...f, number: v })} placeholder="KQ 482" autoCapitalize="characters" /></Row>
            <Row gap={8}><Field label="From (airport)" value={f.from ?? ""} onChangeText={(v) => setF({ ...f, from: v })} placeholder="NBO" autoCapitalize="characters" maxLength={4} /><Field label="To (airport)" value={f.to ?? ""} onChangeText={(v) => setF({ ...f, to: v })} placeholder="ZNZ" autoCapitalize="characters" maxLength={4} /></Row>
            <Row gap={8}><View style={{ flex: 1.4 }}><DateField label="Departs" value={f.date} onChange={(v) => setF({ ...f, date: v })} /></View><Field label="Time" value={f.time ?? ""} onChangeText={(v) => setF({ ...f, time: hhmm(v) })} placeholder="09:40" keyboardType="numbers-and-punctuation" /></Row>
            <Row gap={8}><View style={{ flex: 1.4 }}><DateField label="Lands (local)" value={f.adate} onChange={(v) => setF({ ...f, adate: v })} /></View><Field label="Time" value={f.atime ?? ""} onChangeText={(v) => setF({ ...f, atime: hhmm(v) })} placeholder="11:05" keyboardType="numbers-and-punctuation" /></Row>
            <Field label="Booking reference (optional)" value={f.ref ?? ""} onChangeText={(v) => setF({ ...f, ref: v })} placeholder="X7K2PQ" autoCapitalize="characters" />
            <Row gap={8}><Button label="Cancel" kind="ghost" onPress={() => { setFOpen(false); setF({}); }} /><Button label="Save flight" onPress={saveFlight} disabled={!f.from || !f.to} style={{ flex: 1 }} /></Row>
          </View>
        )}
      </Section>

      {/* Stays */}
      <Section title="Where you'll stay" action={!sOpen && <Pressable onPress={() => setSOpen("booked")}><Text style={{ ...FONT.bodySemi, color: t.brandText }}>＋ Add booking</Text></Pressable>}>
        {booked.length === 0 && !sOpen && <Muted>Nothing booked yet. Add a few options below and let the crew vote.</Muted>}
        {booked.map((st) => (
          <View key={st.id} style={{ ...card, borderColor: t.go }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 8 }}>
              <Text style={{ ...FONT.bodyBold, fontSize: 16, color: t.ink, flex: 1 }}>🛏️ {st.name}</Text>
              <Text style={{ ...FONT.bodySemi, fontSize: 12, color: t.go }}>BOOKED</Text>
            </View>
            {st.area ? <Muted>{st.area}</Muted> : null}
            <Muted style={{ fontSize: 13 }}>{st.checkIn ? `${prettyDate(st.checkIn)} → ${st.checkOut ? prettyDate(st.checkOut) : "?"}` : "Dates not set"}{st.pricePerNight ? ` · ${money(trip, st.pricePerNight)} a night` : ""}</Muted>
            <Row gap={14}>
              {st.ref ? <Text style={{ fontFamily: MONO, fontSize: 12, color: t.muted }}>REF {st.ref}</Text> : null}
              {st.link ? <Pressable onPress={() => Linking.openURL(st.link!)}><Text style={{ ...FONT.bodySemi, fontSize: 13, color: t.brandText }}>Open booking</Text></Pressable> : null}
              <Pressable onPress={() => remove("stays", st.id)}><Text style={{ ...FONT.body, fontSize: 13, color: t.muted }}>Remove</Text></Pressable>
            </Row>
          </View>
        ))}

        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 6 }}>
          <Text style={{ ...FONT.bodySemi, fontSize: 15, color: t.ink }}>Options to vote on</Text>
          {!sOpen && <Pressable onPress={() => setSOpen("option")}><Text style={{ ...FONT.bodySemi, color: t.brandText }}>＋ Add option</Text></Pressable>}
        </View>
        {options.length === 0 && !sOpen && <Muted>Found a place you like? Paste the link as an option. Everyone votes, then book the winner.</Muted>}
        {options.map((st, i) => {
          const mine = st.votes.includes(me.id);
          return (
            <View key={st.id} style={card}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 8 }}>
                <Text style={{ ...FONT.bodySemi, fontSize: 15.5, color: t.ink, flex: 1 }}>{i === 0 && st.votes.length > 1 ? "🏆 " : ""}{st.name}</Text>
                {st.pricePerNight ? <Text style={{ ...FONT.bodySemi, fontSize: 14, color: t.ink }}>{money(trip, st.pricePerNight)}<Text style={{ color: t.muted, fontSize: 12 }}>/night</Text></Text> : null}
              </View>
              {st.area ? <Muted style={{ fontSize: 13 }}>{st.area}</Muted> : null}
              <Row gap={10}>
                <Pressable onPress={() => vote(st.id)} style={{ flexDirection: "row", alignItems: "center", gap: 6, borderRadius: 999, borderWidth: 1, borderColor: mine ? t.brandText : t.line, backgroundColor: mine ? t.brand : "transparent", paddingHorizontal: 12, paddingVertical: 6 }}>
                  <Text style={{ ...FONT.bodySemi, fontSize: 13, color: mine ? "#fff" : t.ink }}>👍 {st.votes.length}</Text>
                </Pressable>
                {st.link ? <Pressable onPress={() => Linking.openURL(st.link!)}><Text style={{ ...FONT.bodySemi, fontSize: 13, color: t.brandText }}>View</Text></Pressable> : null}
                <Pressable onPress={() => book(st.id)}><Text style={{ ...FONT.bodySemi, fontSize: 13, color: t.go }}>Mark as booked</Text></Pressable>
                <Pressable onPress={() => remove("stays", st.id)}><Text style={{ ...FONT.body, fontSize: 13, color: t.muted }}>Remove</Text></Pressable>
              </Row>
            </View>
          );
        })}

        {sOpen && (
          <View style={card}>
            <Text style={{ ...FONT.bodySemi, color: t.ink }}>{sOpen === "booked" ? "Add your booking" : "Add an option"}</Text>
            <Field label="Name" value={s.name ?? ""} onChangeText={(v) => setS({ ...s, name: v })} placeholder="Emerson Spice Hotel" />
            <Row gap={8}><Field label="Area" value={s.area ?? ""} onChangeText={(v) => setS({ ...s, area: v })} placeholder="Stone Town" /><Field label={`Price a night (${trip.currency})`} value={s.price ?? ""} onChangeText={(v) => setS({ ...s, price: v.replace(/\D/g, "") })} placeholder="12000" keyboardType="number-pad" /></Row>
            <Field label="Link (optional)" value={s.link ?? ""} onChangeText={(v) => setS({ ...s, link: v })} placeholder="https://www.booking.com/…" autoCapitalize="none" keyboardType="url" />
            {sOpen === "booked" && (
              <>
                <Row gap={8}><View style={{ flex: 1 }}><DateField label="Check in" value={s.checkIn ?? trip.start} onChange={(v) => setS({ ...s, checkIn: v })} /></View><View style={{ flex: 1 }}><DateField label="Check out" value={s.checkOut ?? trip.end} onChange={(v) => setS({ ...s, checkOut: v })} /></View></Row>
                <Field label="Booking reference (optional)" value={s.ref ?? ""} onChangeText={(v) => setS({ ...s, ref: v })} placeholder="4821 993 102" />
              </>
            )}
            <Row gap={8}><Button label="Cancel" kind="ghost" onPress={() => { setSOpen(null); setS({}); }} /><Button label="Save" onPress={saveStay} disabled={!s.name?.trim()} style={{ flex: 1 }} /></Row>
          </View>
        )}

        <View style={{ gap: 8 }}>
          <Muted style={{ fontSize: 13 }}>Find places in {city}{trip.start ? " for your dates" : ""}:</Muted>
          <Row gap={8} wrap>
            {[["Booking.com", `https://www.booking.com/searchresults.html?ss=${q}${dates}`], ["Airbnb", `https://www.airbnb.com/s/${q}/homes${trip.start && trip.end ? `?checkin=${trip.start}&checkout=${trip.end}` : ""}`], ["Hostelworld", `https://www.hostelworld.com/search?search_keywords=${q}`]].map(([l, u]) => (
              <Pressable key={l} onPress={() => Linking.openURL(u)} style={{ borderRadius: 999, borderWidth: 1, borderColor: t.line, paddingHorizontal: 14, paddingVertical: 8 }}>
                <Text style={{ ...FONT.bodySemi, fontSize: 13, color: t.ink }}>{l} ↗</Text>
              </Pressable>
            ))}
          </Row>
        </View>
      </Section>
    </View>
  );
}
