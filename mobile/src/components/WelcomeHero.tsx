// The first thing people see: the moving sunset over Kilimanjaro with a plane on its route,
// "Let's go." (what Tokende means), and a departures board flipping through destinations.
import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import { MONO } from "./BoardingPass";
import { Tiles } from "./DeparturesBoard";
import { FadeIn } from "./FadeIn";
import { HomeHero } from "./HomeHero";
import { APP } from "@/shared/site";
import { FONT, useTheme } from "@/theme";

const STOPS: [string, string][] = [
  ["ZANZIBAR", "VISA-FREE"], ["CAPE TOWN", "VISA-FREE"], ["ACCRA", "VISA-FREE"], ["MARRAKECH", "EVISA"],
  ["KIGALI", "VISA-FREE"], ["DUBAI", "EVISA"], ["LISBON", "CHECK VISA"], ["BALI", "ON ARRIVAL"], ["DIANI", "HOME"],
];

export function WelcomeHero() {
  const t = useTheme();
  const [i, setI] = useState(0);
  useEffect(() => { const id = setInterval(() => setI((x) => (x + 1) % STOPS.length), 2800); return () => clearInterval(id); }, []);
  const [city] = STOPS[i];
  return (
    <View style={{ gap: 16 }}>
      <FadeIn>
        <HomeHero>
          <View style={{ gap: 4 }}>
            <Text style={{ ...FONT.bodySemi, fontSize: 14, color: "rgba(255,255,255,0.85)", textShadowColor: "rgba(0,0,0,0.6)", textShadowRadius: 8 }}>{APP.name} · {APP.meaning}</Text>
            <Text style={{ ...FONT.displayBold, fontSize: 40, lineHeight: 44, color: "#fff", letterSpacing: -1, textShadowColor: "rgba(0,0,0,0.5)", textShadowRadius: 12 }}>Let&apos;s go.</Text>
          </View>
        </HomeHero>
      </FadeIn>
      <FadeIn delay={250}>
        <View style={{ backgroundColor: "#0b0b0d", borderRadius: 18, borderWidth: 1, borderColor: "#26262b", overflow: "hidden" }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 14, paddingVertical: 8, backgroundColor: t.brand }}>
            <Text style={{ ...FONT.bodyBold, fontSize: 13, color: "#fff" }}>✈  Next stop</Text>
            <Text style={{ fontFamily: MONO, fontSize: 11, fontWeight: "700", color: "rgba(255,255,255,0.85)" }}>NOW BOARDING</Text>
          </View>
          <View style={{ alignItems: "center", paddingVertical: 14 }}>
            <Tiles key={city} text={city} delay={0} width={9} scale={1.75} />
          </View>
        </View>
      </FadeIn>
      <FadeIn delay={450}>
        <Text style={{ ...FONT.body, fontSize: 16, lineHeight: 23, color: t.muted, textAlign: "center" }}>
          Know where your passport can go, plan trips with your people, and collect every place you&apos;ve been.
        </Text>
      </FadeIn>
    </View>
  );
}
