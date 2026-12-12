// GENERATED from src/lib/phrases.ts by scripts/sync-shared.js. Do not edit here.
// "Learn the basics": a few words in the local language of each country guide, with how to say them.
// Shown on the country guide and the trip's Ready tab, and a reminder a week before a trip.
// Kept short on purpose: greetings, please and thank you, yes and no, prices and goodbye.
// Have a native speaker check a language before adding it. Pronunciation is a rough English guide.

export type PhraseKey = "hello" | "thanks" | "please" | "yes" | "no" | "howMuch" | "sorry" | "bye";

export const PHRASE_KEYS: PhraseKey[] = ["hello", "thanks", "please", "yes", "no", "howMuch", "sorry", "bye"];

export const PHRASE_MEANING: Record<PhraseKey, string> = {
  hello: "Hello", thanks: "Thank you", please: "Please", yes: "Yes", no: "No",
  howMuch: "How much is it?", sorry: "Excuse me / Sorry", bye: "Goodbye",
};

/** A phrase as it's written, and (for other scripts or tricky sounds) how to say it. */
export type Phrase = [written: string, say?: string];

export interface Phrasebook {
  /** The language, as travellers would call it. */
  lang: string;
  /** One line on when to use it, or which other language helps. */
  note?: string;
  phrases: Partial<Record<PhraseKey, Phrase>>;
}

const SWAHILI: Phrasebook = {
  lang: "Swahili",
  phrases: {
    hello: ["Jambo / Habari?", "JAHM-boh / hah-BAH-ree"], thanks: ["Asante", "ah-SAHN-teh"], please: ["Tafadhali", "tah-fah-THAH-lee"],
    yes: ["Ndiyo", "n-DEE-yoh"], no: ["Hapana", "hah-PAH-nah"], howMuch: ["Bei gani?", "BAY GAH-nee"],
    sorry: ["Samahani", "sah-mah-HAH-nee"], bye: ["Kwaheri", "kwah-HEH-ree"],
  },
};
const SPANISH: Phrasebook = {
  lang: "Spanish",
  phrases: {
    hello: ["Hola", "OH-lah"], thanks: ["Gracias", "GRAH-syahs"], please: ["Por favor"], yes: ["Sí"], no: ["No"],
    howMuch: ["¿Cuánto cuesta?", "KWAHN-toh KWEHS-tah"], sorry: ["Disculpe / Perdón", "dees-KOOL-peh / pehr-DOHN"], bye: ["Adiós", "ah-DYOHS"],
  },
};
const FRENCH: Phrasebook = {
  lang: "French",
  phrases: {
    hello: ["Bonjour", "bohn-ZHOOR"], thanks: ["Merci", "mehr-SEE"], please: ["S'il vous plaît", "seel voo PLEH"],
    yes: ["Oui", "wee"], no: ["Non", "nohn"], howMuch: ["C'est combien ?", "seh kohm-BYAN"],
    sorry: ["Excusez-moi", "ex-koo-zay MWAH"], bye: ["Au revoir", "oh ruh-VWAHR"],
  },
};
const PORTUGUESE: Phrasebook = {
  lang: "Portuguese",
  phrases: {
    hello: ["Olá", "oh-LAH"], thanks: ["Obrigado (said by a man) / Obrigada (by a woman)", "oh-bree-GAH-doo / -dah"], please: ["Por favor"],
    yes: ["Sim", "seeng"], no: ["Não", "nowng"], howMuch: ["Quanto custa?", "KWAHN-too KOOSH-tah"],
    sorry: ["Com licença / Desculpe", "kohng lee-SEN-sah / desh-KOOL-peh"], bye: ["Tchau / Adeus", "chow / ah-DEH-oosh"],
  },
};
const ARABIC_GULF: Phrasebook = {
  lang: "Arabic",
  note: "English is spoken almost everywhere, but a few Arabic words go a long way.",
  phrases: {
    hello: ["مرحبا", "MAR-ha-ba"], thanks: ["شكراً", "SHUK-ran"], please: ["من فضلك", "min FAD-lak"],
    yes: ["نعم", "NA-am"], no: ["لا", "la"], howMuch: ["بكم؟", "BI-kam"],
    sorry: ["لو سمحت / آسف", "law sa-MAHT / AA-sif"], bye: ["مع السلامة", "ma-a sa-LAA-ma"],
  },
};
const MANDARIN: Phrasebook = {
  lang: "Mandarin Chinese",
  phrases: {
    hello: ["你好", "nee how"], thanks: ["谢谢", "shyeh-shyeh"], please: ["请", "ching"],
    yes: ["是 / 对", "shr / dway"], no: ["不是", "boo shr"], howMuch: ["多少钱？", "dwor-shao chyen"],
    sorry: ["不好意思", "boo how ee-sih"], bye: ["再见", "dzai-jyen"],
  },
};

