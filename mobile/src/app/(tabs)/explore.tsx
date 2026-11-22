// Explore: search, four shortcuts, continent filter, and a two-column grid of real-photo cards.
import { router } from "expo-router";
import { useMemo, useState } from "react";
import { Pressable, ScrollView, Text, TextInput, useWindowDimensions, View } from "react-native";
import { Icon } from "@/components/Icon";
import { Poster } from "@/components/Poster";
import { Badge, Empty, H1, Muted, Screen, tap } from "@/components/ui";
import { useApp, useVisaRow } from "@/lib/store";
import { useMoney } from "@/lib/useMoney";
import { COUNTRIES, REGIONS, type Region } from "@/shared/countries";
import { matchScore } from "@/shared/match";
import { countryPhoto } from "@/shared/photos";
import { visaLabel, type VisaCode } from "@/shared/world";
import { FONT, useTheme } from "@/theme";

const SHORTCUTS = [["💎", "Hidden gems", "/gems"], ["🎉", "Events", "/events"], ["💬", "Community", "/community"], ["🏡", "Move abroad", "/move"]] as const;
const ease = (v: VisaCode | undefined) => (v == null ? 1 : typeof v === "number" || v === "vf" || v === "voa" ? 3 : v === "eta" || v === "ev" ? 2 : 0);

export default function Explore() {
  const t = useTheme();
  const { width } = useWindowDimensions();
  const { profile } = useApp();
  const row = useVisaRow(profile?.passport);
  const { usd } = useMoney();
  const [q, setQ] = useState("");
  const [region, setRegion] = useState<Region | "all">("all");
  const cardW = (Math.min(width, 520) - 18 * 2 - 12) / 2;

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return COUNTRIES.filter((c) => c.code !== profile?.passport && (region === "all" || c.region === region) && (!s || `${c.name} ${c.capital} ${c.highlights.join(" ")}`.toLowerCase().includes(s)))
      .map((c) => ({ c, s: matchScore(c, profile?.vibes ?? []) + ease(row[c.code] as VisaCode) * 15 }))
      .sort((a, b) => b.s - a.s).map((x) => x.c);
  }, [q, region, row, profile]);

  return (
    <Screen>
      <H1>Explore</H1>

      <View style={{ flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: t.surface, borderRadius: 14, borderWidth: 1, borderColor: t.line, paddingHorizontal: 14, height: 48 }}>
        <Icon name="search" color={t.muted} size={20} />
        <TextInput value={q} onChangeText={setQ} placeholder="Search countries, cities, places" placeholderTextColor={t.muted} returnKeyType="search"
          style={{ flex: 1, color: t.ink, ...FONT.body, fontSize: 16, height: "100%", outlineWidth: 0 }} />
      </View>

      <View style={{ flexDirection: "row", gap: 10 }}>
        {SHORTCUTS.map(([e, label, href]) => (
          <Pressable key={href} onPress={() => { tap(); router.push(href); }} style={({ pressed }) => ({ flex: 1, alignItems: "center", gap: 6, paddingVertical: 12, borderRadius: 16, backgroundColor: t.surface, borderWidth: 1, borderColor: t.line, opacity: pressed ? 0.8 : 1 })}>
            <Text style={{ fontSize: 24 }}>{e}</Text>
            <Text numberOfLines={1} style={{ ...FONT.bodyMedium, fontSize: 12, color: t.ink }}>{label}</Text>
          </Pressable>
        ))}
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingRight: 18 }} style={{ marginRight: -18 }}>
        {([["all", "All"], ...REGIONS.map((r) => [r.id, r.name])] as [Region | "all", string][]).map(([id, name]) => (
          <Pressable key={id} onPress={() => { tap(); setRegion(id); }} style={{ paddingVertical: 8, paddingHorizontal: 14, borderRadius: 999, backgroundColor: region === id ? t.ink : t.surface, borderWidth: 1, borderColor: region === id ? t.ink : t.line }}>
            <Text style={{ ...FONT.bodySemi, fontSize: 14, color: region === id ? t.bg : t.ink }}>{name}</Text>
          </Pressable>
        ))}
      </ScrollView>

      <Muted style={{ fontSize: 13 }}>{list.length} {list.length === 1 ? "place" : "places"} · easiest visas for you first</Muted>
      {list.length === 0 ? <Empty emoji="🧭" title="Nothing matches." text="Try another search or continent." /> : (
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
          {list.map((c) => {
            const v = visaLabel(row[c.code] as VisaCode);
            return (
              <Pressable key={c.code} onPress={() => { tap(); router.push(`/country/${c.code}`); }} style={({ pressed }) => ({ width: cardW, opacity: pressed ? 0.9 : 1 })}>
                <Poster code={c.code} region={c.region} title={c.name} height={cardW * 1.25} photo={countryPhoto(c.code)?.url} style={{ padding: 12 }}
                  sub={<View style={{ gap: 6 }}><Text style={{ ...FONT.bodyMedium, fontSize: 12.5, color: "rgba(255,255,255,0.85)" }}>{usd(c.dailyBudget[1])}/day</Text><Badge label={v.label} t={v.tone} onDark /></View>} />
              </Pressable>
            );
          })}
        </View>
      )}
    </Screen>
  );
}
