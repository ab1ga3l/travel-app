// Personal or Teams: one app, two ways to use it. Big cards at setup and in Profile, a small switch on Home.
import { Pressable, Text, View } from "react-native";
import type { Profile } from "@/lib/store";
import { FONT, useTheme } from "@/theme";
import { Icon } from "./Icon";
import { tap } from "./ui";

export type Mode = NonNullable<Profile["mode"]>;
export const modeOf = (p?: Profile | null): Mode => p?.mode ?? "personal";

const OPTIONS: [Mode, "compass" | "briefcase", string, string][] = [
  ["personal", "compass", "Personal", "My own trips, with friends, family or solo"],
  ["teams", "briefcase", "For my team", "Company retreats and offsites I organise or attend"],
];

export function ModePicker({ value, onChange }: { value: Mode; onChange: (m: Mode) => void }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: "row", gap: 10 }}>
      {OPTIONS.map(([m, icon, title, sub]) => {
        const on = value === m;
        return (
          <Pressable key={m} onPress={() => { tap(); onChange(m); }} accessibilityRole="radio" accessibilityState={{ checked: on }}
            style={{ flex: 1, borderRadius: 18, borderWidth: 1.5, borderColor: on ? t.brandText : t.line, backgroundColor: on ? t.brand : t.surface, padding: 14, gap: 8 }}>
            <View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: on ? "rgba(255,255,255,0.16)" : t.surface2, alignItems: "center", justifyContent: "center" }}>
              <Icon name={icon} color={on ? "#fff" : t.ink} size={20} />
            </View>
            <Text style={{ ...FONT.bodyBold, fontSize: 16, color: on ? "#fff" : t.ink }}>{title}</Text>
            <Text style={{ ...FONT.body, fontSize: 13, lineHeight: 18, color: on ? "rgba(255,255,255,0.8)" : t.muted }}>{sub}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** A small Personal | Teams switch. */
export function ModeSwitch({ value, onChange }: { value: Mode; onChange: (m: Mode) => void }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: "row", alignSelf: "flex-start", backgroundColor: t.surface, borderRadius: 999, borderWidth: 1, borderColor: t.line, padding: 3 }}>
      {OPTIONS.map(([m, , title]) => {
        const on = value === m;
        return (
          <Pressable key={m} onPress={() => { if (!on) { tap(); onChange(m); } }} accessibilityRole="tab" accessibilityState={{ selected: on }}
            style={{ paddingHorizontal: 14, paddingVertical: 7, borderRadius: 999, backgroundColor: on ? t.ink : "transparent" }}>
            <Text style={{ ...FONT.bodySemi, fontSize: 13.5, color: on ? t.bg : t.muted }}>{m === "teams" ? "Teams" : title}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
