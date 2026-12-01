import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { MONO } from "@/components/BoardingPass";
import { Badge, Between, Body, Button, Card, Chip, Field, H3, Muted, Note, Row, Strong } from "@/components/ui";
import { settleUp } from "@/shared/tripTypes";
import { FONT, useTheme } from "@/theme";
import { type TabProps, memberName, money, openWhatsApp, uid } from "./shared";

export function SplitTab({ trip, me, update }: TabProps) {
  const t = useTheme();
  const [label, setLabel] = useState("");
  const [amount, setAmount] = useState("");
  const [paidBy, setPaidBy] = useState(me.id);
  const [custom, setCustom] = useState(false);
  const [shares, setShares] = useState<Record<string, string>>({});
  const [err, setErr] = useState("");
  const [form, setForm] = useState(false);
  const settle = settleUp(trip);
  const total = trip.expenses.reduce((a, e) => a + e.amount, 0);

  const add = () => {
    const n = Number(amount);
    if (!label.trim() || !(n > 0)) return setErr("Add what it was and how much.");
    let split: "equal" | Record<string, number> = "equal";
    if (custom) {
      split = Object.fromEntries(Object.entries(shares).map(([k, v]) => [k, Number(v) || 0]).filter(([, v]) => (v as number) > 0));
      const sum = Object.values(split).reduce((a, b) => a + b, 0);
      if (Math.abs(sum - n) > 1) return setErr(`The shares add up to ${money(trip, sum)}, not ${money(trip, n)}.`);
    }
    update((x) => ({ ...x, expenses: [...x.expenses, { id: uid(), label: label.trim(), amount: n, paidBy, split, at: new Date().toISOString() }] }));
    setLabel(""); setAmount(""); setShares({}); setErr(""); setForm(false);
  };

  return (
    <View style={{ gap: 14 }}>
      <Muted>For costs someone paid on the spot, separate from the pot. We work out the fewest transfers to settle up.</Muted>
      {/* Receipt */}
      <View style={{ backgroundColor: "#f3ede2", borderRadius: 6, padding: 18, gap: 10 }}>
        <Text style={{ fontFamily: MONO, fontSize: 13, fontWeight: "700", color: "#1a1416", textAlign: "center", letterSpacing: 2 }}>SETTLE UP</Text>
        <Text style={{ fontFamily: MONO, fontSize: 11, color: "#6b5f4c", textAlign: "center" }}>{trip.name.toUpperCase()} · {trip.expenses.length} EXPENSES</Text>
        <View style={{ borderTopWidth: 1.5, borderStyle: "dashed", borderColor: "#b9ad99" }} />
        {trip.expenses.map((e) => (
          <View key={e.id} style={{ flexDirection: "row", gap: 8 }}>
            <Text numberOfLines={1} style={{ fontFamily: MONO, fontSize: 12.5, color: "#1a1416", flex: 1 }}>{e.label}</Text>
            <Text style={{ fontFamily: MONO, fontSize: 12.5, color: "#1a1416" }}>{Math.round(e.amount).toLocaleString()}</Text>
            <Pressable onPress={() => update((x) => ({ ...x, expenses: x.expenses.filter((y) => y.id !== e.id) }))} hitSlop={8}><Text style={{ fontFamily: MONO, fontSize: 12.5, color: "#a09482" }}>✕</Text></Pressable>
          </View>
        ))}
        {trip.expenses.length > 0 && <View style={{ borderTopWidth: 1.5, borderStyle: "dashed", borderColor: "#b9ad99" }} />}
        <View style={{ flexDirection: "row" }}>
          <Text style={{ fontFamily: MONO, fontSize: 14, fontWeight: "700", color: "#1a1416", flex: 1 }}>TOTAL</Text>
          <Text style={{ fontFamily: MONO, fontSize: 14, fontWeight: "700", color: "#1a1416" }}>{money(trip, total)}</Text>
        </View>
        <View style={{ borderTopWidth: 1.5, borderStyle: "dashed", borderColor: "#b9ad99" }} />
        {settle.length === 0 ? <Text style={{ fontFamily: MONO, fontSize: 13, color: "#2f7a3e", textAlign: "center" }}>ALL SQUARE ✓</Text> : settle.map((s, i) => (
          <View key={i} style={{ flexDirection: "row", gap: 8 }}>
            <Text style={{ fontFamily: MONO, fontSize: 12.5, color: "#1a1416", flex: 1 }}>{memberName(trip, s.from).split(" ")[0].toUpperCase()} → {memberName(trip, s.to).split(" ")[0].toUpperCase()}</Text>
            <Text style={{ fontFamily: MONO, fontSize: 12.5, fontWeight: "700", color: "#8b1e3f" }}>{money(trip, s.amount)}</Text>
          </View>
        ))}
        {settle.length > 0 && <Pressable onPress={() => openWhatsApp(`🧾 ${trip.name}: who owes whom\n${settle.map((s) => `• ${memberName(trip, s.from)} → ${memberName(trip, s.to)}: ${money(trip, s.amount)}`).join("\n")}`)}><Text style={{ ...FONT.bodySemi, fontSize: 14, color: "#8b1e3f", textAlign: "center", marginTop: 4 }}>Share on WhatsApp</Text></Pressable>}
      </View>
      {!form && <Button label="＋ Add an expense" kind="soft" onPress={() => setForm(true)} />}
      {form && (
      <Card style={{ gap: 12 }}>
        <H3>Add an expense</H3>
        <Row gap={10}>
          <Field label="What" value={label} onChangeText={setLabel} placeholder="Dinner at Forodhani" />
          <Field label={`Amount (${trip.currency})`} value={amount} onChangeText={(v) => setAmount(v.replace(/[^\d.]/g, ""))} keyboardType="decimal-pad" />
        </Row>
        <Muted style={{ fontSize: 13 }}>Paid by</Muted>
        <Row gap={6} wrap>{trip.members.map((m) => <Chip key={m.id} label={m.name} on={paidBy === m.id} onPress={() => setPaidBy(m.id)} />)}</Row>
        <Row gap={6}><Chip label="Split equally" on={!custom} onPress={() => setCustom(false)} /><Chip label="Custom amounts" on={custom} onPress={() => setCustom(true)} /></Row>
        {custom && trip.members.map((m) => <Field key={m.id} label={m.name} value={shares[m.id] ?? ""} onChangeText={(v) => setShares({ ...shares, [m.id]: v.replace(/[^\d.]/g, "") })} keyboardType="decimal-pad" />)}
        <Row gap={8}><Button label="Cancel" kind="ghost" onPress={() => setForm(false)} /><Button label="Add expense" onPress={add} style={{ flex: 1 }} /></Row>
        {err ? <Muted>{err}</Muted> : null}
      </Card>
      )}
    </View>
  );
}
