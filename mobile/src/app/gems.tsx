// Hidden gems: quieter places locals love, with real photos.
import { router } from "expo-router";
import { useMemo, useState } from "react";
import { Linking, Pressable, ScrollView, Text, View } from "react-native";
import { Poster } from "@/components/Poster";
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
      {list.map((g) => {
        const p = gemPhoto(g.id);
        return (
          <View key={g.id} style={{ gap: 8 }}>
            <Pressable onPress={() => { tap(); router.push(`/country/${g.c}`); }}>
              <Poster code={g.c} seedKey={g.id} region={COUNTRIES.find((c) => c.code === g.c)?.region ?? "africa"} title={g.name} pill={g.kind === "hidden" ? "💎 Hidden gem" : "⭐ Famous"} height={210} photo={p?.url}
                sub={<Text style={{ ...FONT.bodyMedium, fontSize: 13, color: "rgba(255,255,255,0.85)" }}>{g.area} · {nameOf(g.c)}</Text>} />
            </Pressable>
            <Text style={{ ...FONT.body, fontSize: 15, lineHeight: 21, color: t.ink }}>{g.desc}</Text>
            {p && <Pressable onPress={() => Linking.openURL(photoCredit(p))}><Muted style={{ fontSize: 11 }}>Photo: Wikipedia · {p.title}</Muted></Pressable>}
          </View>
        );
      })}
    </Screen>
  );
}
