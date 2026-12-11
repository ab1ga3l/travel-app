// Chat with Aviora (runs on the web app's /api/chat).
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Animated, FlatList, type FlatListInstance, KeyboardAvoidingView, Platform, Pressable, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AvioraMark } from "@/components/AvioraMark";
import { Icon } from "@/components/Icon";
import { Button, Muted, tap } from "@/components/ui";
import { useApp } from "@/lib/store";
import { API_URL, authHeaders } from "@/lib/supabase";
import { APP } from "@/shared/site";
import { nameOf } from "@/shared/world";
import { FONT, useTheme } from "@/theme";

type Msg = { role: "user" | "assistant"; content: string };
type Pass = { price: number; currency: string; days: number; onSale: boolean; until: string | null };
const dayAndTime = (iso: string) => new Date(iso).toLocaleString(undefined, { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
// The pass is sold only in the browser version (the website). The store apps never show it.
const sellsPass = Platform.OS === "web";

/** Three dots that pulse while Aviora writes. */
function Typing() {
  const t = useTheme();
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(Animated.timing(v, { toValue: 3, duration: 1200, useNativeDriver: Platform.OS !== "web" }));
    loop.start();
    return () => loop.stop();
  }, [v]);
  return (
    <View style={{ flexDirection: "row", gap: 5, padding: 14, backgroundColor: t.surface, borderRadius: 18, borderBottomLeftRadius: 6, alignSelf: "flex-start", borderWidth: 1, borderColor: t.line }}>
      {[0, 1, 2].map((i) => (
        <Animated.View key={i} style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: t.muted, opacity: v.interpolate({ inputRange: [0, i, i + 0.5, i + 1, 3], outputRange: [0.3, 0.3, 1, 0.3, 0.3], extrapolate: "clamp" }) }} />
      ))}
    </View>
  );
}

