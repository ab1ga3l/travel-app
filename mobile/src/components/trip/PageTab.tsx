// The trip's passport page: an entry stamp, the crew's snaps and signatures. Share it as an image.
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import * as Sharing from "expo-sharing";
import { useRef, useState } from "react";
import { type HostInstance, Platform, Pressable, Share, Text, TextInput, View } from "react-native";
import { captureRef } from "react-native-view-shot";
import { MONO } from "@/components/BoardingPass";
import { Guilloche } from "@/components/PassportPage";
import { Button, Muted, tap } from "@/components/ui";
import { APP } from "@/shared/site";
import { tripPhase } from "@/shared/tripTypes";
import { flag, nameOf } from "@/shared/world";
import { FONT, useTheme } from "@/theme";
import type { TabProps } from "./shared";

const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const stampDate = (iso?: string) => { if (!iso) return ""; const d = new Date(iso + "T00:00:00"); return `${String(d.getDate()).padStart(2, "0")} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`; };

function EntryStamp({ country, start, end, inked }: { country: string; start?: string; end?: string; inked: boolean }) {
  const t = useTheme();
  const ink = inked ? t.brandText : t.muted;
  return (
    <View style={{ alignItems: "center", justifyContent: "center", paddingVertical: 8 }}>
      <View style={{ width: 168, height: 168, borderRadius: 84, borderWidth: 3, borderColor: ink, borderStyle: inked ? "solid" : "dashed", alignItems: "center", justifyContent: "center", transform: [{ rotate: "-9deg" }], opacity: inked ? 0.95 : 0.6 }}>
        <View style={{ position: "absolute", width: 148, height: 148, borderRadius: 74, borderWidth: 1.2, borderColor: ink }} />
        <Text style={{ fontFamily: MONO, fontSize: 11, fontWeight: "700", letterSpacing: 2, color: ink }}>{inked ? "ARRIVED" : "NOT YET STAMPED"}</Text>
        <Text style={{ fontSize: 30, marginVertical: 2 }}>{flag(country)}</Text>
        <Text numberOfLines={1} adjustsFontSizeToFit style={{ ...FONT.displayBold, fontSize: 17, color: ink, maxWidth: 120, textAlign: "center" }}>{nameOf(country).toUpperCase()}</Text>
        <Text style={{ fontFamily: MONO, fontSize: 10.5, color: ink, marginTop: 3 }}>{start ? stampDate(start) : "DATES TBC"}</Text>
        {end && end !== start ? <Text style={{ fontFamily: MONO, fontSize: 10.5, color: ink }}>→ {stampDate(end)}</Text> : null}
      </View>
    </View>
  );
}

