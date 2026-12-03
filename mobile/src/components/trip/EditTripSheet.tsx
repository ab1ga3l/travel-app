// Edit a trip's details yourself: name, country, towns, dates, length, who's coming and budget.
// Your plan stays as it is; if you add days, they appear in the Plan tab ready to fill.
import { router } from "expo-router";
import { useState } from "react";
import { useApp } from "@/lib/store";
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CountryPicker } from "@/components/CountryPicker";
import { DateField } from "@/components/DateField";
import { Chip, Field, Muted, Row, tap } from "@/components/ui";
import type { TripDoc } from "@/shared/tripTypes";
import { tripDays } from "@/shared/tripBuild";
import { FONT, useTheme } from "@/theme";

const WHO: [TripDoc["company"], string][] = [["solo", "Just me"], ["couple", "Couple"], ["friends", "Friends"], ["family", "Family"]];
const addDays = (iso: string, n: number) => { const d = new Date(iso + "T12:00:00"); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };

export function EditTripSheet({ trip, open, onClose, update }: { trip: TripDoc; open: boolean; onClose: () => void; update: (fn: (t: TripDoc) => TripDoc) => Promise<void> }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const [name, setName] = useState(trip.name);
  const [country, setCountry] = useState(trip.country);
  const [towns, setTowns] = useState((trip.places ?? []).join(", "));
  const [start, setStart] = useState(trip.start);
  const [days, setDays] = useState(String(tripDays(trip)));
  const [who, setWho] = useState(trip.company);
  const [budget, setBudget] = useState(trip.budgetPerPerson ? String(trip.budgetPerPerson) : "");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const { deleteTrip } = useApp();

  const save = async () => {
    tap();
    const n = Math.max(1, Math.min(30, Number(days) || 1));
    const places = towns.split(/,|&|\band\b/i).map((x) => x.trim()).filter(Boolean).slice(0, 4);
    await update((x) => ({
      ...x, name: name.trim() || x.name, country, places: places.length ? places : undefined, company: who,
      start: start || undefined, end: start ? addDays(start, n - 1) : undefined, days: n,
      budgetPerPerson: Number(budget) || 0,
    }));
    onClose();
  };

  return (
    <Modal visible={open} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <KeyboardAvoidingView style={{ flex: 1, backgroundColor: t.bg }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 18, paddingTop: 16, paddingBottom: 8 }}>
          <Pressable onPress={onClose} hitSlop={12}><Text style={{ ...FONT.body, fontSize: 16, color: t.muted }}>Cancel</Text></Pressable>
          <Text style={{ ...FONT.bodyBold, fontSize: 17, color: t.ink }}>Trip details</Text>
          <Pressable onPress={save} hitSlop={12}><Text style={{ ...FONT.bodyBold, fontSize: 16, color: t.brandText }}>Save</Text></Pressable>
        </View>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 18, gap: 16, paddingBottom: insets.bottom + 40 }}>
          <Field label="Trip name" value={name} onChangeText={setName} maxLength={60} />
          <CountryPicker label="Country" cities value={country} onChange={(c, city) => { setCountry(c); if (city && !towns.toLowerCase().includes(city.toLowerCase())) setTowns(towns ? `${towns}, ${city}` : city); }} />
          <Field label="Towns or areas" value={towns} onChangeText={setTowns} placeholder="e.g. Malindi, Watamu" />
          <Row gap={10}>
            <View style={{ flex: 1.4 }}><DateField label="Leaving on" value={start} onChange={setStart} /></View>
            <View style={{ flex: 1 }}><Field label="Days" value={days} onChangeText={(v) => setDays(v.replace(/\D/g, "").slice(0, 2))} keyboardType="number-pad" /></View>
          </Row>
          {start ? <Muted style={{ fontSize: 13, marginTop: -8 }}>Back on {addDays(start, Math.max(1, Number(days) || 1) - 1)}</Muted> : null}
          <View style={{ gap: 8 }}>
            <Text style={{ ...FONT.bodySemi, fontSize: 15, color: t.muted }}>Who&apos;s coming</Text>
            <Row gap={8} wrap>{WHO.map(([k, l]) => <Chip key={k} label={l} on={who === k} onPress={() => setWho(k)} />)}</Row>
          </View>
          <Field label={`Budget each (${trip.currency})`} value={budget} onChangeText={(v) => setBudget(v.replace(/\D/g, ""))} placeholder="Optional" keyboardType="number-pad" />
          <Pressable onPress={async () => {
            tap();
            if (!confirmDelete) { setConfirmDelete(true); setTimeout(() => setConfirmDelete(false), 4000); return; }
            await deleteTrip(trip.id); onClose(); if (router.canGoBack()) router.back(); else router.replace("/trips");
          }} style={{ borderRadius: 14, borderWidth: 1, borderColor: t.stop, paddingVertical: 12, alignItems: "center" }}>
            <Text style={{ ...FONT.bodySemi, fontSize: 15, color: t.stop }}>{confirmDelete ? "Tap again to delete this trip" : "Delete trip"}</Text>
          </Pressable>
          <Muted style={{ fontSize: 13 }}>Your plan stays as it is. New days show up in the Plan tab, ready to fill. Flights and places to stay are in the Travel tab.</Muted>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}