export default function Ask() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { profile, session } = useApp();
  const name = APP.assistant;
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const { q, reference } = useLocalSearchParams<{ q?: string; reference?: string }>();
  const [limited, setLimited] = useState(false);
  const [pass, setPass] = useState<Pass | null>(null);
  const [passMsg, setPassMsg] = useState("");
  const [buying, setBuying] = useState(false);
  const [text, setText] = useState(typeof q === "string" ? q.slice(0, 500) : "");
  const [busy, setBusy] = useState(false);
  const list = useRef<FlatListInstance>(null);
  const passport = profile ? nameOf(profile.passport) : "my";
  const starters: [string, string, string][] = [
    ["🛂", "Visa-free next month", `Where can I go visa-free with my ${passport} passport next month?`],
    ["🗓️", "Plan 5 days for me", "Plan 5 days for my vibe and budget"],
    ["🇪🇺", "Schengen visa help", "What do I need for a Schengen visa, step by step?"],
    ["💸", "Cheap weekend away", "Where's a cheap, easy weekend trip from where I live?"],
  ];

  // Browser only: load the pass price, and confirm a payment when Paystack sends the traveller back.
  useEffect(() => {
    if (!sellsPass) return;
    (async () => {
      const headers = await authHeaders();
      if (typeof reference === "string" && reference && headers.Authorization) {
        const r = await fetch(`${API_URL}/api/pass/confirm`, { method: "POST", headers: { "Content-Type": "application/json", ...headers }, body: JSON.stringify({ reference }) });
        const j = await r.json().catch(() => ({}));
        setPassMsg(r.ok ? `Thank you! Your ${name} pass is on until ${dayAndTime(j.until)}.` : j.error ?? "We couldn't confirm the payment yet.");
        if (r.ok) setLimited(false);
      }
      const r = await fetch(`${API_URL}/api/pass`, { headers });
      if (r.ok) setPass(await r.json());
    })().catch(() => {});
  }, [reference, session, name]);

  const buyPass = async () => {
    setBuying(true); setPassMsg("");
    try {
      const r = await fetch(`${API_URL}/api/pass`, { method: "POST", headers: { "Content-Type": "application/json", ...(await authHeaders()) }, body: JSON.stringify({ back: "/app/ask" }) });
      const j = await r.json().catch(() => ({}));
      if (r.ok && j.url) { window.location.href = j.url; return; }
      setPassMsg(j.error ?? "Couldn't open the payment page. Please try again.");
    } catch { setPassMsg("Couldn't open the payment page. Please try again."); }
    setBuying(false);
  };

  const send = async (q: string) => {
    if (!q.trim() || busy) return;
    tap();
    const next = [...msgs, { role: "user" as const, content: q.trim() }];
    setMsgs(next); setText(""); setBusy(true);
    setTimeout(() => list.current?.scrollToEnd({ animated: true }), 50);
    try {
      const r = await fetch(`${API_URL}/api/chat`, { method: "POST", headers: { "Content-Type": "application/json", ...(await authHeaders()) }, body: JSON.stringify({ messages: next, profile: profile ? { name: profile.name, passport: profile.passport, home: profile.home, vibes: profile.vibes, interests: profile.interests, budget: profile.budget, company: profile.company, pace: profile.pace, assistantStyle: profile.assistantStyle } : undefined }) });
      const j = await r.json().catch(() => ({}));
      if (r.status === 429 && j.limit === "daily") setLimited(true);
      setMsgs([...next, { role: "assistant", content: r.ok && j.reply ? j.reply : j.error ?? `${name} is getting ready and will be able to answer very soon.` }]);
    } catch { setMsgs([...next, { role: "assistant", content: "I couldn't connect. Check your internet and try again." }]); }
    finally { setBusy(false); setTimeout(() => list.current?.scrollToEnd({ animated: true }), 100); }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: t.bg }} behavior={Platform.OS === "ios" ? "padding" : undefined} keyboardVerticalOffset={90}>
      <FlatList ref={list} data={msgs} keyExtractor={(_, i) => String(i)} contentContainerStyle={{ padding: 18, gap: 12, flexGrow: 1 }}
        ListHeaderComponent={msgs.length === 0 ? (
          <View style={{ gap: 18, paddingTop: 12 }}>
            <View style={{ alignItems: "center", gap: 12 }}>
              <View style={{ width: 84, height: 84, borderRadius: 42, backgroundColor: t.brand, alignItems: "center", justifyContent: "center" }}>
                <AvioraMark size={44} color="#fff" animated />
              </View>
              <Text style={{ ...FONT.displayBold, fontSize: 26, color: t.ink }}>Hi{profile ? ` ${profile.name.split(" ")[0]}` : ""}, I&apos;m {name}</Text>
              <Muted style={{ textAlign: "center", maxWidth: 300 }}>I know your passport and your vibe. Ask me about visas, budgets, where to go and what to do.</Muted>
            </View>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
              {starters.map(([e, title, q]) => (
                <Pressable key={title} onPress={() => send(q)} style={({ pressed }) => ({ width: "48%", flexGrow: 1, backgroundColor: t.surface, borderRadius: 18, borderWidth: 1, borderColor: t.line, padding: 14, gap: 8, transform: [{ scale: pressed ? 0.97 : 1 }] })}>
                  <Text style={{ fontSize: 22 }}>{e}</Text>
                  <Text style={{ ...FONT.bodySemi, fontSize: 14.5, color: t.ink }}>{title}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        ) : undefined}
        renderItem={({ item }) => item.role === "user" ? (
          <View style={{ alignSelf: "flex-end", maxWidth: "85%", backgroundColor: t.brand, borderRadius: 20, borderBottomRightRadius: 6, paddingHorizontal: 14, paddingVertical: 10 }}>
            <Text style={{ ...FONT.body, fontSize: 15.5, lineHeight: 22, color: "#fff" }}>{item.content}</Text>
          </View>
        ) : (
          <View style={{ flexDirection: "row", gap: 8, alignItems: "flex-end", maxWidth: "92%" }}>
            <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: t.brand, alignItems: "center", justifyContent: "center" }}><AvioraMark size={16} color="#fff" /></View>
            <View style={{ flexShrink: 1, backgroundColor: t.surface, borderRadius: 20, borderBottomLeftRadius: 6, borderWidth: 1, borderColor: t.line, paddingHorizontal: 14, paddingVertical: 10 }}>
              <Text style={{ ...FONT.body, fontSize: 15.5, lineHeight: 22, color: t.ink }}>{item.content}</Text>
            </View>
          </View>
        )}
        ListFooterComponent={busy ? <View style={{ marginLeft: 36 }}><Typing /></View> : undefined} />

      {sellsPass && (passMsg || pass?.until || (limited && pass?.onSale)) ? (
        <View style={{ marginHorizontal: 12, marginBottom: 8, padding: 14, gap: 8, backgroundColor: t.surface, borderRadius: 18, borderWidth: 1, borderColor: t.line }}>
          {passMsg ? <Muted>{passMsg}</Muted> : pass?.until ? <Muted>Your {name} pass is on until {dayAndTime(pass.until)}.</Muted> : pass ? (
            <>
              <Text style={{ ...FONT.bodySemi, fontSize: 15.5, color: t.ink }}>Keep planning with a {name} pass</Text>
              <Muted>{pass.days} days of many more questions, trip plans and trip chat replies for {pass.currency} {pass.price.toLocaleString()}. {pass.currency === "KES" ? "Pay once with M-Pesa or a card." : "Pay once by card."} It doesn&apos;t renew by itself.</Muted>
              {session
                ? <Button small label={buying ? "Opening…" : `Get a ${pass.days}-day pass`} busy={buying} onPress={buyPass} />
                : <Button small label="Sign in to get a pass" onPress={() => router.push("/auth")} />}
            </>
          ) : null}
        </View>
      ) : null}

      <View style={{ paddingHorizontal: 12, paddingTop: 8, paddingBottom: insets.bottom + 8, borderTopWidth: 1, borderTopColor: t.line, backgroundColor: t.bg, gap: 6 }}>
        <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 8, backgroundColor: t.surface, borderRadius: 24, borderWidth: 1, borderColor: t.line, paddingLeft: 16, paddingRight: 6, paddingVertical: 6 }}>
          <TextInput value={text} onChangeText={setText} placeholder={`Message ${name}`} placeholderTextColor={t.muted} multiline maxLength={2000}
            style={{ flex: 1, maxHeight: 120, color: t.ink, ...FONT.body, fontSize: 16, paddingVertical: 8, outlineWidth: 0 }} />
          <Pressable accessibilityRole="button" accessibilityLabel="Send" disabled={!text.trim() || busy} onPress={() => send(text)}
            style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: text.trim() ? t.brand : t.surface2, alignItems: "center", justifyContent: "center" }}>
            <Icon name="send" color={text.trim() ? "#fff" : t.muted} size={18} />
          </Pressable>
        </View>
        <Muted style={{ fontSize: 11, textAlign: "center" }}>{name} can make mistakes. Confirm visa rules on official sites.</Muted>
      </View>
    </KeyboardAvoidingView>
  );
}
