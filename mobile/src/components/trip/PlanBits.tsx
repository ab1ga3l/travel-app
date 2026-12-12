// Small pieces of a plan used on the trip page, the preview and shared links:
// links to check a place (map, TikTok videos, reviews), the second dinner choice,
// and where to stay for your nights with prices.
import { Linking, Pressable, Text, View } from "react-native";
import { tap } from "@/components/ui";
import { mapsLink, reviewsLink, tiktokLink } from "@/shared/places";
import { nightsOf, staySearch } from "@/shared/budget";
import type { Stay } from "@/shared/tripTypes";
import { nameOf } from "@/shared/world";
import { FONT, useTheme } from "@/theme";

/** "Dinner: Lukmaan Restaurant" → "Lukmaan Restaurant". */
export const spotName = (title: string) => title.replace(/^(Breakfast|Lunch|Dinner|Shop|Night out|Night|Sundowner|Visit|See|Do|If you feel like it):\s*/i, "");
/** The area is the first part of a note ("Stone Town · tip"). */
export const spotArea = (note?: string) => (note ?? "").split(" · ")[0].slice(0, 40);
/** Worth looking up: a real, named place (not "Arrive", "Order in" or "ask your host"). */
export const isSpot = (title: string, kind: string) =>
  kind !== "note" && kind !== "flight" && !/ask your host|ask locals|^order in|^arrive in|^travel to|^slow day|somewhere special/i.test(title);

const fmt = (cur: string, n: number) => `${cur} ${Math.round(n).toLocaleString()}`;

function Pill({ label, onPress, strong }: { label: string; onPress: () => void; strong?: boolean }) {
  const t = useTheme();
  return (
    <Pressable accessibilityRole="link" onPress={() => { tap(); onPress(); }} hitSlop={4}
      style={{ borderRadius: 999, borderWidth: 1, borderColor: strong ? t.brandText : t.line, backgroundColor: strong ? t.brand : "transparent", paddingHorizontal: 10, paddingVertical: 4 }}>
      <Text style={{ ...FONT.bodySemi, fontSize: 12, color: strong ? "#fff" : t.ink }}>{label}</Text>
    </Pressable>
  );
}

/** Map · TikTok · Reviews for a named place. */
export function SpotLinks({ title, note, country }: { title: string; note?: string; country: string }) {
  const name = spotName(title), area = spotArea(note), where = [area, nameOf(country)].filter(Boolean).join(" ");
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
      <Pill label="📍 Map" onPress={() => Linking.openURL(mapsLink(name, area, nameOf(country)))} />
      <Pill label="▶︎ TikTok" onPress={() => Linking.openURL(tiktokLink(name, where))} />
      <Pill label="★ Reviews" onPress={() => Linking.openURL(reviewsLink(name, where))} />
    </View>
  );
}

/** The other dinner choice, with a button to switch to it. */
export function AltChoice({ alt, currency, fancy, onSwap, country }: { alt: { title: string; note?: string; cost?: number }; currency: string; fancy: boolean; onSwap?: () => void; country: string }) {
  const t = useTheme();
  return (
    <View style={{ borderRadius: 12, borderWidth: 1, borderColor: t.line, borderStyle: "dashed", padding: 10, gap: 4 }}>
      <Text style={{ ...FONT.bodySemi, fontSize: 11, letterSpacing: 0.8, color: t.muted }}>{fancy ? "OR, SOMETHING FANCIER" : "OR, EAT LOCAL"}</Text>
      <Text style={{ ...FONT.bodySemi, fontSize: 14, color: t.ink }}>{alt.title}{alt.cost ? <Text style={{ ...FONT.body, color: t.muted }}>{`  ·  about ${fmt(currency, alt.cost)}`}</Text> : null}</Text>
      {alt.note ? <Text style={{ ...FONT.body, fontSize: 12.5, color: t.muted }}>{alt.note}</Text> : null}
      <SpotLinks title={alt.title} note={alt.note} country={country} />
      {onSwap && <View style={{ flexDirection: "row" }}><Pill strong label="Switch to this" onPress={onSwap} /></View>}
    </View>
  );
}

/** Where to stay: options for your nights with the price per night and in total, and live searches. */
export function StaysCard({ stays, currency, country, place, people, start, end, days, onBook }: {
  stays: Stay[]; currency: string; country: string; place: string; people: number; start?: string; end?: string; days: number; onBook?: (id: string) => void;
}) {
  const t = useTheme();
  const nights = nightsOf(days);
  const search = staySearch(place, nameOf(country), { start, end, people });
  const nightsOf2 = (s: Stay) => (s.checkIn && s.checkOut ? Math.max(1, Math.round((Date.parse(s.checkOut) - Date.parse(s.checkIn)) / 864e5)) : nights);
  return (
    <View style={{ backgroundColor: t.surface, borderRadius: 20, borderWidth: 1, borderColor: t.line, padding: 14, gap: 12 }}>
      <View style={{ gap: 2 }}>
        <Text style={{ ...FONT.bodyBold, fontSize: 17, color: t.ink }}>🛏️ Where to stay · {nights} night{nights > 1 ? "s" : ""}</Text>
        <Text style={{ ...FONT.body, fontSize: 13, color: t.muted }}>Rough prices for {people > 2 ? `${Math.ceil(people / 2)} rooms` : "one room"}. Check the live price before you book.</Text>
      </View>
      {stays.map((s) => {
        const n = nightsOf2(s);
        const [area, tip] = (s.area ?? "").split(" · ");
        return (
          <View key={s.id} style={{ gap: 6, borderTopWidth: 1, borderTopColor: t.line, paddingTop: 10 }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 10 }}>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={{ ...FONT.bodySemi, fontSize: 15, color: t.ink }}>{s.status === "booked" ? "✅ " : ""}{s.name}</Text>
                <Text style={{ ...FONT.body, fontSize: 12.5, color: t.muted }}>{[area, tip].filter(Boolean).join(" · ")}</Text>
              </View>
              {s.pricePerNight ? (
                <View style={{ alignItems: "flex-end" }}>
                  <Text style={{ ...FONT.bodyBold, fontSize: 14, color: t.ink }}>{fmt(currency, s.pricePerNight * n)}</Text>
                  <Text style={{ ...FONT.body, fontSize: 11.5, color: t.muted }}>{n} × {fmt(currency, s.pricePerNight)}</Text>
                  {people > 1 && <Text style={{ ...FONT.body, fontSize: 11.5, color: t.muted }}>{fmt(currency, (s.pricePerNight * n) / people)} each</Text>}
                </View>
              ) : null}
            </View>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
              <SpotLinks title={s.name} note={s.area} country={country} />
              {onBook && s.status !== "booked" && <Pill label="I booked this" onPress={() => onBook(s.id)} />}
            </View>
          </View>
        );
      })}
      <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap", borderTopWidth: stays.length ? 1 : 0, borderTopColor: t.line, paddingTop: stays.length ? 10 : 0 }}>
        <Text style={{ ...FONT.body, fontSize: 13, color: t.muted, width: "100%" }}>{stays.length ? "More places for your dates:" : `Places in ${place} for your dates:`}</Text>
        <Pill strong label="Booking.com" onPress={() => Linking.openURL(search.booking)} />
        <Pill strong label="Airbnb" onPress={() => Linking.openURL(search.airbnb)} />
      </View>
    </View>
  );
}
