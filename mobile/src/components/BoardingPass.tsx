// A trip as a boarding pass: route, date, countdown, the invite code as the gate, and a tear-off stub.
import { router } from "expo-router";
import { Platform, Pressable, Text, View } from "react-native";
import Svg, { Rect } from "react-native-svg";
import { useApp } from "@/lib/store";
import { OCCASIONS } from "@/shared/site";
import { daysUntil, potRaised, tripPhase, type TripDoc } from "@/shared/tripTypes";
import { nameOf } from "@/shared/world";
import { FONT, useTheme } from "@/theme";
import { Icon } from "./Icon";
import { Avatars, readyPct } from "./TripCard";
import { tap } from "./ui";

export const MONO = Platform.select({ ios: "Menlo", android: "monospace", default: "ui-monospace, SFMono-Regular, Menlo, monospace" });
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const fmt = (iso?: string) => { if (!iso) return ""; const d = new Date(iso + "T00:00:00"); return `${d.getDate()} ${MONTHS[d.getMonth()]}`; };

/** Bars drawn from the trip id, so each pass has its own barcode. */
function Barcode({ seed, color, height = 34 }: { seed: string; color: string; height?: number }) {
  let h = 0;
  const bars: { x: number; w: number }[] = [];
  let x = 0;
  for (let i = 0; x < 200; i++) {
    h = (h * 31 + seed.charCodeAt(i % seed.length) + i) % 997;
    const w = 1 + (h % 3);
    if (i % 2 === 0) bars.push({ x, w });
    x += w + 1 + (h % 2);
  }
  return (
    <Svg width="100%" height={height} viewBox="0 0 200 34" preserveAspectRatio="none">
      {bars.map((b, i) => <Rect key={i} x={b.x} y={0} width={b.w} height={34} fill={color} />)}
    </Svg>
  );
}

