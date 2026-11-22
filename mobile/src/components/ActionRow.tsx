import { Pressable, Text, View } from "react-native";
import { FONT, useTheme, withAlpha } from "@/theme";
import { Icon, type IconName } from "./Icon";
import { tap } from "./ui";

/** A big tappable row: icon, title, one line of help, chevron. */
export function ActionRow({ icon, title, sub, onPress, primary }: { icon: IconName; title: string; sub: string; onPress: () => void; primary?: boolean }) {
  const t = useTheme();
  return (
    <Pressable accessibilityRole="button" onPress={() => { tap(); onPress(); }}
      style={({ pressed }) => ({ flexDirection: "row", alignItems: "center", gap: 14, padding: 16, borderRadius: 20, backgroundColor: primary ? t.brand : t.surface, borderWidth: primary ? 0 : 1, borderColor: t.line, opacity: pressed ? 0.85 : 1 })}>
      <View style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: primary ? withAlpha("#ffffff", 0.16) : t.surface2, alignItems: "center", justifyContent: "center" }}>
        <Icon name={icon} color={primary ? t.onBrand : t.ink} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ ...FONT.bodySemi, fontSize: 17, color: primary ? t.onBrand : t.ink }}>{title}</Text>
        <Text style={{ ...FONT.body, fontSize: 14, color: primary ? withAlpha("#ffffff", 0.8) : t.muted }}>{sub}</Text>
      </View>
      <Icon name="chevron" color={primary ? t.onBrand : t.muted} size={20} />
    </Pressable>
  );
}
