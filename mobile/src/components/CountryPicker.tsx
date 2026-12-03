// A searchable country list in a bottom sheet. Popular African passports first.
import { type ReactNode, useMemo, useState } from "react";
import { FlatList, Modal, Pressable, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { searchCities } from "@/shared/cities";
import { WORLD, flag, nameOf } from "@/shared/world";
import { FONT, R, useTheme } from "@/theme";
import { Label, tap } from "./ui";

export const POPULAR = ["KE", "NG", "GH", "ZA", "UG", "TZ", "RW", "ET", "EG", "SN", "CM", "CI", "ZW", "MA", "ZM"];

/** `trigger` replaces the default field. With `cities`, searching also finds cities ("Paris" → France);
 *  onChange then gets the city too, and `city` shows it on the field. */
export function CountryPicker({ label, value, onChange, placeholder = "Choose a country", trigger, cities, city }: { label?: string; value?: string; onChange: (code: string, city?: string) => void; placeholder?: string; trigger?: (open: () => void) => ReactNode; cities?: boolean; city?: string }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const list = useMemo((): { code: string; city?: string }[] => {
    const s = q.trim().toLowerCase();
    if (s) {
      const countries = WORLD.filter((c) => c.name.toLowerCase().includes(s) || c.code.toLowerCase() === s).map((c) => ({ code: c.code }));
      return cities ? [...countries, ...searchCities(q)] : countries;
    }
    return [...POPULAR, ...WORLD.map((c) => c.code).filter((c) => !POPULAR.includes(c))].map((code) => ({ code }));
  }, [q, cities]);

  return (
    <View style={trigger ? undefined : { gap: 6, flexGrow: 1, flexShrink: 1, minWidth: 130 }}>
      {label && !trigger ? <Label>{label}</Label> : null}
      {trigger ? trigger(() => { tap(); setOpen(true); }) : <Pressable accessibilityRole="button" onPress={() => { tap(); setOpen(true); }}
        style={{ backgroundColor: t.surface2, borderRadius: R.sm, borderWidth: 1, borderColor: t.line, paddingHorizontal: 14, paddingVertical: 13, flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
        <Text style={{ ...FONT.bodyMedium, fontSize: 16, color: value ? t.ink : t.muted }}>{value ? `${flag(value)}  ${city ? `${city}, ${nameOf(value)}` : nameOf(value)}` : placeholder}</Text>
        <Text style={{ color: t.muted }}>▾</Text>
      </Pressable>}
      <Modal visible={open} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setOpen(false)}>
        <View style={{ flex: 1, backgroundColor: t.bg, paddingTop: 16 }}>
          <View style={{ paddingHorizontal: 18, gap: 12, paddingBottom: 8 }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
              <Text style={{ ...FONT.displayBold, fontSize: 20, color: t.ink }}>{label ?? "Country"}</Text>
              <Pressable onPress={() => setOpen(false)} hitSlop={12}><Text style={{ ...FONT.bodyBold, color: t.brandText, fontSize: 16 }}>Done</Text></Pressable>
            </View>
            <TextInput autoFocus value={q} onChangeText={setQ} placeholder={cities ? "Search countries or cities" : "Search countries"} placeholderTextColor={t.muted}
              style={{ backgroundColor: t.surface2, borderRadius: R.sm, borderWidth: 1, borderColor: t.line, color: t.ink, ...FONT.body, fontSize: 16, paddingHorizontal: 14, paddingVertical: 12 }} />
          </View>
          <FlatList data={list} keyExtractor={(c) => c.code + (c.city ?? "")} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}
            renderItem={({ item, index }) => {
              const on = item.code === value && (item.city ?? "") === (city ?? "");
              return (
                <Pressable onPress={() => { tap(); onChange(item.code, item.city); setOpen(false); setQ(""); }}
                  style={({ pressed }) => ({ paddingHorizontal: 18, paddingVertical: 14, flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: pressed || on ? t.surface : "transparent", borderTopWidth: !q && index === POPULAR.length ? 6 : 0, borderTopColor: t.surface })}>
                  <Text style={{ fontSize: 22 }}>{flag(item.code)}</Text>
                  <Text style={{ ...(on ? FONT.bodyBold : FONT.body), fontSize: 16, color: t.ink, flex: 1 }}>
                    {item.city ? <>{item.city}<Text style={{ color: t.muted }}>{`  ·  ${nameOf(item.code)}`}</Text></> : nameOf(item.code)}
                  </Text>
                  {on && <Text style={{ color: t.brandText, fontSize: 16 }}>✓</Text>}
                </Pressable>
              );
            }} />
        </View>
      </Modal>
    </View>
  );
}
