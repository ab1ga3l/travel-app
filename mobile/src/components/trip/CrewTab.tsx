import * as Clipboard from "expo-clipboard";
import { router } from "expo-router";
import { useState } from "react";
import { Alert, Platform, Pressable, Share, Text, View } from "react-native";
import { Avatars } from "@/components/TripCard";
import { CountryPicker } from "@/components/CountryPicker";
import { Between, Body, Button, Card, Field, H3, Muted, Row, tap } from "@/components/ui";
import { useApp } from "@/lib/store";
import { APP } from "@/shared/site";
import type { Member } from "@/shared/tripTypes";
import { flag, nameOf } from "@/shared/world";
import { FONT, useTheme } from "@/theme";
import { MONO } from "@/components/BoardingPass";
import { type TabProps, openWhatsApp, uid } from "./shared";
import { tripLink } from "@/lib/shareTrip";

export function CrewTab({ trip, me, canManage, update }: TabProps) {
  const t = useTheme();
  const { deleteTrip } = useApp();
  const [name, setName] = useState("");
  const [passport, setPassport] = useState(me.passport);
  const [copied, setCopied] = useState(false);
  const isOwner = me.role === "owner";
  const invite = `✈️ Join "${trip.name}" (${nameOf(trip.country)}) on ${APP.name}! See the plan: ${tripLink(trip)}\nTo join: open the app → Trips → Join, and use code ${trip.code}.`;

  const setRole = (id: string, role: Member["role"]) => update((x) => ({ ...x, members: x.members.map((m) => (m.id === id ? { ...m, role } : m.role === "treasurer" && role === "treasurer" ? { ...m, role: "member" } : m)) }));
  const confirmDelete = () => {
    const go = async () => { await deleteTrip(trip.id); router.back(); };
    if (Platform.OS === "web") { if (confirm(`Delete "${trip.name}" for everyone?`)) go(); return; }
    Alert.alert("Delete trip?", `"${trip.name}" will be deleted for everyone. This can't be undone.`, [{ text: "Cancel", style: "cancel" }, { text: "Delete", style: "destructive", onPress: go }]);
  };

  return (
    <View style={{ gap: 14 }}>
      <View style={{ backgroundColor: "#0b0b0d", borderRadius: 20, borderWidth: 1, borderColor: "#26262b", overflow: "hidden" }}>
        <View style={{ backgroundColor: t.brand, paddingHorizontal: 16, paddingVertical: 10, flexDirection: "row", justifyContent: "space-between" }}>
          <Text style={{ ...FONT.bodyBold, color: "#fff" }}>✈  Invite your crew</Text>
          <Text style={{ fontFamily: MONO, fontSize: 12, color: "rgba(255,255,255,0.8)" }}>GATE</Text>
        </View>
        <Pressable onPress={async () => { tap(); await Clipboard.setStringAsync(trip.code); setCopied(true); setTimeout(() => setCopied(false), 1500); }} style={{ alignItems: "center", gap: 10, paddingVertical: 20 }}>
          <View style={{ flexDirection: "row", gap: 8 }}>
            {trip.code.split("").map((ch, i) => (
              <View key={i} style={{ width: 40, height: 54, borderRadius: 6, backgroundColor: "#1b1b1f", alignItems: "center", justifyContent: "center" }}>
                <Text style={{ fontFamily: MONO, fontSize: 26, fontWeight: "700", color: "#f2efe8" }}>{ch}</Text>
                <View style={{ position: "absolute", left: 0, right: 0, top: 26, height: 1.5, backgroundColor: "rgba(0,0,0,0.7)" }} />
              </View>
            ))}
          </View>
          <Text style={{ ...FONT.body, fontSize: 13, color: "#8a8a90" }}>{copied ? "Copied!" : "Tap to copy the code"}</Text>
        </Pressable>
        <View style={{ flexDirection: "row", gap: 10, paddingHorizontal: 16, paddingBottom: 16 }}>
          <Button label="Share on WhatsApp" onPress={() => openWhatsApp(invite)} style={{ flex: 1 }} />
          <Button label="More" kind="ghost" onPress={() => Share.share({ message: invite })} />
        </View>
      </View>
      <Card style={{ gap: 4 }}>
        <H3>The crew ({trip.members.length})</H3>
        {trip.members.map((m) => (
          <View key={m.id} style={{ paddingVertical: 10, borderTopWidth: 1, borderTopColor: t.line, gap: 8 }}>
            <Row gap={10}>
              <Avatars names={[m.name]} size={36} />
              <View style={{ flex: 1 }}>
                <Body>{m.name}{m.id === me.id ? " (you)" : ""}</Body>
                <Muted style={{ fontSize: 12.5 }}>{flag(m.passport)} {nameOf(m.passport)} · {m.role === "owner" ? "organiser" : m.role === "treasurer" ? "🏦 treasurer" : "member"}{m.userId || m.id === me.id ? "" : " · not on the app yet"}</Muted>
              </View>
            </Row>
            {isOwner && m.role !== "owner" && (
              <Row gap={8}>
                <Button label={m.role === "treasurer" ? "Remove treasurer" : "Make treasurer"} kind="soft" small onPress={() => setRole(m.id, m.role === "treasurer" ? "member" : "treasurer")} />
                <Button label="Remove" kind="ghost" small onPress={() => update((x) => ({ ...x, members: x.members.filter((y) => y.id !== m.id) }))} />
              </Row>
            )}
          </View>
        ))}
      </Card>
      {canManage && (
        <Card style={{ gap: 12 }}>
          <H3>Add someone who isn&apos;t on the app</H3>
          <Field label="Name" value={name} onChangeText={setName} placeholder="Wanjiru" />
          <CountryPicker label="Their passport" value={passport} onChange={setPassport} />
          <Button label="Add to crew" kind="soft" disabled={!name.trim()} onPress={() => { update((x) => ({ ...x, members: [...x.members, { id: uid(), name: name.trim(), passport, role: "member" }] })); setName(""); }} />
        </Card>
      )}
      {isOwner && <Between><Muted>Organiser only</Muted><Button label="Delete trip" kind="danger" small onPress={confirmDelete} /></Between>}
    </View>
  );
}
