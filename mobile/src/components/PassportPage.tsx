// Your profile as a passport photo page: picture, details, the machine-readable lines, and your stamps.
import { Platform, Pressable, Text, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import type { Profile } from "@/lib/store";
import { flag, nameOf } from "@/shared/world";
import { FONT, useTheme } from "@/theme";
import { Avatar } from "./Avatar";

const MONO = Platform.select({ ios: "Menlo", android: "monospace", default: "ui-monospace, SFMono-Regular, Menlo, monospace" });

/** A stable passport number from the person's name and passport, like TK4820193. */
export function passportNo(p: Profile) {
  let h = 7;
  for (const c of p.name + p.passport) h = (h * 31 + c.charCodeAt(0)) % 9999991;
  return `TK${String(h).padStart(7, "0")}`;
}

function mrz(p: Profile, been: number, trips: number) {
  const clean = (s: string) => s.toUpperCase().normalize("NFD").replace(/[^A-Z ]/g, "").trim();
  const parts = clean(p.name || "Traveller").split(/\s+/);
  const surname = parts.length > 1 ? parts[parts.length - 1] : parts[0];
  const given = parts.length > 1 ? parts.slice(0, -1).join("<") : "";
  const pad = (s: string) => (s + "<".repeat(32)).slice(0, 32);
  return [pad(`P<${p.passport}<${surname}<<${given}`), pad(`${passportNo(p)}<${p.passport}<${String(been).padStart(3, "0")}C<${String(trips).padStart(2, "0")}T`)];
}

/** Fine wavy security lines, like the background of a real passport page. */
export function Guilloche({ color }: { color: string }) {
  const lines = Array.from({ length: 14 }, (_, i) => {
    const y = 14 + i * 16, a = 6 + (i % 3) * 2;
    let d = `M0 ${y}`;
    for (let x = 0; x <= 400; x += 20) d += ` Q${x + 10} ${y + ((x / 20) % 2 === 0 ? -a : a)} ${x + 20} ${y}`;
    return d;
  });
  return (
    <Svg width="100%" height="100%" viewBox="0 0 400 240" preserveAspectRatio="none" style={{ position: "absolute" }}>
      {lines.map((d, i) => <Path key={i} d={d} stroke={color} strokeOpacity={0.07} strokeWidth={1} fill="none" />)}
    </Svg>
  );
}

export function PassportPage({ profile, been, trips, onPhoto }: { profile: Profile; been: number; trips: number; onPhoto: () => void }) {
  const t = useTheme();
  const [l1, l2] = mrz(profile, been, trips);
  const label = { fontFamily: MONO, fontSize: 9, letterSpacing: 0.8, color: "rgba(255,255,255,0.5)" } as const;
  const value = { ...FONT.bodySemi, fontSize: 15, color: "#fff" } as const;
  const Field = ({ k, v }: { k: string; v: string }) => (
    <View style={{ gap: 1 }}><Text style={label}>{k}</Text><Text style={value} numberOfLines={1}>{v}</Text></View>
  );
  return (
    <View style={{ borderRadius: 22, overflow: "hidden", backgroundColor: "#1c0911", borderWidth: 1, borderColor: "rgba(224,87,125,0.25)" }}>
      <Guilloche color={t.brandText} />
      <View style={{ padding: 16, gap: 14 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <Text style={{ ...FONT.bodySemi, fontSize: 13, color: "rgba(255,255,255,0.75)" }}>Travel passport</Text>
          <Text style={{ fontFamily: MONO, fontSize: 11, color: t.brandText }}>{passportNo(profile)}</Text>
        </View>
        <View style={{ flexDirection: "row", gap: 16 }}>
          <Pressable onPress={onPhoto} accessibilityLabel="Change profile picture" style={{ alignItems: "center", gap: 6 }}>
            <Avatar profile={profile} size={96} ring={false} />
            <Text style={{ ...FONT.bodySemi, fontSize: 12, color: t.brandText }}>Edit photo</Text>
          </Pressable>
          <View style={{ flex: 1, gap: 9 }}>
            <Field k="NAME" v={profile.name || "Traveller"} />
            <Field k="NATIONALITY" v={`${flag(profile.passport)} ${nameOf(profile.passport)}`} />
            <Field k="LIVES IN" v={`${flag(profile.home ?? profile.passport)} ${nameOf(profile.home ?? profile.passport)}`} />
            <View style={{ flexDirection: "row", gap: 18 }}>
              <Field k="COUNTRIES" v={String(been)} />
              <Field k="TRIPS" v={String(trips)} />
            </View>
          </View>
        </View>
        <View style={{ borderTopWidth: 1, borderTopColor: "rgba(255,255,255,0.1)", paddingTop: 10, gap: 2 }}>
          {[l1, l2].map((l) => <Text key={l} numberOfLines={1} adjustsFontSizeToFit style={{ fontFamily: MONO, fontSize: 13, letterSpacing: 1.2, color: "rgba(255,255,255,0.78)" }}>{l}</Text>)}
        </View>
      </View>
    </View>
  );
}

/** Round ink stamps for countries you've been to. */
export function Stamps({ codes, onPress, max = 8 }: { codes: string[]; onPress: () => void; max?: number }) {
  const t = useTheme();
  const inks = [t.brandText, "#e8e2d6", t.go, t.ready];
  return (
    <Pressable onPress={onPress} style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
      {codes.length === 0 && <Text style={{ ...FONT.body, fontSize: 14, color: t.muted }}>Your first stamp appears when you add a country to your map.</Text>}
      {codes.slice(0, max).map((c, i) => {
        const ink = inks[i % inks.length];
        return (
          <View key={c} style={{ width: 70, height: 70, borderRadius: 35, borderWidth: 2, borderColor: ink, borderStyle: i % 2 ? "dashed" : "solid", alignItems: "center", justifyContent: "center", transform: [{ rotate: `${((i * 37) % 21) - 10}deg` }], opacity: 0.92 }}>
            <Text style={{ fontSize: 20 }}>{flag(c)}</Text>
            <Text style={{ fontFamily: MONO, fontSize: 11, fontWeight: "700", color: ink }}>{c}</Text>
          </View>
        );
      })}
    </Pressable>
  );
}
