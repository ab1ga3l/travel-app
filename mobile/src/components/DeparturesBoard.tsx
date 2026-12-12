// An airport departures board with split-flap letters that flip into place. Each row opens a country.
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { FONT, useTheme } from "@/theme";
import { MONO } from "./BoardingPass";
import { tap } from "./ui";

const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

/** Text that flips through random letters before settling, like a split-flap display. */
function useFlap(text: string, delay: number) {
  const [shown, setShown] = useState(() => text.replace(/\S/g, " "));
  useEffect(() => {
    const start = Date.now();
    const settle = text.split("").map((_, i) => delay + i * 35 + Math.random() * 260);
    const id = setInterval(() => {
      const el = Date.now() - start;
      let done = true;
      setShown(text.split("").map((ch, i) => {
        if (ch === " " || el >= settle[i]) return ch;
        done = false;
        return el < delay ? " " : CHARS[Math.floor(Math.random() * CHARS.length)];
      }).join(""));
      if (done) clearInterval(id);
    }, 55);
    return () => clearInterval(id);
  }, [text, delay]);
  return shown;
}

export function Tiles({ text, delay, width, scale = 1 }: { text: string; delay: number; width: number; scale?: number }) {
  const shown = useFlap(text.padEnd(width).slice(0, width), delay);
  return (
    <View style={{ flexDirection: "row", gap: 2 * scale }}>
      {shown.split("").map((ch, i) => (
        <View key={i} style={{ width: 15 * scale, height: 22 * scale, borderRadius: 3 * scale, backgroundColor: "#1b1b1f", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
          <Text style={{ fontFamily: MONO, fontSize: 13 * scale, fontWeight: "700", color: "#f2efe8" }}>{ch}</Text>
          <View style={{ position: "absolute", left: 0, right: 0, top: 10.5 * scale, height: 1, backgroundColor: "rgba(0,0,0,0.65)" }} />
        </View>
      ))}
    </View>
  );
}

function FlapText({ text, delay, color }: { text: string; delay: number; color: string }) {
  const shown = useFlap(text, delay);
  return <Text numberOfLines={1} style={{ fontFamily: MONO, fontSize: 12, fontWeight: "700", color, letterSpacing: 0.5 }}>{shown}</Text>;
}

export interface BoardRow { code: string; name: string; status: string; color: string; note: string }

export function DeparturesBoard({ rows, title = "Departures for you" }: { rows: BoardRow[]; title?: string }) {
  const t = useTheme();
  const [now, setNow] = useState(() => new Date());
  useEffect(() => { const i = setInterval(() => setNow(new Date()), 30000); return () => clearInterval(i); }, []);
  return (
    <View style={{ backgroundColor: "#0b0b0d", borderRadius: 20, borderWidth: 1, borderColor: "#26262b", overflow: "hidden" }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 14, paddingVertical: 10, backgroundColor: t.brand }}>
        <Text style={{ ...FONT.bodyBold, fontSize: 14, color: "#fff" }}>✈  {title}</Text>
        <Text style={{ fontFamily: MONO, fontSize: 13, fontWeight: "700", color: "#fff" }}>{now.toTimeString().slice(0, 5)}</Text>
      </View>
      <View style={{ flexDirection: "row", paddingHorizontal: 14, paddingTop: 10, paddingBottom: 4 }}>
        <Text style={{ fontFamily: MONO, fontSize: 9.5, letterSpacing: 1, color: "#8a8a90", flex: 1 }}>DESTINATION</Text>
        <Text style={{ fontFamily: MONO, fontSize: 9.5, letterSpacing: 1, color: "#8a8a90" }}>REMARKS</Text>
      </View>
      {rows.map((r, i) => (
        <Pressable key={r.code} onPress={() => { tap(); router.push(`/country/${r.code}`); }} style={({ pressed }) => ({ flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 14, paddingVertical: 7, backgroundColor: pressed ? "#16161a" : "transparent", borderTopWidth: i ? 1 : 0, borderTopColor: "#18181c" })}>
          <View style={{ flex: 1, overflow: "hidden" }}><Tiles text={r.name.toUpperCase()} delay={i * 140} width={11} /></View>
          <View style={{ alignItems: "flex-end", gap: 2, maxWidth: 110 }}>
            <FlapText text={r.status} delay={300 + i * 140} color={r.color} />
            <Text numberOfLines={1} style={{ fontFamily: MONO, fontSize: 10.5, color: "#8a8a90" }}>{r.note}</Text>
          </View>
        </Pressable>
      ))}
    </View>
  );
}
