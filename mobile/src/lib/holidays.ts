// Holiday nudges across religions and regions: Eid, Diwali, Holi, Lunar New Year, Mid-Autumn, Vesak,
// Hanukkah, Rosh Hashanah, Passover, Orthodox Easter and Christmas, Ethiopian New Year, Nowruz and Songkran.
// Each one goes out about two weeks ahead, in the traveller's nudge language, to people in the countries
// where it's widely kept. Anyone can pick the holidays they celebrate in Profile → Travel nudges.
// Christmas, Easter, New Year and the rest of the yearly moments are in nudgeCopy.ts and go to everyone.
//
// Dates that follow the moon are listed year by year: Eid from the Umm al-Qura calendar (local moon
// sighting can move it by a day), Lunar New Year, Mid-Autumn and the Jewish holidays from calendar data,
// and Diwali, Holi and Vesak from published tables. Add the next years before 2032.
import type { NudgeLang } from "./nudgeCopy";

export type HolidayId =
  | "eidFitr" | "eidAdha" | "diwali" | "holi" | "lunarNewYear" | "midAutumn" | "vesak"
  | "hanukkah" | "roshHashanah" | "passover" | "orthodoxEaster" | "orthodoxChristmas" | "ethiopianNewYear" | "nowruz" | "songkran";

type Ymd = string; // "2027-03-09"
const list = (...d: Ymd[]) => (y: number) => d.find((x) => x.startsWith(`${y}-`));

/** Orthodox Easter (Julian date moved to the Gregorian calendar; right for 1900 to 2099). */
function orthodoxEaster(y: number) {
  const a = y % 4, b = y % 7, c = y % 19, d = (19 * c + 15) % 30, e = (2 * a + 4 * b - d + 34) % 7;
  const month = Math.floor((d + e + 114) / 31), day = ((d + e + 114) % 31) + 1;
  const g = new Date(y, month - 1, day + 13);
  return `${g.getFullYear()}-${String(g.getMonth() + 1).padStart(2, "0")}-${String(g.getDate()).padStart(2, "0")}`;
}

const ARAB = ["AE", "SA", "QA", "KW", "BH", "OM", "JO", "LB", "SY", "IQ", "YE", "PS", "EG", "LY", "SD", "MA", "TN", "DZ", "MR"];
const EID = [...ARAB, "TR", "IR", "AF", "PK", "BD", "ID", "MY", "BN", "MV", "SN", "ML", "NE", "GN", "GM", "SL", "BF", "TD", "NG", "CM",
  "CI", "GH", "KE", "TZ", "UG", "ET", "ER", "DJ", "SO", "KM", "IN", "SG", "LK", "MU", "AZ", "KZ", "UZ", "TJ", "KG", "TM", "XK", "BA", "AL"];
const LUNAR = ["CN", "TW", "HK", "MO", "SG", "MY", "ID", "VN", "KR", "BN", "PH"];
const ORTHODOX = ["ET", "ER", "EG", "GR", "CY", "RU", "UA", "BY", "RS", "ME", "MK", "BG", "RO", "GE", "MD"];

export interface Holiday {
  id: HolidayId;
  emoji: string;
  /** The holiday's date in a year, if known. */
  date: (year: number) => Ymd | undefined;
  /** Where it's widely kept, so people there get it without picking it. */
  countries: string[];
  /** How many days before to send the nudge. */
  lead?: number;
}

