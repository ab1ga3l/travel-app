// A shared trip, read-only: what friends see when you send them the link. Works without an account.
import { router, useLocalSearchParams } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { SharedTripBody } from "@/components/SharedTripBody";
import { Muted, Screen } from "@/components/ui";
import { useApp } from "@/lib/store";
import { cloudEnabled } from "@/lib/supabase";
import { unpackTrip } from "@/lib/shareTrip";
import { APP } from "@/shared/site";
import { flag, nameOf } from "@/shared/world";
import { FONT, useTheme } from "@/theme";


export default function SharedView() {
  const t = useTheme();
  const { d } = useLocalSearchParams<{ d?: string }>();
  const { profile } = useApp();
  const s = typeof d === "string" ? unpackTrip(d) : null;

  if (!s) {
    return (
      <Screen header>
        <View style={{ alignItems: "center", gap: 14, paddingTop: 30 }}>
          <View style={{ width: 150, height: 150, borderRadius: 75, borderWidth: 3, borderStyle: "dashed", borderColor: t.brandText, alignItems: "center", justifyContent: "center", transform: [{ rotate: "-8deg" }] }}>
            <Text style={{ fontSize: 40 }}>✈️</Text>
            <Text style={{ ...FONT.bodyBold, fontSize: 13, letterSpacing: 1.5, color: t.brandText }}>FLIGHT MISSED</Text>
          </View>
          <Text style={{ ...FONT.displayBold, fontSize: 24, color: t.ink, textAlign: "center" }}>We couldn&apos;t open this trip</Text>
          <Muted style={{ textAlign: "center", maxWidth: 320 }}>Part of the link was probably cut off when it was copied. Ask your friend to tap Share on the trip and send it again.</Muted>
          <Pressable onPress={() => router.replace("/")} style={{ backgroundColor: t.brand, borderRadius: 16, paddingVertical: 14, paddingHorizontal: 28, marginTop: 6 }}>
            <Text style={{ ...FONT.bodySemi, fontSize: 16, color: "#fff" }}>Plan your own trip</Text>
          </Pressable>
        </View>
      </Screen>
    );
  }

  const card = { backgroundColor: t.surface, borderRadius: 18, borderWidth: 1, borderColor: t.line, padding: 14, gap: 8 } as const;
  return (
    <Screen header padBottom={60}>
      {!s.t && <Muted>A friend shared their trip with you on {APP.name}.</Muted>}
      <SharedTripBody s={s} />
      <View style={{ ...card, gap: 10 }}>
        <Text style={{ ...FONT.bodySemi, fontSize: 15, color: t.ink }}>{flag(s.c)} Going to {nameOf(s.c)}?</Text>
        <Muted style={{ fontSize: 14 }}>{cloudEnabled ? `Join with code ${s.k} to get your own checklist for your passport.` : `Get ${APP.name} to check the visa for your passport and plan your own trips. Joining friends' trips with code ${s.k} opens soon.`}</Muted>
        <Pressable onPress={() => router.replace(cloudEnabled && profile ? `/join?code=${s.k}` : "/")} style={{ backgroundColor: t.brand, borderRadius: 14, paddingVertical: 12, alignItems: "center" }}>
          <Text style={{ ...FONT.bodySemi, color: "#fff" }}>{cloudEnabled && profile ? "Join this trip" : `Open ${APP.name}`}</Text>
        </Pressable>
      </View>
    </Screen>
  );
}
