// A destination as a postcard: photo in a paper border, a postage stamp, and a handwritten-style caption.
import { Image } from "expo-image";
import { Platform, Pressable, Text, View } from "react-native";
import { flag } from "@/shared/world";
import { FONT } from "@/theme";
import { MONO } from "./BoardingPass";
import { tap } from "./ui";

const SCRIPT = Platform.select({ ios: "Snell Roundhand", android: "cursive", default: "'Segoe Script', 'Bradley Hand', cursive" });

export function Postcard({ code, name, photo, status, color, price, width, tilt, onPress }: { code: string; name: string; photo?: string; status: string; color: string; price: string; width: number; tilt: number; onPress: () => void }) {
  const inner = width - 14;
  return (
    <Pressable onPress={() => { tap(); onPress(); }} style={({ pressed }) => ({ width, transform: [{ rotate: `${tilt}deg` }, { scale: pressed ? 0.97 : 1 }] })} accessibilityLabel={`${name}, ${status}`}>
      <View style={{ backgroundColor: "#f3ede2", borderRadius: 6, padding: 7, paddingBottom: 10, gap: 8, shadowColor: "#000", shadowOpacity: 0.4, shadowRadius: 10, shadowOffset: { width: 0, height: 6 }, elevation: 6 }}>
        <View style={{ width: inner, height: inner * 1.05, borderRadius: 3, overflow: "hidden", backgroundColor: "#d9d0c0" }}>
          {photo ? <Image source={{ uri: photo }} style={{ width: "100%", height: "100%" }} contentFit="cover" transition={250} cachePolicy="disk" /> : <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}><Text style={{ fontSize: 44 }}>{flag(code)}</Text></View>}
          {/* Postage stamp */}
          <View style={{ position: "absolute", top: 7, right: 7, width: 38, height: 44, backgroundColor: "#f3ede2", borderWidth: 1.5, borderStyle: "dashed", borderColor: "#b9ad99", alignItems: "center", justifyContent: "center", transform: [{ rotate: "4deg" }] }}>
            <Text style={{ fontSize: 20 }}>{flag(code)}</Text>
            <Text style={{ fontFamily: MONO, fontSize: 7.5, color: "#6b5f4c", fontWeight: "700" }}>{code}</Text>
          </View>
        </View>
        <View style={{ paddingHorizontal: 3, gap: 3 }}>
          <Text style={{ fontFamily: SCRIPT, fontSize: 12, color: "#6b5f4c" }}>Greetings from</Text>
          <Text numberOfLines={1} adjustsFontSizeToFit style={{ ...FONT.displayBold, fontSize: 19, color: "#1a1416", letterSpacing: -0.3 }}>{name}</Text>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
            <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: color }} />
            <Text numberOfLines={1} style={{ ...FONT.bodySemi, fontSize: 12, color: "#3b3236", flexShrink: 1 }}>{status}</Text>
          </View>
          <Text numberOfLines={1} style={{ fontFamily: MONO, fontSize: 10.5, color: "#6b5f4c" }}>{price}</Text>
        </View>
      </View>
    </Pressable>
  );
}
