// A trip as a countdown card: a full photo of the place, a big thin "57 Days Until",
// the destination in light lettering and the date. Tap to open the trip.
import { Image } from "expo-image";
import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import { countryPhoto } from "@/shared/photos";
import { daysUntil, tripPhase, type TripDoc } from "@/shared/tripTypes";
import { nameOf } from "@/shared/world";
import { tap } from "./ui";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const ordinal = (n: number) => `${n}${n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] ?? "th"}`;
export const longDate = (iso: string) => { const d = new Date(iso + "T12:00:00"); return `${ordinal(d.getDate())} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`; };
const THIN = { fontWeight: "200" as const, color: "#fff", textShadowColor: "rgba(0,0,0,0.35)", textShadowRadius: 12 };

export function CountdownCard({ trip, height = 190 }: { trip: TripDoc; height?: number }) {
  const phase = tripPhase(trip);
  const d = daysUntil(trip.start);
  const dayOf = trip.start ? Math.floor((Date.now() - Date.parse(trip.start + "T00:00:00")) / 864e5) + 1 : 1;
  // The big number and the words under it
  const [big, small] = phase === "now" ? [String(dayOf), "Day of the trip"]
    : phase === "past" ? ["✓", "Been there"]
    : d != null && d >= 0 ? [String(d), d === 0 ? "Today!" : d === 1 ? "Day Until" : "Days Until"]
    : trip.month ? [MONTHS[trip.month - 1].slice(0, 3), "Dates not set"] : ["—", "Pick your dates"];
  // The big name is the towns if the trip has them ("Malindi & Watamu"), else the country.
  const place = trip.places?.length ? trip.places.slice(0, 2).join(" & ") : nameOf(trip.country);
  const title = trip.name && !trip.name.toLowerCase().includes(place.toLowerCase()) ? trip.name : trip.places?.length ? nameOf(trip.country) : undefined;
  const photo = countryPhoto(trip.country)?.url;
  const id = `cd${trip.id.replace(/[^a-zA-Z0-9]/g, "").slice(0, 8)}`;

  return (
    <Pressable onPress={() => { tap(); router.push(`/trip/${trip.id}`); }} accessibilityLabel={`${trip.name}: ${big} ${small}`}
      style={({ pressed }) => ({ height, borderRadius: 22, overflow: "hidden", backgroundColor: "#151517", transform: [{ scale: pressed ? 0.98 : 1 }] })}>
      {photo && <Image source={{ uri: photo }} style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }} contentFit="cover" transition={250} cachePolicy="disk" />}
      <Svg width="100%" height="100%" style={{ position: "absolute" }} preserveAspectRatio="none" viewBox="0 0 100 100">
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#000" stopOpacity="0.15" /><Stop offset="0.5" stopColor="#000" stopOpacity="0.25" /><Stop offset="1" stopColor="#000" stopOpacity="0.55" />
          </LinearGradient>
        </Defs>
        <Rect width="100" height="100" fill={`url(#${id})`} />
      </Svg>
      <View style={{ flex: 1, paddingHorizontal: 20, paddingVertical: 14, justifyContent: "space-between" }}>
        {title ? <Text numberOfLines={1} style={{ ...THIN, fontStyle: "italic", fontWeight: "300", fontSize: 15, textAlign: "center", opacity: 0.95 }}>{title}</Text> : <View />}
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <Text adjustsFontSizeToFit numberOfLines={1} style={{ ...THIN, fontSize: big.length > 3 ? 54 : 76, lineHeight: big.length > 3 ? 60 : 82, minWidth: 90 }}>{big}</Text>
          <Text adjustsFontSizeToFit numberOfLines={2} style={{ ...THIN, fontWeight: "300", fontSize: 32, lineHeight: 36, flex: 1, textAlign: "right" }}>{place}</Text>
        </View>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end" }}>
          <Text style={{ ...THIN, fontWeight: "300", fontSize: 16 }}>{small}</Text>
          <Text style={{ ...THIN, fontWeight: "300", fontSize: 16 }}>{trip.start ? longDate(trip.start) : trip.days ? `${trip.days} days` : ""}</Text>
        </View>
      </View>
    </Pressable>
  );
}
