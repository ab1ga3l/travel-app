// "Say it like a local": a few words in the language of where you're going, with how to say them.
// Shown on country guides and on a trip's Ready tab. The words live in src/lib/phrases.ts.
import { Text, View } from "react-native";
import { Card, H2, Muted } from "@/components/ui";
import { PHRASE_KEYS, PHRASE_MEANING, phrasesFor } from "@/shared/phrases";
import { FONT, useTheme } from "@/theme";

export function Phrasebook({ code, title = "Say it like a local" }: { code: string; title?: string }) {
  const t = useTheme();
  const book = phrasesFor(code);
  if (!book) return null;
  const rows = PHRASE_KEYS.filter((k) => book.phrases[k]);
  return (
    <View style={{ gap: 12 }}>
      <H2>🗣️ {title}</H2>
      <Card style={{ gap: 12 }}>
        <View style={{ gap: 2 }}>
          <Text style={{ ...FONT.bodyBold, fontSize: 15, color: t.ink }}>{book.lang}</Text>
          {book.note ? <Muted style={{ fontSize: 13 }}>{book.note}</Muted> : null}
        </View>
        {rows.map((k) => {
          const [written, say] = book.phrases[k]!;
          return (
            <View key={k} style={{ flexDirection: "row", gap: 12, alignItems: "flex-start" }}>
              <Muted style={{ width: 96, fontSize: 13, paddingTop: 2 }}>{PHRASE_MEANING[k]}</Muted>
              <View style={{ flex: 1, gap: 1 }}>
                <Text style={{ ...FONT.bodySemi, fontSize: 16, color: t.ink }}>{written}</Text>
                {say ? <Muted style={{ fontSize: 13, fontStyle: "italic" }}>say: {say}</Muted> : null}
              </View>
            </View>
          );
        })}
        <Muted style={{ fontSize: 12 }}>A rough guide to how it sounds. A smile and a try go a long way.</Muted>
      </Card>
    </View>
  );
}
