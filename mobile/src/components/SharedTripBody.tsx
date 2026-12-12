// The plan itself, read-only: countdown, summary, announcements, flights and stays, and every day.
// Used for shared links and for the preview before you save a new trip.
import { Linking, Text, View } from "react-native";
import { spotLink } from "@/components/trip/PlanTab";
import { MONO } from "@/components/BoardingPass";
import { CountdownCard, longDate } from "@/components/CountdownCard";
import { Muted } from "@/components/ui";
import type { SharedTrip } from "@/lib/shareTrip";
import type { TripDoc } from "@/shared/tripTypes";
import { FONT, useTheme } from "@/theme";

const KIND: Record<string, string> = { activity: "🎟️", food: "🍲", stay: "🛏️", flight: "✈️", transport: "🚌", event: "🎉", note: "📝" };

/** The plan itself: countdown, summary, announcements, flights and stays, and every day. */
export function SharedTripBody({ s }: { s: SharedTrip }) {
  const t = useTheme();
  // Enough of a trip for the countdown card
  const asTrip = { id: s.k, code: s.k, name: s.n, country: s.c, places: s.p, start: s.s || undefined, end: s.e || undefined, days: s.d, month: s.m } as unknown as TripDoc;
  const days = Array.from(new Set(s.i.map((x) => x[0]))).sort((a, b) => a - b);
  const dayDate = (n: number) => (s.s ? longDate(new Date(Date.parse(s.s + "T12:00:00") + (n - 1) * 864e5).toISOString().slice(0, 10)) : "");
  const card = { backgroundColor: t.surface, borderRadius: 18, borderWidth: 1, borderColor: t.line, padding: 14, gap: 8 } as const;
  const h = (x: string) => <Text style={{ ...FONT.bodyBold, fontSize: 18, color: t.ink }}>{x}</Text>;

  return (
    <>
      {s.t ? (
        <View style={{ backgroundColor: t.brand, borderRadius: 18, padding: 14, gap: 2 }}>
          <Text style={{ fontFamily: MONO, fontSize: 10, letterSpacing: 1.2, color: "rgba(255,255,255,0.75)" }}>COMPANY RETREAT</Text>
          <Text style={{ ...FONT.displayBold, fontSize: 20, color: "#fff" }}>{s.t.company}</Text>
          <Text style={{ ...FONT.body, fontSize: 13.5, color: "rgba(255,255,255,0.85)" }}>{s.t.people} people{s.t.purpose ? ` · ${s.t.purpose}` : ""}</Text>
        </View>
      ) : null}
      <CountdownCard trip={asTrip} />
      {s.b ? <Text style={{ ...FONT.body, fontSize: 15, lineHeight: 22, color: t.ink }}>{s.b}</Text> : null}

      {s.a.length > 0 && <View style={{ gap: 8 }}>{h("Announcements")}{s.a.map((a) => <View key={a} style={card}><Text style={{ ...FONT.body, fontSize: 15, color: t.ink }}>📣 {a}</Text></View>)}</View>}

      {(s.f.length > 0 || s.st.length > 0) && (
        <View style={{ gap: 8 }}>
          {h("Getting there and staying")}
          {s.f.map(([from, to, dep, num], i) => (
            <View key={`f${i}`} style={{ ...card, flexDirection: "row", alignItems: "center", gap: 12 }}>
              <Text style={{ fontSize: 18 }}>✈️</Text>
              <View style={{ flex: 1 }}>
                <Text style={{ ...FONT.bodySemi, color: t.ink }}>{from} → {to}{num ? `  ·  ${num}` : ""}</Text>
                {dep ? <Muted style={{ fontSize: 13 }}>{longDate(dep.slice(0, 10))} · {dep.slice(11, 16)}</Muted> : null}
              </View>
            </View>
          ))}
          {s.st.map(([name, area, cin, cout], i) => (
            <View key={`s${i}`} style={{ ...card, flexDirection: "row", alignItems: "center", gap: 12 }}>
              <Text style={{ fontSize: 18 }}>🛏️</Text>
              <View style={{ flex: 1 }}>
                <Text style={{ ...FONT.bodySemi, color: t.ink }}>{name}</Text>
                <Muted style={{ fontSize: 13 }}>{[area, cin && `${longDate(cin)}${cout ? ` → ${longDate(cout)}` : ""}`].filter(Boolean).join(" · ")}</Muted>
              </View>
            </View>
          ))}
        </View>
      )}

      <View style={{ gap: 12 }}>
        {h(s.t ? "Agenda" : "The plan")}
        {days.length === 0 && <Muted>The plan is still being put together.</Muted>}
        {days.map((n) => (
          <View key={n} style={{ gap: 6 }}>
            <Text style={{ ...FONT.bodySemi, fontSize: 15, color: t.brandText }}>Day {n}{dayDate(n) ? ` · ${dayDate(n)}` : ""}</Text>
            {s.i.filter((x) => x[0] === n).map(([, time, title, kind, note], i) => (
              <View key={i} style={{ flexDirection: "row", gap: 10, paddingVertical: 4 }}>
                <Text style={{ fontFamily: MONO, fontSize: 12, color: t.muted, width: 44, paddingTop: 2 }}>{time || "—"}</Text>
                <Text style={{ fontSize: 16 }}>{KIND[kind] ?? "•"}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={{ ...FONT.body, fontSize: 15, color: t.ink }}>{title}</Text>
                  {note ? <Muted style={{ fontSize: 12.5 }}>{note}</Muted> : null}
                </View>
                {kind !== "note" && kind !== "flight" && !/ask your host|ask locals/i.test(title) && (
                  <Text accessibilityRole="link" onPress={() => Linking.openURL(spotLink({ id: "", day: n, title, kind, note } as never, s.c))} style={{ ...FONT.bodySemi, fontSize: 12, color: t.brandText, paddingTop: 2 }}>📍 Map</Text>
                )}
              </View>
            ))}
          </View>
        ))}
      </View>

    </>
  );
}