export const HOLIDAYS: Holiday[] = [
  { id: "eidFitr", emoji: "🌙", countries: EID,
    date: list("2027-03-09", "2028-02-26", "2029-02-14", "2030-02-04", "2031-01-24", "2032-01-14") },
  { id: "eidAdha", emoji: "🌙", countries: EID,
    date: list("2027-05-16", "2028-05-05", "2029-04-24", "2030-04-13", "2031-04-02", "2032-03-22") },
  { id: "diwali", emoji: "🪔", countries: ["IN", "NP", "MU", "FJ", "SG", "MY", "LK", "GY", "TT", "SR"],
    date: list("2027-10-29", "2028-10-17", "2029-11-05", "2030-10-26", "2031-11-14", "2032-11-02") },
  { id: "holi", emoji: "🎨", countries: ["IN", "NP", "GY", "SR"],
    date: list("2027-03-22", "2028-03-11", "2029-03-01", "2030-03-20", "2031-03-09", "2032-03-27") },
  { id: "lunarNewYear", emoji: "🧧", countries: LUNAR, lead: 21,
    date: list("2027-02-06", "2028-01-26", "2029-02-13", "2030-02-03", "2031-01-23", "2032-02-11") },
  { id: "midAutumn", emoji: "🥮", countries: ["CN", "TW", "HK", "MO", "SG", "MY", "VN", "KR"],
    date: list("2027-09-15", "2028-10-03", "2029-09-22", "2030-09-12", "2031-10-01", "2032-09-19") },
  { id: "vesak", emoji: "🪷", countries: ["LK", "SG", "MY", "TH", "MM", "KH", "LA", "NP", "BT", "ID", "BD", "IN", "VN"],
    date: list("2027-05-20", "2028-05-09", "2029-04-28", "2030-05-17", "2031-05-07") },
  { id: "hanukkah", emoji: "🕎", countries: ["IL"],
    date: list("2027-12-25", "2028-12-13", "2029-12-02", "2030-12-21", "2031-12-10", "2032-11-28") },
  { id: "roshHashanah", emoji: "🍎", countries: ["IL"],
    date: list("2027-10-02", "2028-09-21", "2029-09-10", "2030-09-28", "2031-09-18", "2032-09-06") },
  { id: "passover", emoji: "🍷", countries: ["IL"],
    date: list("2027-04-22", "2028-04-11", "2029-03-31", "2030-04-18", "2031-04-08", "2032-03-27") },
  { id: "orthodoxEaster", emoji: "🕯️", countries: ORTHODOX, date: orthodoxEaster },
  { id: "orthodoxChristmas", emoji: "✨", countries: ["ET", "ER", "EG", "RU", "BY", "RS", "ME", "MK", "GE", "MD"], date: (y) => `${y}-01-07` },
  { id: "ethiopianNewYear", emoji: "🌼", countries: ["ET", "ER"], date: (y) => `${y}-09-${(y + 1) % 4 === 0 ? 12 : 11}` },
  { id: "nowruz", emoji: "🌱", countries: ["IR", "AF", "AZ", "TJ", "KZ", "UZ", "KG", "TM", "IQ"], date: (y) => `${y}-03-20` },
  { id: "songkran", emoji: "💦", countries: ["TH", "LA", "MM", "KH"], lead: 21, date: (y) => `${y}-04-13` },
];

/** The holidays someone gets: the ones they picked, or the ones widely kept where they live. */
export function holidaysFor(country: string | undefined, picked?: string[]): HolidayId[] {
  if (picked) return HOLIDAYS.filter((h) => picked.includes(h.id)).map((h) => h.id);
  const c = country?.toUpperCase() ?? "";
  return HOLIDAYS.filter((h) => h.countries.includes(c)).map((h) => h.id);
}

