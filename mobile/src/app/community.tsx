// Community: ask travellers who've been there. Posts are shared through Supabase (same tables as the website).
import { useCallback, useEffect, useState } from "react";
import { Linking, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { CountryPicker } from "@/components/CountryPicker";
import { Button, Card, Chip, Empty, Muted, Note, Row, Screen, Strong, tap } from "@/components/ui";
import { useApp } from "@/lib/store";
import { cloudEnabled, sb } from "@/lib/supabase";
import { flag, nameOf } from "@/shared/world";
import { FONT, R, useTheme } from "@/theme";

const TOPICS = [["visa", "🛂 Visa"], ["money", "💳 Money"], ["safety", "🛟 Safety"], ["gems", "💎 Gems"], ["transport", "🚌 Getting around"], ["moving", "🏡 Moving"], ["meetups", "👋 Meetups"]] as const;
type Topic = (typeof TOPICS)[number][0];
interface Post { id: string; user_id: string; author_name: string; country: string | null; topic: Topic; body: string; link: string | null; created_at: string; replies?: { id: string; user_id: string; author_name: string; body: string }[] }
const REASONS = [["spam", "Spam"], ["scam", "Scam or fraud"], ["abuse", "Hateful or abusive"], ["unsafe", "Unsafe or illegal"], ["other", "Something else"]] as const;
type Target = { kind: "post" | "reply"; id: string; userId: string; name: string };

export default function Community() {
  const t = useTheme();
  const { profile, session } = useApp();
  const [topic, setTopic] = useState<Topic | "">("");
  const [country, setCountry] = useState<string | undefined>(undefined);
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [body, setBody] = useState("");
  const [newTopic, setNewTopic] = useState<Topic>("visa");
  const [msg, setMsg] = useState("");
  const [target, setTarget] = useState<Target | null>(null);
  const [gone, setGone] = useState<Set<string>>(new Set());
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    const c = sb();
    if (!c) { setPosts([]); return; }
    let q = c.from("posts").select("id,user_id,author_name,country,topic,body,link,created_at,replies(id,user_id,author_name,body)").order("created_at", { ascending: false }).limit(50);
    if (topic) q = q.eq("topic", topic);
    if (country) q = q.eq("country", country);
    const { data } = await q;
    setPosts((data ?? []) as Post[]);
  }, [topic, country]);
  useEffect(() => { load(); }, [load]);

  const post = async () => {
    const c = sb();
    if (!c || !session || body.trim().length < 5) return;
    const { error } = await c.from("posts").insert({ user_id: session.user.id, author_name: profile?.name.split(" ")[0] || "Traveller", country: country ?? null, topic: newTopic, body: body.trim() });
    if (error) return setMsg("Couldn't post. Please try again.");
    setBody(""); setMsg("Posted!"); load();
  };

  // Report and block: the App Store and Google Play require both for anything people post.
  const report = async (tg: Target, reason: string) => {
    const c = sb();
    if (!c) return;
    tap();
    const { error } = await c.rpc("report_content", { p_kind: tg.kind, p_id: tg.id, p_reason: reason });
    if (error) return setNotice("Couldn't send the report. Please try again.");
    setGone((g) => new Set(g).add(tg.id)); setTarget(null);
    setNotice("Thanks for reporting it. We'll review it within 24 hours, and you won't see it again.");
  };
  const block = async (tg: Target) => {
    const c = sb();
    if (!c || !session) return;
    tap();
    const { error } = await c.from("blocks").upsert({ blocker: session.user.id, blocked: tg.userId });
    if (error) return setNotice("Couldn't block them. Please try again.");
    setTarget(null); setNotice(`You've blocked ${tg.name}. You won't see their posts or replies.`); load();
  };
  const canFlag = (userId: string) => !!session && userId !== session.user.id;
  const flagMenu = (tg: Target) => target?.id === tg.id ? (
    <View style={{ backgroundColor: t.surface2, borderRadius: 12, padding: 12, gap: 10 }}>
      <Strong style={{ fontSize: 14 }}>What&apos;s wrong with this {tg.kind}?</Strong>
      <Row gap={6} wrap>{REASONS.map(([id, label]) => <Chip key={id} label={label} onPress={() => report(tg, id)} />)}</Row>
      <Row gap={10}>
        <Button label={`Block ${tg.name}`} kind="danger" small onPress={() => block(tg)} />
        <Button label="Cancel" kind="ghost" small onPress={() => setTarget(null)} />
      </Row>
    </View>
  ) : (
    <Pressable onPress={() => { tap(); setTarget(tg); }} hitSlop={8} accessibilityRole="button">
      <Text style={{ ...FONT.bodyMedium, fontSize: 12.5, color: t.muted }}>Report or block</Text>
    </Pressable>
  );

  return (
    <Screen header padBottom={60}>
      <Muted>Ask people who&apos;ve just been there: visas, money, safety and the best spots.</Muted>
      {!cloudEnabled ? (
        <View style={{ gap: 14 }}>
          {/* Noticeboard preview: the topics people will post under */}
          <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 16, paddingTop: 6 }}>
            {TOPICS.slice(0, 6).map(([id, name], i) => (
              <View key={id} style={{ width: "47.5%", backgroundColor: ["#f3ede2", "#f6d9df", "#e3efe4"][i % 3], borderRadius: 4, padding: 14, paddingTop: 18, gap: 4, transform: [{ rotate: `${[-2, 1.5, -1, 2, -1.5, 1][i]}deg` }] }}>
                <View style={{ position: "absolute", top: -6, alignSelf: "center", width: 14, height: 14, borderRadius: 7, backgroundColor: t.brand, borderWidth: 2, borderColor: "rgba(0,0,0,0.25)" }} />
                <Text style={{ ...FONT.bodyBold, fontSize: 15, color: "#1a1416" }}>{name}</Text>
                <Text style={{ ...FONT.body, fontSize: 12.5, lineHeight: 17, color: "#4a3f42" }}>{({ visa: "Interview tips, wait times, what got people approved.", money: "Cards that work, cash, M-Pesa abroad.", safety: "Areas to avoid, rides at night, solo tips.", gems: "Spots that aren't in the guidebooks.", transport: "Buses, ferries, ride apps and real prices.", moving: "Permits, renting and settling in." } as Record<string, string>)[id]}</Text>
              </View>
            ))}
          </View>
          <View style={{ backgroundColor: t.surface, borderRadius: 18, borderWidth: 1, borderColor: t.line, padding: 16, gap: 6 }}>
            <Text style={{ ...FONT.bodySemi, fontSize: 15, color: t.ink }}>The noticeboard opens when accounts go live</Text>
            <Muted style={{ fontSize: 14 }}>Then you can ask travellers with your passport who&apos;ve been where you&apos;re going, and pin your own tips for the next person.</Muted>
          </View>
        </View>
      ) : (
        <>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingRight: 18 }} style={{ marginRight: -18 }}>
            {[["", "All"], ...TOPICS].map(([id, name]) => (
              <Pressable key={id} onPress={() => { tap(); setTopic(id as Topic | ""); }} style={{ paddingVertical: 8, paddingHorizontal: 14, borderRadius: 999, backgroundColor: topic === id ? t.ink : t.surface, borderWidth: 1, borderColor: topic === id ? t.ink : t.line }}>
                <Text style={{ ...FONT.bodySemi, fontSize: 14, color: topic === id ? t.bg : t.ink }}>{name}</Text>
              </Pressable>
            ))}
          </ScrollView>
          <CountryPicker label="Country" value={country} onChange={setCountry} placeholder="Any country" />
          {session ? (
            <Card style={{ gap: 10 }}>
              <TextInput multiline value={body} onChangeText={setBody} placeholder={country ? `Ask about ${nameOf(country)}…` : "Ask a question or share a tip…"} placeholderTextColor={t.muted}
                style={{ minHeight: 70, textAlignVertical: "top", color: t.ink, ...FONT.body, fontSize: 16, outlineWidth: 0, backgroundColor: t.surface2, borderRadius: R.sm, padding: 12 }} />
              <Row gap={6} wrap>{TOPICS.map(([id, name]) => <Pressable key={id} onPress={() => setNewTopic(id)} style={{ paddingVertical: 6, paddingHorizontal: 10, borderRadius: 999, backgroundColor: newTopic === id ? t.surface2 : "transparent", borderWidth: 1, borderColor: t.line }}><Text style={{ ...FONT.bodyMedium, fontSize: 12.5, color: t.ink }}>{name}</Text></Pressable>)}</Row>
              <Row gap={10}><Button label="Post" small disabled={body.trim().length < 5} onPress={post} />{msg ? <Muted>{msg}</Muted> : null}</Row>
            </Card>
          ) : <Note>Create an account to post and reply: Profile → Create account.</Note>}
          {notice ? <Note>{notice}</Note> : null}
          {posts === null ? <Muted>Loading…</Muted> : posts.length === 0 ? <Empty emoji="💬" title="No posts here yet." text="Start the conversation." /> : posts.filter((p) => !gone.has(p.id)).map((p) => (
            <Card key={p.id} style={{ gap: 8 }}>
              <Text style={{ ...FONT.bodySemi, fontSize: 12, color: t.brandText }}>{TOPICS.find(([id]) => id === p.topic)?.[1] ?? p.topic}</Text>
              <Row gap={8} wrap>
                <Strong>{p.author_name}</Strong>
                {p.country ? <Muted style={{ fontSize: 13 }}>{flag(p.country)} {nameOf(p.country)}</Muted> : null}
                <Muted style={{ fontSize: 12 }}>{p.created_at.slice(0, 10)}</Muted>
              </Row>
              <Text style={{ ...FONT.body, fontSize: 15.5, lineHeight: 22, color: t.ink }}>{p.body}</Text>
              {p.link ? <Pressable onPress={() => Linking.openURL(p.link!)}><Text style={{ ...FONT.bodySemi, color: t.brandText }}>Open link ↗</Text></Pressable> : null}
              {p.replies?.filter((r) => !gone.has(r.id)).map((r) => (
                <View key={r.id} style={{ backgroundColor: t.surface2, borderRadius: 12, padding: 10, gap: 4 }}>
                  <Strong style={{ fontSize: 13 }}>{r.author_name}</Strong>
                  <Text style={{ ...FONT.body, fontSize: 14.5, color: t.ink }}>{r.body}</Text>
                  {canFlag(r.user_id) && flagMenu({ kind: "reply", id: r.id, userId: r.user_id, name: r.author_name })}
                </View>
              ))}
              {canFlag(p.user_id) && flagMenu({ kind: "post", id: p.id, userId: p.user_id, name: p.author_name })}
            </Card>
          ))}
        </>
      )}
    </Screen>
  );
}
