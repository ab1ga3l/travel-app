// The crew's group chat, with Aviora. Paste a TikTok or YouTube link, or write "@Aviora", and she
// reads it and adds the places to the plan. Messages live on the trip, so they sync with the crew.
import { useState } from "react";
import { ActivityIndicator, Linking, Pressable, Text, TextInput, View } from "react-native";
import { Avatars } from "@/components/TripCard";
import { Icon } from "@/components/Icon";
import { tap } from "@/components/ui";
import { API_URL, apiReady, authHeaders } from "@/lib/supabase";
import { tripDays } from "@/shared/tripBuild";
import type { ChatMsg, PlanItem } from "@/shared/tripTypes";
import { FONT, useTheme, withAlpha } from "@/theme";
import { type TabProps, memberName, uid } from "./shared";

const LINK = /https?:\/\/\S+/;

export function ChatTab({ trip, me, update }: TabProps) {
  const t = useTheme();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const chat = trip.chat ?? [];

  const push = (m: ChatMsg) => update((x) => ({ ...x, chat: [...(x.chat ?? []), m].slice(-300) }));
  const addItems = (items: Omit<PlanItem, "id">[]) => update((x) => ({ ...x, items: [...x.items, ...items.map((i) => ({ ...i, id: uid() }))] }));

  const send = async () => {
    const msg = text.trim();
    if (!msg || busy) return;
    setText("");
    await push({ id: uid(), by: me.id, text: msg, at: new Date().toISOString() });
    const askAviora = /@aviora/i.test(msg) || LINK.test(msg);
    if (!askAviora) return;
    if (!apiReady) {
      // No server: keep the link as an idea on the plan so nothing gets lost.
      const link = msg.match(LINK)?.[0];
      if (link) {
        await addItems([{ day: 1, title: "Idea from a video", kind: "note", note: link }]);
        await push({ id: uid(), by: "aviora", text: "I saved that link to your plan as an idea. Once I'm connected I'll pull out the places for you.", at: new Date().toISOString(), added: 1 });
      }
      return;
    }
    setBusy(true);
    try {
      const r = await fetch(`${API_URL}/api/trip-chat`, {
        method: "POST", headers: { "Content-Type": "application/json", ...(await authHeaders()) },
        body: JSON.stringify({
          message: msg, from: me.name,
          trip: { name: trip.name, country: trip.country, start: trip.start, end: trip.end, days: tripDays(trip), currency: trip.currency, budgetPerPerson: trip.budgetPerPerson, people: trip.members.length, plan: trip.items.slice(0, 150).map((i) => ({ day: i.day, time: i.time, title: i.title.slice(0, 140) })) },
          recent: chat.slice(-10).map((m) => ({ from: m.by === "aviora" ? "Aviora" : memberName(trip, m.by), text: m.text.slice(0, 1500) })),
        }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) {
        const link = msg.match(LINK)?.[0];
        if (link) await addItems([{ day: 1, title: "Idea from a video", kind: "note", note: link }]);
        await push({ id: uid(), by: "aviora", text: (j.error ?? "I couldn't reply right now.") + (link ? " I saved the link to your plan as an idea." : ""), at: new Date().toISOString(), added: link ? 1 : 0 });
      } else {
        const add = (j.add ?? []) as { day: number; time: string; title: string; kind: PlanItem["kind"]; note: string; cost: number }[];
        if (add.length) await addItems(add.map((a) => ({ day: Math.max(1, a.day), time: a.time || undefined, title: a.title, kind: a.kind, note: a.note || undefined, cost: a.cost > 0 ? Math.round(a.cost) : undefined })));
        await push({ id: uid(), by: "aviora", text: j.reply ?? "Done!", at: new Date().toISOString(), added: add.length });
      }
    } catch {
      await push({ id: uid(), by: "aviora", text: "I couldn't connect. Check your internet and try again.", at: new Date().toISOString() });
    } finally { setBusy(false); }
  };

  return (
    <View style={{ gap: 12 }}>
      {chat.length === 0 && (
        <View style={{ backgroundColor: t.surface, borderRadius: 18, borderWidth: 1, borderColor: t.line, padding: 16, gap: 8 }}>
          <Text style={{ ...FONT.bodySemi, fontSize: 16, color: t.ink }}>Chat with your crew</Text>
          <Text style={{ ...FONT.body, fontSize: 14.5, lineHeight: 20, color: t.muted }}>Paste a TikTok or YouTube link of a place you love, or write &quot;@Aviora&quot; and ask anything. Aviora reads it and adds the spots to your plan.</Text>
        </View>
      )}
      {chat.map((m) => {
        const mine = m.by === me.id, ai = m.by === "aviora";
        return (
          <View key={m.id} style={{ flexDirection: "row", gap: 8, alignSelf: mine ? "flex-end" : "flex-start", maxWidth: "88%", alignItems: "flex-end" }}>
            {!mine && (ai
              ? <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: t.brand, alignItems: "center", justifyContent: "center" }}><Icon name="aviora" color="#fff" size={16} /></View>
              : <Avatars names={[memberName(trip, m.by)]} size={28} />)}
            <View style={{ gap: 4, flexShrink: 1 }}>
              {!mine && <Text style={{ ...FONT.bodySemi, fontSize: 12, color: t.muted }}>{ai ? "Aviora" : memberName(trip, m.by)}</Text>}
              <View style={{ backgroundColor: mine ? t.brand : ai ? withAlpha(t.brand, 0.18) : t.surface, borderRadius: 18, borderBottomRightRadius: mine ? 6 : 18, borderBottomLeftRadius: mine ? 18 : 6, paddingVertical: 10, paddingHorizontal: 14, borderWidth: mine ? 0 : 1, borderColor: t.line }}>
                <Text style={{ ...FONT.body, fontSize: 15.5, lineHeight: 21, color: mine ? t.onBrand : t.ink }}>
                  {m.text.split(/(https?:\/\/\S+)/).map((part, i) => LINK.test(part)
                    ? <Text key={i} onPress={() => Linking.openURL(part)} style={{ textDecorationLine: "underline" }}>{part.replace(/^https?:\/\/(www\.)?/, "").slice(0, 40)}…</Text>
                    : part)}
                </Text>
              </View>
              {ai && m.added ? <Text style={{ ...FONT.bodyMedium, fontSize: 12, color: t.go }}>✓ Added {m.added} to the plan</Text> : null}
            </View>
          </View>
        );
      })}
      {busy && <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}><ActivityIndicator color={t.brandText} /><Text style={{ ...FONT.body, fontSize: 14, color: t.muted }}>Aviora is reading…</Text></View>}

      <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 8, backgroundColor: t.surface, borderRadius: 24, borderWidth: 1, borderColor: t.line, padding: 6, paddingLeft: 16 }}>
        <TextInput value={text} onChangeText={setText} multiline maxLength={2000} placeholder="Message, link, or @Aviora…" placeholderTextColor={t.muted}
          style={{ flex: 1, minHeight: 36, maxHeight: 120, color: t.ink, ...FONT.body, fontSize: 16, paddingVertical: 8, outlineWidth: 0 }} />
        <Pressable accessibilityLabel="Send" disabled={!text.trim() || busy} onPress={() => { tap(); send(); }}
          style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: text.trim() ? t.brand : t.surface2, alignItems: "center", justifyContent: "center" }}>
          <Icon name="arrow" color={text.trim() ? t.onBrand : t.muted} size={18} />
        </Pressable>
      </View>
      <Pressable onPress={() => setText((x) => (x ? x : "@Aviora "))}><Text style={{ ...FONT.bodyMedium, fontSize: 13, color: t.brandText }}>Ask Aviora</Text></Pressable>
    </View>
  );
}