/** Each holiday's name in each nudge language. */
export const HOLIDAY_NAME: Record<NudgeLang, Record<HolidayId, string>> = {
  en: { eidFitr: "Eid al-Fitr", eidAdha: "Eid al-Adha", diwali: "Diwali", holi: "Holi", lunarNewYear: "Lunar New Year", midAutumn: "Mid-Autumn Festival",
    vesak: "Vesak", hanukkah: "Hanukkah", roshHashanah: "Rosh Hashanah", passover: "Passover", orthodoxEaster: "Orthodox Easter",
    orthodoxChristmas: "Orthodox Christmas", ethiopianNewYear: "Ethiopian New Year", nowruz: "Nowruz", songkran: "Songkran" },
  sw: { eidFitr: "Idd el-Fitr", eidAdha: "Idd el-Hajj", diwali: "Diwali", holi: "Holi", lunarNewYear: "Mwaka Mpya wa Kichina", midAutumn: "Sikukuu ya Mwezi",
    vesak: "Vesak", hanukkah: "Hanukkah", roshHashanah: "Rosh Hashanah", passover: "Pasaka ya Kiyahudi", orthodoxEaster: "Pasaka ya Kiorthodoksi",
    orthodoxChristmas: "Krismasi ya Kiorthodoksi", ethiopianNewYear: "Mwaka Mpya wa Ethiopia", nowruz: "Nowruz", songkran: "Songkran" },
  fr: { eidFitr: "L'Aïd el-Fitr", eidAdha: "L'Aïd el-Kébir", diwali: "Diwali", holi: "Holi", lunarNewYear: "Le Nouvel An lunaire", midAutumn: "La fête de la Mi-Automne",
    vesak: "Le Vesak", hanukkah: "Hanoukka", roshHashanah: "Roch Hachana", passover: "Pessa'h", orthodoxEaster: "La Pâque orthodoxe",
    orthodoxChristmas: "Le Noël orthodoxe", ethiopianNewYear: "Le Nouvel An éthiopien", nowruz: "Norouz", songkran: "Songkran" },
  es: { eidFitr: "Eid al-Fitr", eidAdha: "Eid al-Adha", diwali: "Diwali", holi: "Holi", lunarNewYear: "El Año Nuevo Lunar", midAutumn: "El Festival del Medio Otoño",
    vesak: "Vesak", hanukkah: "Janucá", roshHashanah: "Rosh Hashaná", passover: "Pésaj", orthodoxEaster: "La Pascua ortodoxa",
    orthodoxChristmas: "La Navidad ortodoxa", ethiopianNewYear: "El Año Nuevo etíope", nowruz: "Nouruz", songkran: "Songkran" },
  pt: { eidFitr: "O Eid al-Fitr", eidAdha: "O Eid al-Adha", diwali: "O Diwali", holi: "O Holi", lunarNewYear: "O Ano Novo Lunar", midAutumn: "O Festival do Meio do Outono",
    vesak: "O Vesak", hanukkah: "O Hanukkah", roshHashanah: "O Rosh Hashaná", passover: "O Pessach", orthodoxEaster: "A Páscoa ortodoxa",
    orthodoxChristmas: "O Natal ortodoxo", ethiopianNewYear: "O Ano Novo etíope", nowruz: "O Nowruz", songkran: "O Songkran" },
  hi: { eidFitr: "ईद-उल-फ़ित्र", eidAdha: "बकरीद", diwali: "दिवाली", holi: "होली", lunarNewYear: "चीनी नव वर्ष", midAutumn: "मध्य-शरद उत्सव",
    vesak: "बुद्ध पूर्णिमा", hanukkah: "हनुक्का", roshHashanah: "रोश हशाना", passover: "पासओवर", orthodoxEaster: "ऑर्थोडॉक्स ईस्टर",
    orthodoxChristmas: "ऑर्थोडॉक्स क्रिसमस", ethiopianNewYear: "इथियोपियाई नव वर्ष", nowruz: "नवरोज़", songkran: "सोंगक्रान" },
  ur: { eidFitr: "عید الفطر", eidAdha: "عید الاضحیٰ", diwali: "دیوالی", holi: "ہولی", lunarNewYear: "چینی نیا سال", midAutumn: "وسطِ خزاں کا تہوار",
    vesak: "ویساک", hanukkah: "حنوکا", roshHashanah: "روش ہشانہ", passover: "عیدِ فسح", orthodoxEaster: "آرتھوڈوکس ایسٹر",
    orthodoxChristmas: "آرتھوڈوکس کرسمس", ethiopianNewYear: "ایتھوپیا کا نیا سال", nowruz: "نوروز", songkran: "سونگکران" },
  bn: { eidFitr: "ঈদুল ফিতর", eidAdha: "ঈদুল আজহা", diwali: "দীপাবলি", holi: "হোলি", lunarNewYear: "চীনা নববর্ষ", midAutumn: "মধ্য-শরৎ উৎসব",
    vesak: "বুদ্ধ পূর্ণিমা", hanukkah: "হানুকা", roshHashanah: "রোশ হাশানা", passover: "পাসওভার", orthodoxEaster: "অর্থোডক্স ইস্টার",
    orthodoxChristmas: "অর্থোডক্স বড়দিন", ethiopianNewYear: "ইথিওপীয় নববর্ষ", nowruz: "নওরোজ", songkran: "সংক্রান" },
  ar: { eidFitr: "عيد الفطر", eidAdha: "عيد الأضحى", diwali: "عيد ديوالي", holi: "عيد هولي", lunarNewYear: "رأس السنة القمرية", midAutumn: "مهرجان منتصف الخريف",
    vesak: "عيد فيساك", hanukkah: "عيد الأنوار (حانوكا)", roshHashanah: "رأس السنة العبرية", passover: "عيد الفصح اليهودي", orthodoxEaster: "عيد الفصح الأرثوذكسي",
    orthodoxChristmas: "عيد الميلاد الأرثوذكسي", ethiopianNewYear: "رأس السنة الإثيوبية", nowruz: "عيد النوروز", songkran: "مهرجان سونغكران" },
  zh: { eidFitr: "开斋节", eidAdha: "古尔邦节", diwali: "排灯节", holi: "洒红节", lunarNewYear: "春节", midAutumn: "中秋节",
    vesak: "卫塞节", hanukkah: "光明节", roshHashanah: "犹太新年", passover: "逾越节", orthodoxEaster: "东正教复活节",
    orthodoxChristmas: "东正教圣诞节", ethiopianNewYear: "埃塞俄比亚新年", nowruz: "诺鲁孜节", songkran: "泼水节" },
  zt: { eidFitr: "開齋節", eidAdha: "宰牲節", diwali: "排燈節", holi: "灑紅節", lunarNewYear: "農曆新年", midAutumn: "中秋節",
    vesak: "衛塞節", hanukkah: "光明節", roshHashanah: "猶太新年", passover: "逾越節", orthodoxEaster: "東正教復活節",
    orthodoxChristmas: "東正教聖誕節", ethiopianNewYear: "衣索比亞新年", nowruz: "諾魯茲節", songkran: "潑水節" },
  id: { eidFitr: "Idulfitri", eidAdha: "Iduladha", diwali: "Diwali", holi: "Holi", lunarNewYear: "Imlek", midAutumn: "Festival Kue Bulan",
    vesak: "Waisak", hanukkah: "Hanukkah", roshHashanah: "Rosh Hashanah", passover: "Paskah Yahudi", orthodoxEaster: "Paskah Ortodoks",
    orthodoxChristmas: "Natal Ortodoks", ethiopianNewYear: "Tahun Baru Etiopia", nowruz: "Nowruz", songkran: "Songkran" },
};

