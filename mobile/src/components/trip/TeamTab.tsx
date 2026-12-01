// Company retreats: the organiser's dashboard. Who's coming, who's ready, visas, flights, budget,
// announcements, duty of care, and exports for HR and finance. Attendees fill in their own details once.
import { useState } from "react";
import { Linking, Pressable, Text, TextInput, View } from "react-native";
import { MONO } from "@/components/BoardingPass";
import { DateField } from "@/components/DateField";
import { Avatars } from "@/components/TripCard";
import { Button, Chip, Field, Muted, Row, tap } from "@/components/ui";
import { visaRow } from "@/lib/store";
import { exportFile } from "@/lib/exportFile";
import { attendeesCsv, financeCsv, formDone, hasFlight, lastCheckIn, passportCheck, supportLetter } from "@/shared/teams";
import { prepSteps } from "@/shared/travel";
import type { Member } from "@/shared/tripTypes";
import { flag, nameOf, visaLabel, type VisaCode } from "@/shared/world";
import { FONT, useTheme, withAlpha } from "@/theme";
import { type TabProps, money, openWhatsApp, uid } from "./shared";

const STATUS: [NonNullable<Member["status"]>, string][] = [["invited", "Invited"], ["confirmed", "Coming"], ["declined", "Can't come"]];
const kind = (v: VisaCode | undefined) => (v == null ? "home" : typeof v === "number" || v === "vf" || v === "voa" ? "free" : v === "ev" || v === "eta" ? "online" : "embassy");

