// Hidden gems: quieter places locals love, with real photos.
import { router } from "expo-router";
import { useMemo, useState } from "react";
import { Linking, Pressable, ScrollView, Text, useWindowDimensions, View } from "react-native";
import { Postcard } from "@/components/Postcard";
import { Muted, Screen, tap } from "@/components/ui";
import { useApp } from "@/lib/store";
import { COUNTRIES, REGIONS, type Region } from "@/shared/countries";
import { GEMS } from "@/shared/gems";
import { gemPhoto, photoCredit } from "@/shared/photos";
import { nameOf } from "@/shared/world";
import { FONT, useTheme } from "@/theme";

export default function Gems() {
  const t = useTheme();
  const { profile } = useApp();
  const [region, setRegion] = useState<Region | "all">("all");
  const { width } = useWindowDimensions();
  const cardW = (Math.min(width, 520) - 36 - 16) / 2;
  const list = useMemo(() => {
    const vs = profile?.vibes ?? [];
    return GEMS.filter((g) => region === "all" || COUNTRIES.find((c) => c.code === g.c)?.region === region)
      .sort((a, b) => Number(b.vibes.some((v) => vs.includes(v))) - Number(a.vibes.some((v) => vs.includes(v))));
  }, [region, profile]);
  const regions = REGIONS.filter((r) => GEMS.some((g) => COUNTRIES.find((c) => c.code === g.c)?.region === r.id));

  return (
    <Screen header padBottom={60}>
      <Muted>Quieter places locals love, picked for your vibe first.</Muted>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingRight: 18 }} style={{ marginRight: -18 }}>
        {([["all", "All"], ...regions.map((r) => [r.id, r.name])] as [Region | "all", string][]).map(([id, name]) => (
          <Pressable key={id} onPress={() => { tap(); setRegion(id); }} style={{ paddingVertical: 8, paddingHorizontal: 14, borderRadius: 999, backgroundColor: region === id ? t.ink : t.surface, borderWidth: 1, borderColor: region === id ? t.ink : t.line }}>
            <Text style={{ ...FONT.bodySemi, fontSize: 14, color: region === id ? t.bg : t.ink }}>{name}</Text>
          </Pressable>
        ))}
      </ScrollView>
      <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 24, paddingTop: 4 }}>
        {list.map((g, i) => {
          const p = gemPhoto(g.id);
          return (
            <View key={g.id} style={{ width: cardW, gap: 10 }}>
              <Postcard code={g.c} name={g.name} photo={p?.url} status={g.kind === "hidden" ? "Hidden gem" : "Famous"} color={g.kind === "hidden" ? t.brandText : t.ready} price={`${g.area} · ${nameOf(g.c)}`} width={cardW} tilt={i % 2 ? 1.3 : -1.1} onPress={() => router.push(`/country/${g.c}`)} />
              <Text numberOfLines={4} style={{ ...FONT.body, fontSize: 13.5, lineHeight: 19, color: t.muted }}>{g.desc}</Text>
              {p && <Pressable onPress={() => Linking.openURL(photoCredit(p))}><Text style={{ ...FONT.body, fontSize: 10.5, color: t.muted }}>Photo: Wikipedia</Text></Pressable>}
            </View>
          );
        })}
      </View>
    </Screen>
  );
}