export function PageTab({ trip, me, update }: TabProps) {
  const t = useTheme();
  const page = useRef<HostInstance>(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const phase = tripPhase(trip);
  const inked = phase === "now" || phase === "past";
  const snaps = trip.snaps ?? [];
  const sigs = trip.signatures ?? [];
  const mine = sigs.find((s) => s.memberId === me.id);

  const addSnap = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: "images", quality: 0.6 });
    if (res.canceled || !res.assets[0]) return;
    const uri = res.assets[0].uri;
    await update((x) => ({ ...x, snaps: [...(x.snaps ?? []), { uri, by: me.id, at: new Date().toISOString() }] }));
  };
  const sign = async () => {
    const line = text.trim();
    if (!line) return;
    tap();
    await update((x) => ({ ...x, signatures: [...(x.signatures ?? []).filter((s) => s.memberId !== me.id), { memberId: me.id, name: me.name, text: line, at: new Date().toISOString() }] }));
    setText("");
  };
  const share = async () => {
    setBusy(true);
    const summary = `${trip.name} · ${nameOf(trip.country)} ${flag(trip.country)}${trip.start ? ` · ${stampDate(trip.start)}` : ""}\n${sigs.map((s) => `“${s.text}” — ${s.name}`).join("\n")}\nMade with ${APP.name}`;
    try {
      if (Platform.OS !== "web" && (await Sharing.isAvailableAsync())) {
        const uri = await captureRef(page as never, { format: "png", quality: 1 });
        await Sharing.shareAsync(uri, { mimeType: "image/png", dialogTitle: trip.name });
      } else {
        await Share.share({ message: summary });
      }
    } catch {
      await Share.share({ message: summary }).catch(() => {});
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={{ gap: 14 }}>
      <View ref={page} collapsable={false} style={{ borderRadius: 22, overflow: "hidden", backgroundColor: "#1c0911", borderWidth: 1, borderColor: "rgba(224,87,125,0.25)" }}>
        <Guilloche color={t.brandText} />
        <View style={{ padding: 18, gap: 14 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
            <Text numberOfLines={1} style={{ ...FONT.bodyBold, fontSize: 16, color: "#fff", flex: 1 }}>{trip.name}</Text>
            <Text style={{ fontFamily: MONO, fontSize: 11, color: "rgba(255,255,255,0.6)" }}>{APP.name.toUpperCase()} · {trip.code}</Text>
          </View>

          <EntryStamp country={trip.country} start={trip.start} end={trip.end} inked={inked} />

          {snaps.length > 0 && (
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
              {snaps.slice(0, 9).map((s, i) => (
                <View key={s.uri + s.at} style={{ width: "31.8%", aspectRatio: 1, borderRadius: 10, overflow: "hidden", backgroundColor: "#000", transform: [{ rotate: `${((i * 23) % 7) - 3}deg` }] }}>
                  <Image source={{ uri: s.uri }} style={{ width: "100%", height: "100%" }} contentFit="cover" />
                </View>
              ))}
            </View>
          )}

          <View style={{ gap: 10 }}>
            {sigs.length === 0
              ? <Text style={{ ...FONT.body, fontSize: 14, color: "rgba(255,255,255,0.55)", textAlign: "center" }}>No signatures yet. Everyone on the trip can sign this page.</Text>
              : sigs.map((s) => (
                <View key={s.memberId} style={{ gap: 2 }}>
                  <Text style={{ fontSize: 17, lineHeight: 23, fontStyle: "italic", color: "#f3e7ea", fontFamily: Platform.select({ ios: "Snell Roundhand", default: undefined }) }}>“{s.text}”</Text>
                  <Text style={{ fontFamily: MONO, fontSize: 11, color: t.brandText }}>— {s.name.toUpperCase()}</Text>
                </View>
              ))}
          </View>
        </View>
      </View>

      <View style={{ flexDirection: "row", gap: 10 }}>
        <Button label="📸 Add a snap" kind="soft" onPress={addSnap} style={{ flex: 1 }} />
        <Button label="Share page" onPress={share} busy={busy} style={{ flex: 1 }} />
      </View>

      <View style={{ backgroundColor: t.surface, borderRadius: 18, borderWidth: 1, borderColor: t.line, padding: 14, gap: 10 }}>
        <Text style={{ ...FONT.bodySemi, fontSize: 15, color: t.ink }}>{mine ? "Change your signature" : "Sign this page"}</Text>
        <TextInput value={text} onChangeText={setText} maxLength={120} placeholder={mine ? mine.text : "Best birthday ever. Same time next year?"} placeholderTextColor={t.muted}
          style={{ backgroundColor: t.surface2, borderRadius: 12, borderWidth: 1, borderColor: t.line, color: t.ink, ...FONT.body, fontSize: 16, paddingHorizontal: 14, paddingVertical: 12, outlineWidth: 0 }} />
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <Muted style={{ fontSize: 13 }}>Signing as {me.name}</Muted>
          <Pressable onPress={sign} disabled={!text.trim()} style={{ backgroundColor: text.trim() ? t.brand : t.surface2, borderRadius: 999, paddingHorizontal: 18, paddingVertical: 9 }}>
            <Text style={{ ...FONT.bodySemi, fontSize: 14, color: text.trim() ? "#fff" : t.muted }}>Sign</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}
