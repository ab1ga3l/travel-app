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
        <Text style={{ ...FONT.displayBold, fontSize: 26, color: t.ink }}>This link doesn&apos;t open a trip</Text>
        <Muted>It may have been cut off when it was copied. Ask your friend to share it again.</Muted>
        <Pressable onPress={() => router.replace("/")}><Text style={{ ...FONT.bodySemi, color: t.brandText }}>Open {APP.name}</Text></Pressable>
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
