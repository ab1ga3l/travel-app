import { useEffect, useState } from "react";
import { Linking, Pressable, Text, View } from "react-native";
import { Between, Body, Button, Card, Field, H3, Muted, Row, Stat } from "@/components/ui";
import { emergencyFor } from "@/shared/geo";
import type { TripDoc } from "@/shared/tripTypes";
import { nameOf } from "@/shared/world";
import { FONT, useTheme, withAlpha } from "@/theme";
import { openWhatsApp, uid } from "./shared";

export const SAFETY_TIPS = [
  "Share your live location with your trusted contact for taxi rides and late nights.",
  "Use registered ride apps or hotel taxis after dark, and check the plate before you get in.",
  "Keep a copy of your passport photo page offline and in your email.",
  "Book your first night before you land, ideally somewhere with 24-hour reception.",
  "Agree a check-in time with your contact. If you go quiet, they know when to act.",
  "Trust your gut. Leaving a place early is always allowed.",
  "Women-only hostel rooms and well-reviewed female-run stays are worth the small premium.",
  "Carry a little cash in a second place in case your wallet goes missing.",
];
const KEY = "tk-safety-contact";

export function SafetyPanel({ trip, update, country, me }: { trip?: TripDoc; update?: (fn: (t: TripDoc) => TripDoc) => Promise<void>; country?: string; me?: string }) {
  const t = useTheme();
  const dest = trip?.country ?? country ?? "KE";
  const sos = emergencyFor(dest);
  const [contact, setContact] = useState({ name: trip?.safety.contactName ?? "", phone: trip?.safety.contactPhone ?? "" });
  const [where, setWhere] = useState("");
  const [saved, setSaved] = useState("");
  const [tips, setTips] = useState(false);
  useEffect(() => {
    if (trip) return;
    try { const c = JSON.parse(localStorage.getItem(KEY) ?? "null"); if (c?.phone || c?.name) setContact(c); } catch { /* none */ }
  }, [trip]);

  const save = () => {
    if (update) update((x) => ({ ...x, safety: { ...x.safety, contactName: contact.name.trim() || undefined, contactPhone: contact.phone.trim() || undefined } }));
    else try { localStorage.setItem(KEY, JSON.stringify(contact)); } catch { /* blocked */ }
    setSaved("Saved.");
  };
  const msg = (kind: "arrived" | "plan" | "help") => {
    const place = where.trim() ? ` at ${where.trim()}` : "";
    const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    if (kind === "arrived") return `✅ I've arrived safely${place}, ${nameOf(dest)} (${time}).`;
    if (kind === "help") return `🆘 I need help${place}, ${nameOf(dest)}. Please call me now. Local police: ${sos.police}.`;
    return `🧭 My plan${trip ? ` for ${trip.name}` : ""}: ${nameOf(dest)}${trip?.start ? ` from ${trip.start}` : ""}${trip?.end ? ` to ${trip.end}` : ""}.${where ? ` Staying at ${where}.` : ""} I'll check in daily. If you don't hear from me in 24 hours, please call me, then my stay.`;
  };
  const send = (kind: "arrived" | "plan" | "help") => {
    const m = msg(kind);
    update?.((x) => ({ ...x, safety: { ...x.safety, checkIns: [{ id: uid(), at: new Date().toISOString(), message: m, by: me }, ...x.safety.checkIns].slice(0, 30) } }));
    openWhatsApp(m, contact.phone);
  };
  const call = (n: string) => Linking.openURL(`tel:${n.replace(/[^\d+]/g, "")}`).catch(() => {});

  return (
    <View style={{ gap: 14 }}>
      {/* Emergency numbers, one tap to call */}
      <View style={{ gap: 8 }}>
        <Text style={{ ...FONT.bodyBold, fontSize: 17, color: t.ink }}>🚨 Emergency in {nameOf(dest)}</Text>
        <View style={{ flexDirection: "row", gap: 10 }}>
          {[["Police", sos.police], ["Ambulance", sos.ambulance]].map(([l, n]) => (
            <Pressable key={l} onPress={() => call(n)} style={({ pressed }) => ({ flex: 1, backgroundColor: withAlpha(t.stop, pressed ? 0.3 : 0.15), borderWidth: 1.5, borderColor: t.stop, borderRadius: 20, paddingVertical: 16, alignItems: "center", gap: 2 })}>
              <Text style={{ ...FONT.displayBold, fontSize: 30, color: t.stop }}>{n}</Text>
              <Text style={{ ...FONT.bodySemi, fontSize: 13, color: t.ink }}>📞 {l}</Text>
            </Pressable>
          ))}
        </View>
        {sos.note ? <Muted style={{ fontSize: 13 }}>{sos.note}</Muted> : null}
      </View>

      {/* Check in */}
      <Card style={{ gap: 12 }}>
        <H3>Check in{contact.name ? ` with ${contact.name}` : ""}</H3>
        <Field label="Where are you? (optional)" value={where} onChangeText={setWhere} placeholder="Hotel name, area" />
        <Button label="✅ I've arrived safely" onPress={() => send("arrived")} style={{ alignSelf: "stretch" }} />
        <Row gap={10}>
          <Button label="🧭 Share my plan" kind="ghost" onPress={() => send("plan")} style={{ flex: 1 }} />
          <Button label="🆘 I need help" kind="danger" onPress={() => send("help")} style={{ flex: 1 }} />
        </Row>
        {trip && trip.safety.checkIns.length > 0 && (
          <View style={{ gap: 6, borderTopWidth: 1, borderTopColor: t.line, paddingTop: 10 }}>
            {trip.safety.checkIns.slice(0, 5).map((c) => (
              <View key={c.id} style={{ flexDirection: "row", gap: 8 }}>
                <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: c.message.startsWith("🆘") ? t.stop : t.go, marginTop: 6 }} />
                <Muted style={{ fontSize: 12.5, flex: 1 }} numberOfLines={2}>{new Date(c.at).toLocaleString([], { weekday: "short", hour: "2-digit", minute: "2-digit" })} · {c.message}</Muted>
              </View>
            ))}
          </View>
        )}
      </Card>

      {/* Trusted contact */}
      <Card style={{ gap: 12 }}>
        <H3>🛡️ Your trusted contact</H3>
        <Muted>Someone back home who gets your check-ins. Messages open in WhatsApp, so we never see them.</Muted>
        <Row gap={10}>
          <Field label="Name" value={contact.name} onChangeText={(name) => setContact({ ...contact, name })} placeholder="Mum" />
          <Field label="WhatsApp number" value={contact.phone} onChangeText={(phone) => setContact({ ...contact, phone })} placeholder="+254 712 345 678" keyboardType="phone-pad" />
        </Row>
        <Row gap={10}><Button label="Save contact" kind="soft" onPress={save} />{saved ? <Muted>{saved}</Muted> : null}</Row>
      </Card>

      <Card style={{ gap: 8 }}>
        <Pressable onPress={() => setTips(!tips)} style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <H3>Tips from women who&apos;ve travelled solo</H3>
          <Text style={{ color: t.muted, fontSize: 16 }}>{tips ? "−" : "+"}</Text>
        </Pressable>
        {tips && SAFETY_TIPS.map((x) => <Body key={x}>•  {x}</Body>)}
      </Card>
    </View>
  );
}
