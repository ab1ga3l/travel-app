// The trip as a PDF: a clean, printable itinerary with the budget, where to stay and every day,
// with links to maps, videos and reviews. On a phone it opens the share sheet (save to Files,
// send on WhatsApp); on the web it opens the print dialog, where "Save as PDF" is the destination.
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { Platform } from "react-native";
import { headcountOf, nightsOf } from "@/shared/budget";
import { mapsLink, reviewsLink, tiktokLink } from "@/shared/places";
import { tripDays } from "@/shared/tripBuild";
import type { TripDoc } from "@/shared/tripTypes";
import { nameOf } from "@/shared/world";
import { isSpot, spotArea, spotName } from "@/components/trip/PlanBits";
import { APP } from "@/shared/site";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const money = (cur: string, n?: number) => (n ? `${cur} ${Math.round(n).toLocaleString()}` : "");
const dateLong = (iso: string) => new Date(iso + "T12:00:00").toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" });

export function tripHtml(trip: TripDoc) {
  const days = tripDays(trip);
  const people = headcountOf(trip);
  const country = nameOf(trip.country);
  const where = trip.places?.length ? trip.places.join(" & ") : country;
  const links = (title: string, note?: string) => {
    const n = spotName(title), a = spotArea(note), w = [a, country].filter(Boolean).join(" ");
    return `<span class="links"><a href="${mapsLink(n, a, country)}">Map</a> · <a href="${tiktokLink(n, w)}">TikTok</a> · <a href="${reviewsLink(n, w)}">Reviews</a></span>`;
  };
  const b = trip.brief;
  const total = b?.budget.reduce((x, y) => x + y.amount, 0) ?? 0;
  const stays = trip.stays ?? [];
  const dayHtml = Array.from({ length: days }, (_, k) => k + 1).map((d) => {
    const list = trip.items.filter((i) => i.day === d).sort((x, y) => (x.time ?? "99").localeCompare(y.time ?? "99"));
    const date = trip.start ? dateLong(new Date(Date.parse(trip.start + "T12:00:00") + (d - 1) * 864e5).toISOString().slice(0, 10)) : "";
    return `<section class="day"><h3>Day ${d}${date ? ` <span>${esc(date)}</span>` : ""}</h3>${list.length ? list.map((i) => `
      <div class="item"><div class="time">${esc(i.time ?? "")}</div><div class="what">
        <div class="title">${esc(i.title)}${i.cost ? ` <span class="cost">about ${money(trip.currency, i.cost)}</span>` : ""}</div>
        ${i.note ? `<div class="note">${esc(i.note)}</div>` : ""}
        ${isSpot(i.title, i.kind) ? links(i.title, i.note) : ""}
        ${i.alt ? `<div class="alt"><b>Or:</b> ${esc(i.alt.title)}${i.alt.cost ? ` · about ${money(trip.currency, i.alt.cost)}` : ""}${i.alt.note ? `<br><span class="note">${esc(i.alt.note)}</span>` : ""}<br>${links(i.alt.title, i.alt.note)}</div>` : ""}
      </div></div>`).join("") : `<p class="note">Free day</p>`}</section>`;
  }).join("");

  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(trip.name)}</title>