export function BoardingPass({ trip }: { trip: TripDoc }) {
  const t = useTheme();
  const { profile } = useApp();
  const from = profile?.home ?? profile?.passport ?? "KE";
  const phase = tripPhase(trip);
  const d = daysUntil(trip.start);
  const occ = OCCASIONS.find((o) => o.id === trip.occasion);
  const ready = readyPct(trip);
  const pot = trip.pot.target ? Math.min(100, Math.round((potRaised(trip) / trip.pot.target) * 100)) : null;
  const fl = (trip.flights ?? [])[0];
  const date = fl?.departs ? `${fmt(fl.departs.slice(0, 10))} · ${fl.departs.slice(11, 16)}` : trip.start ? `${fmt(trip.start)}${trip.end ? ` – ${fmt(trip.end)}` : ""}` : trip.month ? `${MONTHS[trip.month - 1]} · flexible` : "Not set";
  const boarding = phase === "now" ? "On the trip" : phase === "past" ? "Landed" : d != null && d >= 0 ? (d === 0 ? "Today" : `In ${d} ${d === 1 ? "day" : "days"}`) : "Pick dates";
  const paper = t.surface, ink = t.ink, faint = t.muted;
  const label = { fontFamily: MONO, fontSize: 9.5, letterSpacing: 0.8, color: faint } as const;
  const notch = (side: "left" | "right") => ({ position: "absolute" as const, [side]: -11, top: -11, width: 22, height: 22, borderRadius: 11, backgroundColor: t.bg });

  return (
    <Pressable onPress={() => { tap(); router.push(`/trip/${trip.id}`); }} style={({ pressed }) => ({ transform: [{ scale: pressed ? 0.98 : 1 }], opacity: phase === "past" ? 0.85 : 1 })} accessibilityLabel={`${trip.name}, ${nameOf(trip.country)}`}>
      <View style={{ backgroundColor: paper, borderRadius: 20, borderWidth: 1, borderColor: t.line, overflow: "hidden" }}>
        {/* Airline strip */}
        <View style={{ backgroundColor: t.brand, paddingHorizontal: 16, paddingVertical: 10, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <Text numberOfLines={1} style={{ ...FONT.bodyBold, fontSize: 15, color: "#fff", flex: 1 }}>{occ && occ.id !== "none" ? `${occ.emoji} ` : ""}{trip.name}</Text>
          <Text style={{ fontFamily: MONO, fontSize: 11, color: "rgba(255,255,255,0.8)" }}>{phase === "past" ? "COMPLETED" : "BOARDING PASS"}</Text>
        </View>

        {/* Route */}
        <View style={{ paddingHorizontal: 16, paddingTop: 14, flexDirection: "row", alignItems: "center" }}>
          <View style={{ flex: 1 }}>
            <Text style={{ ...FONT.displayBold, fontSize: 34, color: ink, letterSpacing: 1 }}>{fl?.from ?? from}</Text>
            <Text numberOfLines={1} style={{ ...FONT.body, fontSize: 13, color: faint }}>{nameOf(from)}</Text>
          </View>
          <View style={{ alignItems: "center", paddingHorizontal: 8, flex: 1 }}>
            <View style={{ flexDirection: "row", alignItems: "center", width: "100%" }}>
              <View style={{ flex: 1, borderTopWidth: 1.5, borderStyle: "dashed", borderColor: faint }} />
              <Text style={{ fontSize: 16, marginHorizontal: 6, color: t.brandText }}>✈</Text>
              <View style={{ flex: 1, borderTopWidth: 1.5, borderStyle: "dashed", borderColor: faint }} />
            </View>
            {fl?.number ? <Text style={{ fontFamily: MONO, fontSize: 11, color: faint, marginTop: 4 }}>{fl.number}</Text> : null}
          </View>
          <View style={{ flex: 1, alignItems: "flex-end" }}>
            <Text style={{ ...FONT.displayBold, fontSize: 34, color: ink, letterSpacing: 1 }}>{fl?.to ?? trip.country}</Text>
            <Text numberOfLines={1} style={{ ...FONT.body, fontSize: 13, color: faint }}>{nameOf(trip.country)}</Text>
          </View>
        </View>

        {/* Details */}
        <View style={{ paddingHorizontal: 16, paddingVertical: 14, flexDirection: "row", justifyContent: "space-between", gap: 8 }}>
          {[["DATE", date], ["BOARDING", boarding], ["GATE", trip.code]].map(([k, v]) => (
            <View key={k} style={{ gap: 3, flexShrink: 1 }}>
              <Text style={label}>{k}</Text>
              <Text numberOfLines={1} style={{ ...(k === "GATE" ? { fontFamily: MONO, fontWeight: "700" as const } : FONT.bodySemi), fontSize: 15, color: k === "BOARDING" && phase !== "past" ? t.brandText : ink }}>{v}</Text>
            </View>
          ))}
        </View>

        {/* Tear line */}
        <View style={{ height: 0, marginHorizontal: 14, borderTopWidth: 1.5, borderStyle: "dashed", borderColor: t.lineStrong }}>
          <View style={notch("left")} /><View style={notch("right")} />
        </View>

        {/* Stub */}
        <View style={{ padding: 16, flexDirection: "row", alignItems: "center", gap: 14 }}>
          <View style={{ flex: 1, gap: 8 }}>
            <View style={{ flexDirection: "row", gap: 16 }}>
              <View style={{ gap: 3 }}><Text style={label}>READY</Text><Text style={{ ...FONT.bodySemi, fontSize: 14, color: ready === 100 ? t.go : ink }}>{ready}%</Text></View>
              {pot != null && <View style={{ gap: 3 }}><Text style={label}>POT</Text><Text style={{ ...FONT.bodySemi, fontSize: 14, color: ink }}>{pot}%</Text></View>}
              <View style={{ gap: 3 }}><Text style={label}>CREW</Text><Avatars names={trip.members.map((m) => m.name)} size={22} /></View>
            </View>
            <View style={{ opacity: 0.85 }}><Barcode seed={trip.id + trip.code} color={ink} height={26} /></View>
          </View>
          <Icon name="chevron" color={faint} size={20} />
        </View>
      </View>
    </Pressable>
  );
}
