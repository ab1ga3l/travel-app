// Before you fly: a dated timeline for each traveller, built from their own passport.
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Phrasebook } from "@/components/Phrasebook";
import { Badge, Chip, Muted, Note, Progress, Row, tap } from "@/components/ui";
import { visaRow } from "@/lib/store";
import { dueDate, dueLabel, prepSteps } from "@/shared/travel";
import { flag, nameOf, visaLabel, type VisaCode } from "@/shared/world";
import { FONT, useTheme } from "@/theme";
import type { TabProps } from "./shared";

export function ReadyTab({ trip, me, update }: TabProps) {
  const t = useTheme();
  const [who, setWho] = useState(me.id);
  const [open, setOpen] = useState<string | null>(null);
  const m = trip.members.find((x) => x.id === who) ?? me;
  const v = visaRow(m.passport)[trip.country] as VisaCode;
  const steps = prepSteps(trip, m.passport, v);
  const done = steps.filter((s) => trip.checklist[m.id]?.[s.id]).length;
  const label = visaLabel(v);
  const toggle = (key: string) => { tap(); update((x) => ({ ...x, checklist: { ...x.checklist, [m.id]: { ...(x.checklist[m.id] ?? {}), [key]: !x.checklist[m.id]?.[key] } } })); };

  return (
    <View style={{ gap: 14 }}>
      {trip.members.length > 1 && (
        <Row gap={8} wrap>{trip.members.map((x) => <Chip key={x.id} label={`${flag(x.passport)} ${x.id === me.id ? "You" : x.name.split(" ")[0]}`} on={x.id === m.id} onPress={() => setWho(x.id)} />)}</Row>
      )}

      <View style={{ backgroundColor: t.surface, borderRadius: 18, borderWidth: 1, borderColor: t.line, padding: 16, gap: 10 }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
          <View style={{ flex: 1 }}>
            <Text style={{ ...FONT.bodyBold, fontSize: 17, color: t.ink }}>{m.id === me.id ? "Your" : `${m.name.split(" ")[0]}'s`} plan before you fly</Text>
            <Muted style={{ fontSize: 13 }}>{flag(m.passport)} {nameOf(m.passport)} passport → {flag(trip.country)} {nameOf(trip.country)}</Muted>
          </View>
          {m.passport !== trip.country && <Badge label={label.label} t={label.tone} />}
        </View>
        <Progress value={(done / steps.length) * 100} color={t.go} />
        <Muted style={{ fontSize: 13 }}>{done} of {steps.length} done{trip.start ? "" : " · add dates to see when each is due"}</Muted>
      </View>
      {done === steps.length && <Note>🎉 All done. Have an amazing trip!</Note>}

      <View>
        {steps.map((s, i) => {
          const isDone = !!trip.checklist[m.id]?.[s.id];
          const due = dueDate(trip, s);
          const when = dueLabel(due);
          const late = !isDone && when === "Overdue";
          const last = i === steps.length - 1;
          return (
            <View key={s.id} style={{ flexDirection: "row", gap: 12 }}>
              {/* The line */}
              <View style={{ alignItems: "center", width: 28 }}>
                <Pressable onPress={() => toggle(s.id)} accessibilityRole="checkbox" accessibilityState={{ checked: isDone }} hitSlop={8}
                  style={{ width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: isDone ? t.go : late ? t.stop : t.lineStrong, backgroundColor: isDone ? t.go : "transparent", alignItems: "center", justifyContent: "center" }}>
                  {isDone && <Text style={{ color: "#000", fontSize: 14, fontWeight: "800" }}>✓</Text>}
                </Pressable>
                {!last && <View style={{ flex: 1, width: 2, backgroundColor: t.line, marginVertical: 2 }} />}
              </View>
              <Pressable onPress={() => setOpen(open === s.id ? null : s.id)} style={{ flex: 1, paddingBottom: 18, gap: 4 }}>
                <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 8 }}>
                  <Text style={{ ...FONT.bodySemi, fontSize: 15.5, color: isDone ? t.muted : t.ink, textDecorationLine: isDone ? "line-through" : "none", flex: 1 }}>{s.emoji}  {s.title}</Text>
                  {trip.start ? <Text style={{ ...FONT.bodySemi, fontSize: 12.5, color: late ? t.stop : when === "Today" || when === "Tomorrow" ? t.ready : t.muted }}>{when}</Text> : null}
                </View>
                {(open === s.id || (!isDone && i === steps.findIndex((x) => !trip.checklist[m.id]?.[x.id]))) && (
                  <View style={{ gap: 6 }}>
                    <Muted style={{ fontSize: 14, lineHeight: 20 }}>{s.detail}</Muted>
                    {s.docs?.map((d) => <Text key={d} style={{ ...FONT.body, fontSize: 14, color: t.ink }}>•  {d}</Text>)}
                    {s.id.startsWith("visa") || s.id === "evisa" || s.id === "voa" ? (
                      <Pressable onPress={() => router.push("/visa")}><Text style={{ ...FONT.bodySemi, fontSize: 14, color: t.brandText }}>Full visa guide →</Text></Pressable>
                    ) : s.id === "flights" || s.id === "stay" ? (
                      <Text style={{ ...FONT.bodySemi, fontSize: 14, color: t.brandText }}>Add it in the ✈️ Travel tab</Text>
                    ) : null}
                  </View>
                )}
              </Pressable>
            </View>
          );
        })}
      </View>
      {trip.country !== m.passport && <Phrasebook code={trip.country} title="Learn the basics before you go" />}
    </View>
  );
}