type Line = [title: string, body: string];
/** The nudge for a holiday: a heads-up that time off is coming, so plan a getaway or a trip home. */
export const HOLIDAY_LINE: Record<NudgeLang, (name: string, emoji: string) => Line> = {
  en: (n, e) => [`${n} is coming ${e}`, "Time off is close. Plan a getaway or a trip home now, before prices go up."],
  sw: (n, e) => [`${n} inakaribia ${e}`, "Siku za mapumziko zimekaribia. Panga safari au kurudi nyumbani sasa, kabla bei hazijapanda."],
  fr: (n, e) => [`${n} approche ${e}`, "Les jours de congé arrivent. Planifie une escapade ou un retour à la maison maintenant, avant que les prix montent."],
  es: (n, e) => [`${n} ya está cerca ${e}`, "Se vienen días libres. Planea una escapada o un viaje a casa ahora, antes de que suban los precios."],
  pt: (n, e) => [`${n} está a chegar ${e}`, "Os dias de folga estão perto. Planeia uma escapadinha ou uma ida a casa agora, antes que os preços subam."],
  hi: (n, e) => [`${n} नज़दीक है ${e}`, "छुट्टियाँ पास हैं। दाम बढ़ने से पहले अभी कहीं घूमने या घर जाने का प्लान बना लो।"],
  ur: (n, e) => [`${n} قریب ہے ${e}`, "چھٹیاں قریب ہیں۔ قیمتیں بڑھنے سے پہلے ابھی کہیں گھومنے یا گھر جانے کا پلان بنا لو۔"],
  bn: (n, e) => [`${n} আসছে ${e}`, "ছুটি কাছেই। দাম বাড়ার আগেই এখন কোথাও ঘুরতে যাওয়া বা বাড়ি ফেরার প্ল্যান করে ফেলো।"],
  ar: (n, e) => [`${n} يقترب ${e}`, "الإجازة قريبة. خطط الآن لرحلة قصيرة أو لزيارة الأهل قبل أن ترتفع الأسعار."],
  zh: (n, e) => [`${n}快到了 ${e}`, "假期就要来了。趁价格还没涨，现在就计划一次出游或回家的行程吧。"],
  zt: (n, e) => [`${n}快到了 ${e}`, "假期就要來了。趁價格還沒漲，現在就規劃一次出遊或回家的行程吧。"],
  id: (n, e) => [`${n} sebentar lagi ${e}`, "Libur sudah dekat. Rencanakan liburan atau mudik sekarang, sebelum harga naik."],
};
