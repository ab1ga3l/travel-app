// Save a text file (CSV, letter) and hand it to the person: a download in the browser, the share sheet on a phone.
import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import { Platform, Share } from "react-native";

export async function exportFile(name: string, text: string, mime = "text/csv") {
  if (Platform.OS === "web") {
    const url = URL.createObjectURL(new Blob([text], { type: `${mime};charset=utf-8` }));
    const a = document.createElement("a");
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    return;
  }
  try {
    const f = new File(Paths.cache, name);
    if (f.exists) f.delete();
    f.create();
    f.write(text);
    if (await Sharing.isAvailableAsync()) { await Sharing.shareAsync(f.uri, { mimeType: mime, dialogTitle: name }); return; }
  } catch { /* fall back to sharing the text */ }
  await Share.share({ message: text, title: name });
}
