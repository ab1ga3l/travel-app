// Festivals and events worth travelling for, by month. Dates change each year, so we link to a search.
import { router } from "expo-router";
import { useMemo, useState } from "react";
import { Linking, Pressable, ScrollView, Text, View } from "react-native";
import { Button, Card, Empty, H3, Muted, Row, Screen, tap } from "@/components/ui";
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
        <Card key={e.name} style={{ gap: 8 }}>
          <Row gap={10}>
            <Text style={{ fontSize: 28 }}>{flag(e.country)}</Text>
            <View style={{ flex: 1 }}>
              <H3>{e.name}</H3>
              <Muted style={{ fontSize: 13 }}>{e.city}, {nameOf(e.country)} · {e.months.map((m) => MONTHS[m - 1]).join(", ")}</Muted>
            </View>
          </Row>
          <Text style={{ ...FONT.body, fontSize: 15, lineHeight: 21, color: t.ink }}>{e.blurb}</Text>
          <Row gap={8}>
            <Button label="Plan a trip around it" small onPress={() => router.push(`/trip/new?country=${e.country}&month=${e.months[0]}&name=${encodeURIComponent(e.name)}`)} />
            <Button label="Check dates" kind="ghost" small onPress={() => Linking.openURL(eventSearchUrl(e))} />
          </Row>
        </Card>
      ))}
    </Screen>
  );
}