export const PHRASEBOOK: Record<string, Phrasebook> = {
  KE: { ...SWAHILI, note: "English is spoken widely, but Swahili greetings always get a smile." },
  TZ: { ...SWAHILI, note: "Swahili is spoken everywhere. Start with a greeting before you ask anything." },
  UG: {
    lang: "Luganda", note: "Spoken around Kampala. English is official and Swahili is understood in many places.",
    phrases: {
      hello: ["Oli otya?", "oh-lee OH-tya"], thanks: ["Webale", "weh-BAH-leh"], please: ["Mwattu", "MWAH-too"],
      yes: ["Yee", "yeh"], no: ["Nedda", "NEH-dah"], howMuch: ["Ssente mmeka?", "SEN-teh MEH-ka"], bye: ["Weeraba", "weh-RAH-bah"],
    },
  },
  RW: {
    lang: "Kinyarwanda", note: "English and French are also official.",
    phrases: {
      hello: ["Muraho", "moo-RAH-hoh"], thanks: ["Murakoze", "moo-rah-KOH-zeh"], yes: ["Yego", "YEH-goh"], no: ["Oya", "OH-yah"],
      howMuch: ["Ni angahe?", "nee ahn-GAH-heh"], bye: ["Murabeho", "moo-rah-BEH-hoh"],
    },
  },
  ET: {
    lang: "Amharic",
    phrases: {
      hello: ["ሰላም", "seh-LAHM"], thanks: ["አመሰግናለሁ", "ah-meh-seg-NAH-leh-hu"], please: ["እባክህ (to a man) / እባክሽ (to a woman)", "eh-BAH-kih / eh-BAH-kish"],
      yes: ["አዎ", "ah-WOH"], no: ["አይደለም", "ay-deh-LEHM"], howMuch: ["ስንት ነው?", "sint NEW"],
      sorry: ["ይቅርታ", "yi-kir-TAH"], bye: ["ቻው", "chow"],
    },
  },
  EG: {
    lang: "Egyptian Arabic",
    phrases: {
      hello: ["أهلاً", "AH-lan"], thanks: ["شكراً", "SHUK-ran"], please: ["من فضلك", "min FAD-lak"],
      yes: ["أيوه", "AY-wa"], no: ["لأ", "la'"], howMuch: ["بكام؟", "bi-KAM"],
      sorry: ["لو سمحت", "law sa-MAHT"], bye: ["مع السلامة", "ma-a sa-LAA-ma"],
    },
  },
  MA: {
    lang: "Moroccan Arabic (Darija)", note: "French is spoken widely too, so Bonjour and Merci work.",
    phrases: {
      hello: ["السلام", "sa-LAAM"], thanks: ["شكراً", "SHUK-ran"], please: ["عافاك", "AA-fak"],
      yes: ["إيه / واخا", "EEH / WAH-kha"], no: ["لا", "la"], howMuch: ["بشحال؟", "bsh-HAL"],
      sorry: ["سمح ليا", "SMEH lee-ya"], bye: ["بسلامة", "b-sla-MA"],
    },
  },
  SN: {
    lang: "Wolof", note: "French is the official language, so French works too.",
    phrases: {
      hello: ["Salaam aleekum / Nanga def?", "sa-LAAM a-LEH-kum / NAN-ga def"], thanks: ["Jërëjëf", "jeh-reh-JEF"],
      yes: ["Waaw", "wow"], no: ["Déedéet", "DEH-deht"], howMuch: ["Ñaata la?", "NYAH-ta la"],
      sorry: ["Baal ma", "BAHL ma"], bye: ["Ba beneen yoon", "ba beh-NEHN yohn"],
    },
  },
  GH: {
    lang: "Twi", note: "English is official, but Twi is heard everywhere in Accra and Kumasi.",
    phrases: {
      hello: ["Ɛte sɛn?", "eh-teh SEN"], thanks: ["Medaase", "meh-DAH-seh"], please: ["Mepa wo kyɛw", "meh-pah woh CHEW"],
      yes: ["Aane", "AH-neh"], no: ["Daabi", "DAH-bee"], howMuch: ["Ɛyɛ sɛn?", "eh-yeh SEN"], bye: ["Nante yie", "nahn-teh YEH"],
    },
  },
  NG: {
    lang: "Nigerian Pidgin", note: "English is official. Pidgin is the everyday street language across the country.",
    phrases: {
      hello: ["How far?"], thanks: ["Thank you o"], please: ["Abeg", "ah-BEG"], yes: ["Yes o"], no: ["No o"],
      howMuch: ["How much be this one?"], sorry: ["Sorry o"], bye: ["I go see you later"],
    },
  },
  ZA: {
    lang: "Zulu", note: "South Africa has 12 official languages. English works everywhere; Zulu is the most spoken at home.",
    phrases: {
      hello: ["Sawubona", "sah-woo-BOH-nah"], thanks: ["Ngiyabonga", "ngee-yah-BOHN-gah"], please: ["Ngicela", "ngee-THEH-lah"],
      yes: ["Yebo", "YEH-boh"], no: ["Cha", "tsha"], howMuch: ["Malini?", "mah-LEE-nee"],
      sorry: ["Uxolo", "oo-KOH-loh"], bye: ["Sala kahle", "SAH-lah GAH-shleh"],
    },
  },
  NA: {
    lang: "Afrikaans", note: "English is official. Afrikaans is widely understood, along with Oshiwambo and others.",
    phrases: {
      hello: ["Hallo", "HAH-loh"], thanks: ["Dankie", "DUN-kee"], please: ["Asseblief", "AH-suh-bleef"], yes: ["Ja", "yah"], no: ["Nee", "nee-uh"],
      howMuch: ["Hoeveel kos dit?", "HOO-feel kos dit"], sorry: ["Verskoon my", "fer-SKOON may"], bye: ["Totsiens", "TOT-seens"],
    },
  },
  MU: {
    lang: "Mauritian Creole", note: "English and French work too.",
    phrases: {
      hello: ["Bonzour", "bohn-ZOOR"], thanks: ["Mersi", "mehr-SEE"], please: ["Silvouple", "seel-voo-PLEH"],
      yes: ["Wi", "wee"], no: ["Non", "nohn"], howMuch: ["Komie sa?", "koh-MYEH sah"], sorry: ["Eskiz mwa", "es-KEEZ mwah"], bye: ["Orevwar", "or-REV-wahr"],
    },
  },
  CV: { ...PORTUGUESE, note: "Portuguese is official. Most people speak Cape Verdean Creole at home." },
  TH: {
    lang: "Thai", note: "Men end polite phrases with \"khrap\", women with \"kha\".",
    phrases: {
      hello: ["สวัสดี", "sa-wat-DEE khrap / kha"], thanks: ["ขอบคุณ", "khop-KHUN khrap / kha"],
      yes: ["ใช่", "chai"], no: ["ไม่ใช่", "mai chai"], howMuch: ["เท่าไหร่", "tao-RAI"],
      sorry: ["ขอโทษ", "khor-TOHT"], bye: ["ลาก่อน", "lah-GORN"],
    },
  },
  ID: {
    lang: "Indonesian",
    phrases: {
      hello: ["Halo", "HAH-loh"], thanks: ["Terima kasih", "teh-REE-mah KAH-see"], please: ["Tolong", "TOH-long"],
      yes: ["Ya", "yah"], no: ["Tidak", "TEE-dah"], howMuch: ["Berapa harganya?", "beh-RAH-pah har-GAH-nyah"],
      sorry: ["Permisi / Maaf", "per-MEE-see / MAH-af"], bye: ["Sampai jumpa", "SAHM-pie JOOM-pah"],
    },
  },
  VN: {
    lang: "Vietnamese",
    phrases: {
      hello: ["Xin chào", "sin CHOW"], thanks: ["Cảm ơn", "gahm UHN"], please: ["Làm ơn", "lahm UHN"],
      yes: ["Vâng / Có", "vuhng / kaw"], no: ["Không", "khohm"], howMuch: ["Bao nhiêu tiền?", "bow nyew TYEN"],
      sorry: ["Xin lỗi", "sin LOY"], bye: ["Tạm biệt", "tahm BYET"],
    },
  },
  MY: {
    lang: "Malay", note: "English is widely spoken.",
    phrases: {
      hello: ["Hai / Selamat pagi", "hi / seh-LAH-maht PAH-gee"], thanks: ["Terima kasih", "teh-REE-mah KAH-see"], please: ["Tolong", "TOH-long"],
      yes: ["Ya", "yah"], no: ["Tidak", "TEE-dahk"], howMuch: ["Berapa harga?", "beh-RAH-pah HAR-gah"],
      sorry: ["Maaf", "MAH-af"], bye: ["Selamat tinggal", "seh-LAH-maht TING-gahl"],
    },
  },
  SG: { ...MANDARIN, note: "English works everywhere. Mandarin, Malay and Tamil are heard too." },
  PH: {
    lang: "Filipino", note: "English is spoken widely. Add \"po\" to be polite with older people.",
    phrases: {
      hello: ["Kumusta?", "koo-MOOS-tah"], thanks: ["Salamat (po)", "sah-LAH-maht"], please: ["Pakiusap", "pah-kee-OO-sahp"],
      yes: ["Oo / Opo", "OH-oh / OH-poh"], no: ["Hindi", "hin-DEE"], howMuch: ["Magkano?", "mahg-KAH-noh"],
      sorry: ["Pasensya na", "pah-SEN-shah nah"], bye: ["Paalam", "pah-AH-lahm"],
    },
  },
  JP: {
    lang: "Japanese",
    phrases: {
      hello: ["こんにちは", "kon-nee-chee-wah"], thanks: ["ありがとうございます", "ah-ree-GAH-toh go-zai-mass"], please: ["お願いします", "oh-neh-gai shee-mass"],
      yes: ["はい", "hai"], no: ["いいえ", "ee-eh"], howMuch: ["いくらですか？", "ee-KOO-rah dess-kah"],
      sorry: ["すみません", "soo-mee-mah-sen"], bye: ["さようなら", "sah-YOH-nah-rah"],
    },
  },
  KR: {
    lang: "Korean",
    phrases: {
      hello: ["안녕하세요", "ahn-nyeong-ha-SEH-yo"], thanks: ["감사합니다", "kahm-sah-hahm-NEE-dah"], please: ["주세요 (after what you want)", "JOO-seh-yo"],
      yes: ["네", "neh"], no: ["아니요", "ah-NEE-yo"], howMuch: ["얼마예요?", "UHL-mah-yeh-yo"],
      sorry: ["죄송합니다", "jweh-song-hahm-NEE-dah"], bye: ["안녕히 계세요", "ahn-nyeong-hee keh-SEH-yo"],
    },
  },
  IN: {
    lang: "Hindi", note: "India has many languages. Hindi works across the north, and English is widely spoken.",
    phrases: {
      hello: ["नमस्ते", "nuh-MUS-tay"], thanks: ["धन्यवाद / शुक्रिया", "DHUN-yuh-vahd / shoo-KREE-yah"], please: ["कृपया", "KRIP-yah"],
      yes: ["हाँ", "haan"], no: ["नहीं", "nuh-HEEN"], howMuch: ["कितने का है?", "KIT-nay kah hai"],
      sorry: ["माफ़ कीजिए", "maaf KEE-jee-ay"], bye: ["फिर मिलेंगे", "phir mee-LEN-gay"],
    },
  },
  LK: {
    lang: "Sinhala", note: "Tamil is also official, and English is spoken in most tourist areas.",
    phrases: {
      hello: ["ආයුබෝවන්", "AH-yoo-boh-wun"], thanks: ["ස්තූතියි", "STOO-tee-yee"], please: ["කරුණාකර", "kuh-ROO-nah-kuh-ruh"],
      yes: ["ඔව්", "ow"], no: ["නැහැ", "NEH-heh"], howMuch: ["කීයද?", "KEE-yuh-duh"],
      sorry: ["සමාවෙන්න", "suh-MAH-wen-nuh"], bye: ["ගිහින් එන්නම්", "gee-HIN en-NUM"],
    },
  },
  AE: ARABIC_GULF,
  CN: MANDARIN,
  PT: PORTUGUESE,
  BR: { ...PORTUGUESE, note: "Brazilian Portuguese sounds softer than in Portugal: \"obrigado\" is oh-bree-GAH-doo." },
  ES: SPANISH,
  MX: SPANISH,
  AR: SPANISH,
  PE: SPANISH,
  CO: SPANISH,
  FR: FRENCH,
  CA: { ...FRENCH, note: "French is spoken in Quebec. English works across the rest of Canada." },
  IT: {
    lang: "Italian",
    phrases: {
      hello: ["Ciao / Buongiorno", "chow / bwon-JOR-noh"], thanks: ["Grazie", "GRAH-tsee-eh"], please: ["Per favore", "per fah-VOH-reh"],
      yes: ["Sì", "see"], no: ["No", "noh"], howMuch: ["Quanto costa?", "KWAHN-toh KOS-tah"],
      sorry: ["Mi scusi", "mee SKOO-zee"], bye: ["Arrivederci", "ah-ree-veh-DEHR-chee"],
    },
  },
  GR: {
    lang: "Greek",
    phrases: {
      hello: ["Γεια σας", "YAH sahs"], thanks: ["Ευχαριστώ", "ef-hah-ree-STOH"], please: ["Παρακαλώ", "pah-rah-kah-LOH"],
      yes: ["Ναι", "neh"], no: ["Όχι", "OH-hee"], howMuch: ["Πόσο κάνει;", "POH-soh KAH-nee"],
      sorry: ["Συγγνώμη", "seeg-NOH-mee"], bye: ["Αντίο", "ahn-DEE-oh"],
    },
  },
  NL: {
    lang: "Dutch", note: "Almost everyone speaks English, but they'll love the effort.",
    phrases: {
      hello: ["Hallo / Hoi", "HAH-loh / hoy"], thanks: ["Dank je wel", "DAHNK yuh vel"], please: ["Alstublieft", "AHL-stoo-bleeft"],
      yes: ["Ja", "yah"], no: ["Nee", "nay"], howMuch: ["Hoeveel kost het?", "HOO-vayl kost het"],
      sorry: ["Sorry / Pardon"], bye: ["Doei / Tot ziens", "dooey / tot ZEENS"],
    },
  },
  DE: {
    lang: "German",
    phrases: {
      hello: ["Hallo / Guten Tag", "HAH-loh / GOO-ten tahk"], thanks: ["Danke", "DAHN-kuh"], please: ["Bitte", "BIT-uh"],
      yes: ["Ja", "yah"], no: ["Nein", "nine"], howMuch: ["Wie viel kostet das?", "vee feel KOS-tet dahs"],
      sorry: ["Entschuldigung", "ent-SHOOL-dee-goong"], bye: ["Tschüss / Auf Wiedersehen", "chooss / owf VEE-der-zay-en"],
    },
  },
  TR: {
    lang: "Turkish",
    phrases: {
      hello: ["Merhaba", "MEHR-hah-bah"], thanks: ["Teşekkür ederim", "teh-shek-KOOR eh-deh-RIM"], please: ["Lütfen", "LOOT-fen"],
      yes: ["Evet", "eh-VET"], no: ["Hayır", "HAH-yuhr"], howMuch: ["Ne kadar?", "neh kah-DAHR"],
      sorry: ["Affedersiniz", "ahf-feh-DEHR-see-niz"], bye: ["Görüşürüz", "gur-ew-SHEW-rewz"],
    },
  },
  CZ: {
    lang: "Czech",
    phrases: {
      hello: ["Dobrý den", "DOH-bree den"], thanks: ["Děkuji", "DYEH-koo-yee"], please: ["Prosím", "PROH-seem"],
      yes: ["Ano", "AH-noh"], no: ["Ne", "neh"], howMuch: ["Kolik to stojí?", "KOH-lik toh STOY-ee"],
      sorry: ["Promiňte", "PROH-min-teh"], bye: ["Na shledanou", "nah SKHLEH-dah-noh"],
    },
  },
  NZ: {
    lang: "Māori", note: "English is spoken everywhere. These Māori words are used by everyone.",
    phrases: {
      hello: ["Kia ora", "kee-ah OH-rah"], thanks: ["Ngā mihi / Kia ora", "nah MEE-hee"], yes: ["Āe", "eye"], no: ["Kāo", "kow"],
      bye: ["Ka kite anō", "kah KEE-teh ah-NOH"],
    },
  },
  FJ: {
    lang: "Fijian", note: "English is spoken everywhere, and you'll hear \"Bula!\" all day.",
    phrases: {
      hello: ["Bula!", "BOO-lah"], thanks: ["Vinaka", "vee-NAH-kah"], please: ["Kerekere", "keh-reh-KEH-reh"],
      yes: ["Io", "EE-oh"], no: ["Sega", "SENG-ah"], sorry: ["Vosota", "voh-SOH-tah"], bye: ["Moce", "MOH-theh"],
    },
  },
};

/** The phrasebook for a country, if its local language isn't English. */
export const phrasesFor = (country: string | undefined) => (country ? PHRASEBOOK[country.toUpperCase()] : undefined);