function Section({ title, right, children }: { title: string; right?: React.ReactNode; children: React.ReactNode }) {
  const t = useTheme();
  return (
    <View style={{ gap: 10 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
        <Text style={{ ...FONT.bodyBold, fontSize: 18, color: t.ink }}>{title}</Text>
        {right}
      </View>
      {children}
    </View>
  );
}

export function TeamTab({ trip, me, canManage, update }: TabProps) {
  const t = useTheme();
  const [open, setOpen] = useState<string | null>(null);
  const [paste, setPaste] = useState("");
  const [adding, setAdding] = useState(false);
  const [note, setNote] = useState("");
  const [signer, setSigner] = useState(me.name);
  const team = trip.team!;
  const people = trip.members;
  const coming = people.filter((m) => m.status !== "declined");
  const confirmed = people.filter((m) => m.status === "confirmed").length;
  const forms = people.filter(formDone).length;
  const visaOf = (m: Member) => (m.passport === trip.country ? undefined : (visaRow(m.passport)[trip.country] as VisaCode));
  const needVisa = coming.filter((m) => ["online", "embassy"].includes(kind(visaOf(m))) && m.passport !== trip.country);
  const visaDone = needVisa.filter((m) => prepSteps(trip, m.passport, visaOf(m)).filter((s) => /visa-apply|evisa$/.test(s.id)).every((s) => trip.checklist[m.id]?.[s.id]));
  const flights = coming.filter((m) => hasFlight(trip, m)).length;
  const budget = (team.budgetPerHead ?? trip.budgetPerPerson) * Math.max(1, coming.length);
  const spent = trip.pot.spends.reduce((a, s) => a + s.amount, 0) + trip.expenses.reduce((a, e) => a + e.amount, 0);
  const setM = (id: string, patch: Partial<Member>) => update((x) => ({ ...x, members: x.members.map((m) => (m.id === id ? { ...m, ...patch } : m)) }));

  const addPasted = () => {
    // One person per line: "Name, email, passport country code, department" (only the name is required).
    const rows = paste.split(/\n/).map((l) => l.split(/[,\t;]/).map((x) => x.trim())).filter((r) => r[0]);
    if (!rows.length) return;
    tap();
    update((x) => ({ ...x, members: [...x.members, ...rows.map(([name, email, pp, dept]) => ({ id: uid(), name: name.slice(0, 60), email: email?.includes("@") ? email : undefined, passport: /^[A-Za-z]{2}$/.test(pp ?? "") ? pp.toUpperCase() : me.passport, department: dept || undefined, role: "member" as const, status: "invited" as const }))] }));
    setPaste(""); setAdding(false);
  };
  const announce = () => {
    if (!note.trim()) return;
    tap();
    update((x) => ({ ...x, announcements: [{ id: uid(), text: note.trim(), at: new Date().toISOString(), by: me.id }, ...(x.announcements ?? [])].slice(0, 50) }));
    setNote("");
  };
  const tile = (n: string, label: string, good: boolean) => (
    <View style={{ width: "48%", flexGrow: 1, backgroundColor: t.surface, borderRadius: 16, borderWidth: 1, borderColor: t.line, padding: 12, gap: 2 }}>
      <Text style={{ ...FONT.displayBold, fontSize: 24, color: good ? t.go : t.ink }}>{n}</Text>
      <Text style={{ fontFamily: MONO, fontSize: 9.5, letterSpacing: 0.8, color: t.muted }}>{label}</Text>
    </View>
  );
  const dot = (c: "ok" | "todo" | "warn") => (c === "ok" ? t.go : c === "warn" ? t.stop : t.lineStrong);

  return (
    <View style={{ gap: 22 }}>
      {/* Company header */}
      <View style={{ backgroundColor: t.brand, borderRadius: 20, padding: 16, gap: 4 }}>
        <Text style={{ fontFamily: MONO, fontSize: 10, letterSpacing: 1.2, color: "rgba(255,255,255,0.75)" }}>COMPANY RETREAT</Text>
        <Text style={{ ...FONT.displayBold, fontSize: 22, color: "#fff" }}>{team.company}</Text>
        <Text style={{ ...FONT.body, fontSize: 14, color: "rgba(255,255,255,0.85)" }}>{coming.length} {coming.length === 1 ? "person" : "people"} · {flag(trip.country)} {nameOf(trip.country)}{trip.start ? ` · ${trip.start}` : ""}{team.purpose ? ` · ${team.purpose}` : ""}</Text>
      </View>

      {/* Readiness at a glance */}
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
        {tile(`${confirmed}/${people.length}`, "CONFIRMED", confirmed === people.length)}
        {tile(`${forms}/${people.length}`, "DETAILS IN", forms === people.length)}
        {tile(needVisa.length ? `${visaDone.length}/${needVisa.length}` : "None", "VISAS SORTED", visaDone.length === needVisa.length)}
        {tile(`${flights}/${coming.length}`, "FLIGHTS ADDED", flights === coming.length && coming.length > 0)}
      </View>

      {/* Budget */}
      {budget > 0 && (
        <View style={{ backgroundColor: t.surface, borderRadius: 18, borderWidth: 1, borderColor: t.line, padding: 14, gap: 8 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
            <Text style={{ ...FONT.bodySemi, color: t.ink }}>Budget</Text>
            <Text style={{ ...FONT.bodySemi, color: spent > budget ? t.stop : t.ink }}>{money(trip, spent)} <Text style={{ color: t.muted }}>of {money(trip, budget)}</Text></Text>
          </View>
          <View style={{ height: 8, borderRadius: 4, backgroundColor: t.surface2, overflow: "hidden" }}><View style={{ width: `${Math.min(100, (spent / budget) * 100)}%`, height: 8, backgroundColor: spent > budget ? t.stop : t.brandText }} /></View>
          <Muted style={{ fontSize: 12.5 }}>{money(trip, team.budgetPerHead ?? trip.budgetPerPerson)} a head × {coming.length}. Spending comes from the Pot and Split tabs.</Muted>
        </View>
      )}

      {/* My details */}
      {!formDone(people.find((m) => m.id === me.id) ?? me) && (
        <Pressable onPress={() => setOpen(me.id)} style={{ backgroundColor: withAlpha(t.ready, 0.12), borderWidth: 1, borderColor: t.ready, borderRadius: 16, padding: 14, gap: 2 }}>
          <Text style={{ ...FONT.bodySemi, color: t.ink }}>Fill in your details</Text>
          <Muted style={{ fontSize: 13 }}>Passport expiry, emergency contact and dietary needs. Takes a minute.</Muted>
        </Pressable>
      )}

      {/* Attendees */}
      <Section title={`Attendees (${people.length})`} right={canManage && !adding ? <Pressable onPress={() => setAdding(true)}><Text style={{ ...FONT.bodySemi, color: t.brandText }}>＋ Add people</Text></Pressable> : undefined}>
        {adding && (
          <View style={{ backgroundColor: t.surface, borderRadius: 18, borderWidth: 1, borderColor: t.line, padding: 14, gap: 10 }}>
            <Muted style={{ fontSize: 13 }}>One person per line: name, work email, passport country (2 letters), team. Paste straight from a spreadsheet.</Muted>
            <TextInput multiline value={paste} onChangeText={setPaste} placeholder={"Wanjiru Kamau, wanjiru@company.co.ke, KE, Finance\nKwame Mensah, kwame@company.com, GH, Sales"} placeholderTextColor={t.muted}
              style={{ minHeight: 110, textAlignVertical: "top", backgroundColor: t.surface2, borderRadius: 12, borderWidth: 1, borderColor: t.line, color: t.ink, fontFamily: MONO, fontSize: 13, padding: 12, outlineWidth: 0 }} />
            <Row gap={8}><Button label="Cancel" kind="ghost" onPress={() => { setAdding(false); setPaste(""); }} /><Button label={`Add ${paste.split("\n").filter((l) => l.trim()).length || ""} people`} onPress={addPasted} disabled={!paste.trim()} style={{ flex: 1 }} /></Row>
          </View>
        )}
        <View style={{ backgroundColor: t.surface, borderRadius: 18, borderWidth: 1, borderColor: t.line }}>
          {people.map((m, i) => {
            const v = visaOf(m), lab = visaLabel(v), pc = passportCheck(m, trip);
            const isOpen = open === m.id, mine = m.id === me.id, edit = canManage || mine;
            return (
              <View key={m.id} style={{ borderTopWidth: i ? 1 : 0, borderTopColor: t.line }}>
                <Pressable onPress={() => setOpen(isOpen ? null : m.id)} style={{ flexDirection: "row", alignItems: "center", gap: 10, padding: 12 }}>
                  <Avatars names={[m.name]} size={34} />
                  <View style={{ flex: 1, gap: 3 }}>
                    <Text numberOfLines={1} style={{ ...FONT.bodySemi, fontSize: 15, color: m.status === "declined" ? t.muted : t.ink }}>{m.name}{mine ? " (you)" : ""}</Text>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                      <Text style={{ ...FONT.body, fontSize: 12, color: m.status === "confirmed" ? t.go : m.status === "declined" ? t.stop : t.muted }}>{STATUS.find(([k]) => k === (m.status ?? "invited"))![1]}</Text>
                      <Text style={{ fontSize: 12, color: t.muted }}>{flag(m.passport)}{m.passport === trip.country ? " home" : ` ${lab.label}`}</Text>
                    </View>
                  </View>
                  {/* Readiness dots: details, passport, flight */}
                  <View style={{ flexDirection: "row", gap: 5 }}>
                    {[formDone(m) ? "ok" : "todo", pc, hasFlight(trip, m) ? "ok" : "todo"].map((c, k) => <View key={k} style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: dot(c as "ok") }} />)}
                  </View>
                </Pressable>
                {isOpen && (
                  <View style={{ paddingHorizontal: 12, paddingBottom: 14, gap: 10 }}>
                    <Row gap={6} wrap>{STATUS.map(([k, l]) => <Chip key={k} label={l} on={(m.status ?? "invited") === k} onPress={edit ? () => setM(m.id, { status: k }) : undefined} />)}</Row>
                    {pc === "warn" && <Text style={{ ...FONT.bodySemi, fontSize: 13, color: t.stop }}>Passport expires less than 6 months after the trip. Renew it before applying for anything.</Text>}
                    {edit ? (
                      <>
                        <Row gap={8}><Field label="Work email" value={m.email ?? ""} onChangeText={(x) => setM(m.id, { email: x })} placeholder="name@company.com" autoCapitalize="none" keyboardType="email-address" /><Field label="Team" value={m.department ?? ""} onChangeText={(x) => setM(m.id, { department: x })} placeholder="Finance" /></Row>
                        <DateField label="Passport expiry date" value={m.passportExpiry} onChange={(x) => setM(m.id, { passportExpiry: x })} />
                        <Row gap={8}><Field label="Emergency contact" value={m.emergencyName ?? ""} onChangeText={(x) => setM(m.id, { emergencyName: x })} placeholder="Name" /><Field label="Their phone" value={m.emergencyPhone ?? ""} onChangeText={(x) => setM(m.id, { emergencyPhone: x })} placeholder="+254…" keyboardType="phone-pad" /></Row>
                        <Row gap={8}><Field label="Dietary needs" value={m.dietary ?? ""} onChangeText={(x) => setM(m.id, { dietary: x })} placeholder="Vegetarian, halal…" /><Field label="T-shirt" value={m.shirt ?? ""} onChangeText={(x) => setM(m.id, { shirt: x })} placeholder="M" /></Row>
                        {canManage && <Field label="Room" value={m.room ?? ""} onChangeText={(x) => setM(m.id, { room: x })} placeholder="Room 12, sharing with Kwame" />}
                        <Muted style={{ fontSize: 12 }}>We never store passport numbers. Only the organisers of this retreat can see these details.</Muted>
                      </>
                    ) : (
                      <Muted style={{ fontSize: 13 }}>{m.department ? `${m.department} · ` : ""}{formDone(m) ? "Details filled in" : "Still to fill in their details"}</Muted>
                    )}
                    {canManage && ["online", "embassy"].includes(kind(v)) && (
                      <Pressable onPress={() => exportFile(`Visa letter - ${m.name}.txt`, supportLetter(trip, m, signer), "text/plain")}>
                        <Text style={{ ...FONT.bodySemi, fontSize: 14, color: t.brandText }}>📄 Download visa support letter</Text>
                      </Pressable>
                    )}
                    {canManage && !mine && m.role !== "owner" && (
                      <Pressable onPress={() => update((x) => ({ ...x, members: x.members.filter((y) => y.id !== m.id) }))}><Text style={{ ...FONT.body, fontSize: 13, color: t.muted }}>Remove from retreat</Text></Pressable>
                    )}
                  </View>
                )}
              </View>
            );
          })}
        </View>
        <Muted style={{ fontSize: 12 }}>Dots: details filled in · passport valid 6 months after · flight added. Green is done.</Muted>
      </Section>

      {/* Announcements */}
      <Section title="Announcements">
        {canManage && (
          <View style={{ flexDirection: "row", gap: 8, alignItems: "flex-end" }}>
            <View style={{ flex: 1 }}><Field value={note} onChangeText={setNote} placeholder="Bus leaves the office at 7:00 sharp" maxLength={280} /></View>
            <Button label="Post" onPress={announce} disabled={!note.trim()} />
          </View>
        )}
        {(trip.announcements ?? []).length === 0 ? <Muted>No announcements yet.</Muted> : (trip.announcements ?? []).slice(0, 8).map((a) => (
          <View key={a.id} style={{ backgroundColor: t.surface, borderRadius: 14, borderWidth: 1, borderColor: t.line, padding: 12, gap: 4 }}>
            <Text style={{ ...FONT.body, fontSize: 15, color: t.ink }}>📣 {a.text}</Text>
            <Muted style={{ fontSize: 12 }}>{new Date(a.at).toLocaleString([], { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</Muted>
          </View>
        ))}
        {canManage && (trip.announcements ?? [])[0] && (
          <Pressable onPress={() => openWhatsApp(`📣 ${team.company} retreat: ${(trip.announcements ?? [])[0].text}`)}><Text style={{ ...FONT.bodySemi, fontSize: 14, color: t.brandText }}>Also send the latest to the WhatsApp group</Text></Pressable>
        )}
      </Section>

      {/* Duty of care */}
      <Section title="Duty of care" right={canManage ? <Pressable onPress={() => openWhatsApp(`🛡️ ${team.company} retreat: please check in on the app (Trip → Safety → "I've arrived safely") so we know you're OK.`)}><Text style={{ ...FONT.bodySemi, color: t.brandText }}>Ask all to check in</Text></Pressable> : undefined}>
        <View style={{ backgroundColor: t.surface, borderRadius: 18, borderWidth: 1, borderColor: t.line }}>
          {coming.map((m, i) => {
            const c = lastCheckIn(trip, m);
            return (
              <View key={m.id} style={{ flexDirection: "row", alignItems: "center", gap: 10, padding: 12, borderTopWidth: i ? 1 : 0, borderTopColor: t.line }}>
                <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: c ? (c.message.startsWith("🆘") ? t.stop : t.go) : t.lineStrong }} />
                <View style={{ flex: 1 }}>
                  <Text style={{ ...FONT.bodySemi, fontSize: 14.5, color: t.ink }}>{m.name}</Text>
                  <Muted style={{ fontSize: 12.5 }} numberOfLines={1}>{c ? `${c.message.startsWith("🆘") ? "Asked for help" : "Checked in"} ${new Date(c.at).toLocaleString([], { weekday: "short", hour: "2-digit", minute: "2-digit" })}` : "No check-in yet"}{m.emergencyName ? ` · ICE: ${m.emergencyName}` : ""}</Muted>
                </View>
                {canManage && m.emergencyPhone ? <Pressable onPress={() => Linking.openURL(`tel:${m.emergencyPhone!.replace(/[^\d+]/g, "")}`)}><Text style={{ ...FONT.bodySemi, fontSize: 13, color: t.brandText }}>Call ICE</Text></Pressable> : null}
              </View>
            );
          })}
        </View>
      </Section>

      {/* Exports */}
      {canManage && (
        <Section title="For HR and finance">
          <Field label="Name on visa letters" value={signer} onChangeText={setSigner} placeholder="Your name and title" />
          <Row gap={8} wrap>
            <Button label="⬇ Attendee list (CSV)" kind="soft" small onPress={() => exportFile(`${trip.name} - attendees.csv`, attendeesCsv(trip, (m) => (m.passport === trip.country ? "home" : visaLabel(visaOf(m)).label)))} />
            <Button label="⬇ Spending (CSV)" kind="soft" small onPress={() => exportFile(`${trip.name} - spending.csv`, financeCsv(trip))} />
          </Row>
          <Muted style={{ fontSize: 12 }}>Opens in Excel or Google Sheets. No passport numbers are included.</Muted>
        </Section>
      )}
    </View>
  );
}
