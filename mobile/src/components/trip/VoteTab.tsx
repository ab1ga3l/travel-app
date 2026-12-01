import { useCallback, useEffect, useState } from "react";
import { Pressable, Switch, Text, View } from "react-native";
import { Badge, Between, Body, Button, Card, Chip, Empty, Field, H3, Muted, Note, Row, tap } from "@/components/ui";
import { useApp, type Vote } from "@/lib/store";
import { cloudEnabled } from "@/lib/supabase";
import type { Proposal } from "@/shared/tripTypes";
import { FONT, useTheme, withAlpha } from "@/theme";
import { type TabProps, memberName, openWhatsApp, uid } from "./shared";

const isOpen = (p: Proposal) => !p.revealed && (!p.deadline || Date.parse(p.deadline) > Date.now());
const DEADLINES: [number, string][] = [[0, "No deadline"], [24, "24 hours"], [72, "3 days"], [168, "1 week"]];

export function VoteTab({ trip, me, canManage, update }: TabProps) {
  const t = useTheme();
  const { session, castVote, myVotes, voteResults } = useApp();
  const shared = cloudEnabled && !!session;
  const [mine, setMine] = useState<Record<string, Vote>>({});
  const [results, setResults] = useState<Record<string, { yes: number; no: number; abstain: number }>>({});
  const [title, setTitle] = useState("");
  const [detail, setDetail] = useState("");
  const [hours, setHours] = useState(72);
  const [sealed, setSealed] = useState(true);
  const [form, setForm] = useState(trip.proposals.length === 0);

  const refresh = useCallback(async () => {
    if (!shared) return;
    const [m, r] = await Promise.all([myVotes(trip.id), voteResults(trip.id)]);
    setMine(m); setResults(r);
  }, [shared, trip.id, myVotes, voteResults]);
  useEffect(() => { refresh(); }, [refresh, trip.updatedAt]);

  const propose = () => {
    if (!title.trim()) return;
    const p: Proposal = { id: uid(), title: title.trim(), detail: detail.trim() || undefined, kind: "activity", deadline: hours ? new Date(Date.now() + hours * 3600e3).toISOString() : undefined, sealed, createdBy: me.id, at: new Date().toISOString() };
    update((x) => ({ ...x, proposals: [p, ...x.proposals] }));
    setTitle(""); setDetail("");
  };
  const vote = async (p: Proposal, v: Vote) => { await castVote(trip, p.id, v); setMine((m) => ({ ...m, [p.id]: v })); refresh(); };

  return (
    <View style={{ gap: 14 }}>
      {!shared && trip.members.length > 1 && <Note>Friends&apos; votes sync once accounts are on. For now you can collect ideas and record your own vote.</Note>}
      {!form ? (
        <Button label="＋ Propose something to vote on" kind="soft" onPress={() => setForm(true)} />
      ) : (
      <Card style={{ gap: 12 }}>
        <H3>🗳️ Propose something</H3>
        <Field value={title} onChangeText={setTitle} placeholder="Sunset dhow cruise on Saturday?" maxLength={100} />
        <Field value={detail} onChangeText={setDetail} placeholder="Details (optional): KES 3,500 each, 2 hours" maxLength={200} />
        <Row gap={6} wrap>{DEADLINES.map(([h, l]) => <Chip key={h} label={l} on={hours === h} onPress={() => setHours(h)} />)}</Row>
        <Between><Body>🔒 Keep votes sealed until it closes</Body><Switch value={sealed} onValueChange={setSealed} trackColor={{ true: t.brand, false: t.line }} thumbColor="#fff" /></Between>
        <Button label="Start the vote" disabled={!title.trim()} onPress={() => { propose(); setForm(false); }} />
      </Card>
      )}
      {trip.proposals.length === 0 ? <Empty emoji="🗳️" title="No votes yet." text="Propose the first activity, place or date." /> : trip.proposals.map((p) => {
        const r = results[p.id];
        const my = shared ? mine[p.id] : p.localVote;
        const total = r ? r.yes + r.no + r.abstain : 0;
        const open = isOpen(p);
        const verdict = r && !open ? (r.yes > r.no ? "approved" : "declined") : null;
        return (
          <Card key={p.id} style={{ gap: 10 }}>
            <Between>
              <Badge label={open ? "Voting" : verdict === "approved" ? "✅ Approved" : verdict ? "❌ Declined" : "Closed"} t={open ? "lilac" : verdict === "approved" ? "free" : verdict ? "hard" : "unknown"} />
              <Muted style={{ fontSize: 12 }}>by {memberName(trip, p.createdBy)}</Muted>
            </Between>
            <H3>{p.title}</H3>
            {p.detail ? <Muted>{p.detail}</Muted> : null}
            {p.deadline ? <Muted style={{ fontSize: 12 }}>{open ? "Closes" : "Closed"} {new Date(p.deadline).toLocaleString()}</Muted> : null}
            <View style={{ flexDirection: "row", gap: 8 }}>
              {(["yes", "no", "abstain"] as Vote[]).map((v) => {
                const on = my === v, col = v === "yes" ? t.go : v === "no" ? t.stop : t.muted;
                return (
                  <Pressable key={v} disabled={!open} onPress={() => { tap(); vote(p, v); }} style={{ flex: 1, alignItems: "center", gap: 2, paddingVertical: 12, borderRadius: 16, borderWidth: 1.5, borderColor: on ? col : t.line, backgroundColor: on ? withAlpha(col, 0.15) : "transparent", opacity: open || on ? 1 : 0.5 }}>
                    <Text style={{ fontSize: 22 }}>{v === "yes" ? "👍" : v === "no" ? "👎" : "🤷🏾"}</Text>
                    <Text style={{ ...FONT.bodySemi, fontSize: 13, color: on ? col : t.ink }}>{v === "yes" ? "Yes" : v === "no" ? "No" : "Pass"}</Text>
                  </Pressable>
                );
              })}
            </View>
            {my ? <Muted style={{ fontSize: 13 }}>Your vote: {my}{p.sealed && open ? " (only you can see this)" : ""}</Muted> : null}
            {r && total > 0 ? (
              <View style={{ gap: 6 }}>
                <View style={{ flexDirection: "row", height: 12, borderRadius: 6, overflow: "hidden", backgroundColor: t.surface2 }}>
                  {(["yes", "no", "abstain"] as const).map((k) => <View key={k} style={{ flex: r[k], backgroundColor: k === "yes" ? t.go : k === "no" ? t.stop : t.muted }} />)}
                </View>
                <Muted style={{ fontSize: 13 }}>👍 {r.yes} · 👎 {r.no} · 🤷🏾 {r.abstain}</Muted>
              </View>
            ) : shared && p.sealed && open ? <Muted>🔒 Sealed until it closes.</Muted> : null}
            <Row gap={8} wrap>
              <Button label="Share" kind="ghost" small onPress={() => openWhatsApp(`🗳️ Vote on "${p.title}" for ${trip.name}! Open Tokende → Trips → Vote. New? Join with code ${trip.code}.`)} />
              {canManage && open && <Button label="Reveal now" kind="ghost" small onPress={() => update((x) => ({ ...x, proposals: x.proposals.map((q) => (q.id === p.id ? { ...q, revealed: true } : q)) }))} />}
              {canManage && <Button label="Delete" kind="danger" small onPress={() => update((x) => ({ ...x, proposals: x.proposals.filter((q) => q.id !== p.id) }))} />}
            </Row>
          </Card>
        );
      })}
    </View>
  );
}
