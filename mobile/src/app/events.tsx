// Festivals and events worth travelling for, by month. Dates change each year, so we link to a search.
import { router } from "expo-router";
import { useMemo, useState } from "react";
import { Linking, Pressable, ScrollView, Text, View } from "react-native";
import { MONO } from "@/components/BoardingPass";
import { Empty, Muted, Row, Screen, tap } from "@/components/ui";
import { useApp } from "@/lib/store";
import { EVENTS, eventSearchUrl } from "@/shared/events";
import { tagsFor } from "@/shared/interestTags";
import { flag, nameOf } from "@/shared/world";
import { FONT, useTheme } from "@/theme";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export default function Events() {
  const t = useTheme();
  const { profile } = useApp();
  const now = new Date().getMonth() + 1;
  const [month, setMonth] = useState(0);
  const list = useMemo(() => {
    const tags = tagsFor(profile?.interests);
    const soon = (m: number[]) => Math.min(...m.map((x) => (x - now + 12) % 12));
    return EVENTS.filter((e) => !month || e.months.includes(month))
      .sort((a, b) => Number(b.tags.some((x) => tags.includes(x))) - Number(a.tags.some((x) => tags.includes(x))) || soon(a.months) - soon(b.months));
  }, [month, profile, now]);

  return (
    <Screen header padBottom={60}>
      <Muted>Plan a trip around a moment. Usual months are shown; check the official dates before you book.</Muted>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingRight: 18 }} style={{ marginRight: -18 }}>
        {[[0, "Any month"], ...MONTHS.map((m, i) => [i + 1, m])].map(([id, name]) => (
          <Pressable key={id} onPress={() => { tap(); setMonth(id as number); }} style={{ paddingVertical: 8, paddingHorizontal: 14, borderRadius: 999, backgroundColor: month === id ? t.ink : t.surface, borderWidth: 1, borderColor: month === id ? t.ink : t.line }}>
            <Text style={{ ...FONT.bodySemi, fontSize: 14, color: month === id ? t.bg : t.ink }}>{name}</Text>
          </Pressable>
        ))}
      </ScrollView>
      {list.length === 0 ? <Empty emoji="🎉" title="Nothing that month yet." text="Try another month." /> : list.map((e) => (
        <View key={e.name} style={{ flexDirection: "row", backgroundColor: t.surface, borderRadius: 18, borderWidth: 1, borderColor: t.line, overflow: "hidden" }}>
          {/* Ticket stub: the month */}
          <View style={{ width: 74, backgroundColor: t.brand, alignItems: "center", justifyContent: "center", paddingVertical: 14, gap: 2 }}>
            <Text style={{ fontFamily: MONO, fontSize: 10, letterSpacing: 1, color: "rgba(255,255,255,0.7)" }}>USUALLY</Text>
            <Text style={{ ...FONT.displayBold, fontSize: 22, color: "#fff" }}>{MONTHS[e.months[0] - 1].toUpperCase()}</Text>
            {e.months.length > 1 && <Text style={{ fontFamily: MONO, fontSize: 10, color: "rgba(255,255,255,0.7)" }}>+{e.months.length - 1} MORE</Text>}
            <Text style={{ fontSize: 22, marginTop: 6 }}>{flag(e.country)}</Text>
          </View>
          {/* Perforation */}
          <View style={{ width: 0, borderLeftWidth: 1.5, borderStyle: "dashed", borderColor: t.lineStrong }} />
          <View style={{ flex: 1, padding: 14, gap: 6 }}>
            <Text style={{ ...FONT.bodyBold, fontSize: 16.5, color: t.ink }}>{e.name}</Text>
            <Muted style={{ fontSize: 13 }}>{e.city}, {nameOf(e.country)}</Muted>
            <Text style={{ ...FONT.body, fontSize: 14.5, lineHeight: 20, color: t.ink }}>{e.blurb}</Text>
            <Row gap={14} wrap>
              <Pressable onPress={() => router.push(`/trip/new?country=${e.country}&month=${e.months[0]}&name=${encodeURIComponent(e.name)}`)}><Text style={{ ...FONT.bodySemi, fontSize: 14, color: t.brandText }}>Plan a trip around it</Text></Pressable>
              <Pressable onPress={() => Linking.openURL(eventSearchUrl(e))}><Text style={{ ...FONT.bodySemi, fontSize: 14, color: t.muted }}>Check dates ↗</Text></Pressable>
            </Row>
          </View>
        </View>
      ))}
    </Screen>
  );
}