<style>
  @page { margin: 16mm 14mm; }
  * { box-sizing: border-box; }
  body { font-family: -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; color: #141414; font-size: 12.5px; line-height: 1.45; margin: 0; }
  header { background: #8b1e3f; color: #fff; padding: 22px 24px; border-radius: 14px; }
  header .brand { font-size: 11px; letter-spacing: 2px; opacity: .8; }
  header h1 { margin: 6px 0 4px; font-size: 26px; }
  header p { margin: 0; opacity: .9; }
  h2 { font-size: 16px; margin: 22px 0 8px; color: #8b1e3f; }
  .summary { margin-top: 14px; }
  table { width: 100%; border-collapse: collapse; }
  td { padding: 5px 0; border-bottom: 1px solid #eee; vertical-align: top; }
  td.r { text-align: right; white-space: nowrap; padding-left: 12px; }
  tr.total td { font-weight: 700; border-bottom: 0; }
  .stay { padding: 8px 0; border-bottom: 1px solid #eee; }
  .day { page-break-inside: avoid; margin-top: 14px; }
  .day h3 { font-size: 14px; margin: 0 0 6px; padding-bottom: 4px; border-bottom: 2px solid #8b1e3f; }
  .day h3 span { font-weight: 400; color: #666; }
  .item { display: flex; gap: 12px; padding: 6px 0; border-bottom: 1px dashed #e5e5e5; }
  .time { width: 44px; font-family: ui-monospace, Menlo, monospace; color: #666; }
  .what { flex: 1; }
  .title { font-weight: 600; }
  .cost { font-weight: 400; color: #666; font-size: 11.5px; }
  .note { color: #555; font-size: 11.5px; }
  .links, .links a { font-size: 11px; color: #8b1e3f; }
  .alt { margin-top: 5px; padding: 6px 8px; border: 1px dashed #ccc; border-radius: 8px; font-size: 11.5px; }
  footer { margin-top: 24px; color: #888; font-size: 10.5px; }
</style></head><body>
<header><div class="brand">${esc(APP.name.toUpperCase())} · TRIP PLAN</div><h1>${esc(trip.name)}</h1>
<p>${esc(where)}${where !== country ? `, ${esc(country)}` : ""} · ${days} day${days > 1 ? "s" : ""}${trip.start ? ` · ${esc(dateLong(trip.start))}${trip.end ? ` to ${esc(dateLong(trip.end))}` : ""}` : ""} · ${people} ${people === 1 ? "person" : "people"}</p></header>
${b?.summary ? `<p class="summary">${esc(b.summary)}</p>` : ""}
${b && b.budget.length ? `<h2>Budget per person</h2><table>${b.budget.map((x) => `<tr><td>${esc(x.label)}</td><td class="r">${money(trip.currency, x.amount)}</td></tr>`).join("")}<tr class="total"><td>Total, without flights</td><td class="r">${money(trip.currency, total)}</td></tr></table>` : ""}
${stays.length ? `<h2>Where to stay · ${nightsOf(days)} night${nightsOf(days) > 1 ? "s" : ""}</h2>${stays.map((s) => {
    const n = s.checkIn && s.checkOut ? Math.max(1, Math.round((Date.parse(s.checkOut) - Date.parse(s.checkIn)) / 864e5)) : nightsOf(days);
    return `<div class="stay"><div class="title">${s.status === "booked" ? "✓ Booked: " : ""}${esc(s.name)}${s.pricePerNight ? ` <span class="cost">about ${money(trip.currency, s.pricePerNight)} a night · ${money(trip.currency, s.pricePerNight * n)} for ${n} night${n > 1 ? "s" : ""}</span>` : ""}</div>${s.area ? `<div class="note">${esc(s.area)}</div>` : ""}${links(s.name, s.area)}</div>`;
  }).join("")}` : ""}
<h2>The plan</h2>${dayHtml}
${b?.tips?.length ? `<h2>Good to know</h2><ul>${b.tips.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
${b?.packing?.length ? `<h2>Pack</h2><p>${b.packing.map(esc).join(" · ")}</p>` : ""}
<footer>Made with ${esc(APP.name)}. Prices are rough guides and change: check before you book. Join the trip with code ${esc(trip.code)}.</footer>
</body></html>`;
}

/** Save the trip as a PDF and hand it over: the share sheet on a phone, the print dialog on the web. */
export async function saveTripPdf(trip: TripDoc) {
  const html = tripHtml(trip);
  if (Platform.OS === "web") {
    // Print from a hidden frame (no pop-up to block); choose "Save as PDF" in the dialog.
    const f = document.createElement("iframe");
    f.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0";
    document.body.appendChild(f);
    const doc = f.contentWindow?.document;
    if (!doc) { f.remove(); return; }
    doc.open(); doc.write(html); doc.close();
    setTimeout(() => { f.contentWindow?.focus(); f.contentWindow?.print(); setTimeout(() => f.remove(), 60_000); }, 300);
    return;
  }
  const { uri } = await Print.printToFileAsync({ html });
  if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(uri, { mimeType: "application/pdf", UTI: "com.adobe.pdf", dialogTitle: trip.name });
  else await Print.printAsync({ uri });
}
