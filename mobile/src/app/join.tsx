// Join a friend's trip with its 6-letter code, typed into a boarding-gate sign.
import { router, useLocalSearchParams } from "expo-router";
import { useRef, useState } from "react";
import { Pressable, Text, TextInput, type TextInputInstance, View } from "react-native";
import { MONO } from "@/components/BoardingPass";
import { Button, Muted, Screen } from "@/components/ui";
import { useApp } from "@/lib/store";
import { cloudEnabled } from "@/lib/supabase";
import { FONT, useTheme } from "@/theme";

export default function Join() {
  const t = useTheme();
  const { profile, session, joinTrip } = useApp();
  const q = useLocalSearchParams<{ code?: string }>();
  const [code, setCode] = useState(typeof q.code === "string" ? q.code.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6) : "");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const input = useRef<TextInputInstance>(null);
  const ready = cloudEnabled && !!session;
  const go = async () => {
    setBusy(true); setMsg("");
    const trip = await joinTrip(code, { name: profile?.name ?? "Traveller", passport: profile?.passport ?? "KE" });
    setBusy(false);
    if (trip) router.replace(`/trip/${trip.id}`); else setMsg("No trip has that code. Check it with whoever sent it.");
  };
  return (
    <Screen header>
      <View style={{ gap: 6 }}>
        <Text style={{ ...FONT.displayBold, fontSize: 30, color: t.ink }}>Join your crew</Text>
        <Muted>Type the 6-letter code your friend sent you. It&apos;s the gate on their trip&apos;s boarding pass.</Muted>
      </View>

      {/* Gate sign */}
      <Pressable onPress={() => input.current?.focus()} style={{ backgroundColor: "#0b0b0d", borderRadius: 20, borderWidth: 1, borderColor: "#26262b", overflow: "hidden" }}>
        <View style={{ backgroundColor: t.brand, paddingHorizontal: 16, paddingVertical: 10, flexDirection: "row", justifyContent: "space-between" }}>
          <Text style={{ ...FONT.bodyBold, color: "#fff" }}>✈  Gate</Text>
          <Text style={{ fontFamily: MONO, fontSize: 12, color: "rgba(255,255,255,0.8)" }}>{code.length === 6 ? "NOW BOARDING" : "ENTER CODE"}</Text>
        </View>
        <View style={{ flexDirection: "row", justifyContent: "center", gap: 8, paddingVertical: 24 }}>
          {Array.from({ length: 6 }, (_, i) => (
            <View key={i} style={{ width: 42, height: 56, borderRadius: 6, backgroundColor: "#1b1b1f", alignItems: "center", justifyContent: "center", borderWidth: 1.5, borderColor: i === code.length ? t.brandText : "transparent" }}>
              <Text style={{ fontFamily: MONO, fontSize: 28, fontWeight: "700", color: "#f2efe8" }}>{code[i] ?? ""}</Text>
              <View style={{ position: "absolute", left: 0, right: 0, top: 27, height: 1.5, backgroundColor: "rgba(0,0,0,0.7)" }} />
            </View>
          ))}
        </View>
        <TextInput ref={input} value={code} onChangeText={(v) => { setCode(v.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6)); setMsg(""); }} autoCapitalize="characters" autoCorrect={false} autoFocus maxLength={6}
          accessibilityLabel="Trip code" style={{ position: "absolute", opacity: 0, width: 1, height: 1 }} />
      </Pressable>

      {ready ? (
        <Button label="Join trip" busy={busy} disabled={code.length < 6} onPress={go} />
      ) : (
        <View style={{ backgroundColor: t.surface, borderRadius: 18, borderWidth: 1, borderColor: t.line, padding: 16, gap: 6 }}>
          <Text style={{ ...FONT.bodySemi, fontSize: 15, color: t.ink }}>{cloudEnabled ? "Create an account first" : "Joining opens when accounts go live"}</Text>
          <Muted style={{ fontSize: 14 }}>{cloudEnabled ? "Your friends need to see who you are. Go to Profile → Create account, then come back." : "Until then, trips are saved on each phone. Ask your friend to share the plan, and you'll be able to join with this code soon."}</Muted>
        </View>
      )}
      {msg ? <Text style={{ ...FONT.body, color: t.stop }}>{msg}</Text> : null}
    </Screen>
  );
}
