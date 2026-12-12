// The words for travel nudges, in the traveller's own language.
// Languages: English, Mandarin Chinese (simplified, and traditional for Taiwan, Hong Kong and Macau),
// Hindi, Spanish, Arabic, French, Bengali, Portuguese, Indonesian and Urdu, plus Swahili for Tanzania.
// The language comes from the phone's own language first, then the country they live in (or their
// passport), then English. They can pick any language in Profile → Travel nudges.
// Have a native speaker read a set before launch, and before adding a new language.

export type NudgeLang = "en" | "zh" | "zt" | "hi" | "es" | "ar" | "fr" | "bn" | "pt" | "id" | "ur" | "sw";

/** Which language a country's nudges use when the phone's language doesn't say. Others get English.
 * Places with more than one big language (Canada, Belgium, Switzerland, the US, Singapore) go by the phone. */
const LANG_BY_COUNTRY: Record<string, NudgeLang> = {
  TZ: "sw",
  CN: "zh", TW: "zt", HK: "zt", MO: "zt",
  IN: "hi", NP: "hi",
  ES: "es", MX: "es", GQ: "es", AR: "es", CO: "es", PE: "es", CL: "es", VE: "es", EC: "es", GT: "es", CU: "es",
  BO: "es", DO: "es", HN: "es", PY: "es", SV: "es", NI: "es", CR: "es", PA: "es", UY: "es", PR: "es",
  AE: "ar", SA: "ar", QA: "ar", KW: "ar", BH: "ar", OM: "ar", JO: "ar", LB: "ar", SY: "ar", IQ: "ar", YE: "ar",
  PS: "ar", EG: "ar", LY: "ar", SD: "ar", MA: "ar", TN: "ar", DZ: "ar", MR: "ar",
  FR: "fr", SN: "fr", CI: "fr", CM: "fr", CD: "fr", CG: "fr", GA: "fr", BF: "fr", ML: "fr", NE: "fr", TG: "fr", BJ: "fr",
  GN: "fr", MG: "fr", TD: "fr", CF: "fr", DJ: "fr", KM: "fr", BI: "fr", HT: "fr", LU: "fr", MC: "fr",
  BD: "bn",
  BR: "pt", PT: "pt", AO: "pt", MZ: "pt", CV: "pt", GW: "pt", ST: "pt", TL: "pt",
  ID: "id",
  PK: "ur",
};
/** A local hello for English-language countries, so nudges still sound like home. */
const HELLO: Record<string, string> = {
  NG: "How far", GH: "Chale", ZA: "Howzit", ET: "Selam", RW: "Muraho", UG: "Oli otya", ZW: "Mhoro", ZM: "Muli shani",
};
/** Each language's name in itself, for the picker in Profile. */
export const LANG_NAME: Record<NudgeLang, string> = {
  en: "English", zh: "中文（简体）", zt: "中文（繁體）", hi: "हिन्दी", es: "Español", ar: "العربية", fr: "Français",
  bn: "বাংলা", pt: "Português", id: "Bahasa Indonesia", ur: "اردو", sw: "Kiswahili",
};
export const NUDGE_LANGS = Object.keys(LANG_NAME) as NudgeLang[];

/** The phone's own language, if it's one we have nudges in. */
export function phoneLang(): NudgeLang | undefined {
  let tag = "";
  try { tag = Intl.DateTimeFormat().resolvedOptions().locale.toLowerCase(); } catch { return undefined; }
  const base = tag.split(/[-_]/)[0];
  if (base === "zh") return /hant|-(tw|hk|mo)\b/.test(tag) ? "zt" : "zh";
  if (base === "in") return "id"; // older Android name for Indonesian
  return (NUDGE_LANGS as string[]).includes(base) ? (base as NudgeLang) : undefined;
}

/** The language for nudges: their own pick, then the phone's language, then their country, then English.
 * Swahili only ever comes from Tanzania (or their own pick). */
export function nudgeLang(country: string | undefined, choice?: string, phone: NudgeLang | undefined = phoneLang()): NudgeLang {
  const code = country?.toUpperCase();
  if (choice && choice !== "local" && (NUDGE_LANGS as string[]).includes(choice)) return choice as NudgeLang;
  if (phone && phone !== "en" && (phone !== "sw" || code === "TZ")) return phone;
  return (code && LANG_BY_COUNTRY[code]) || "en";
}
export const helloFor = (country: string | undefined) => (country ? HELLO[country.toUpperCase()] : undefined);

/** What a line can mention. */
export interface Ctx {
  first: string; home: string; ai: string; app: string; hello?: string;
  cheap: string; year: number; next: number;
  gem: { name: string; area: string; country: string; line: string };
}
type Line = [title: string, body: string];
type Make = (c: Ctx) => Line;
/** A trip countdown: the trip's name and where it goes. */
type TripMake = (trip: string, where: string) => Line;

export interface Copy {
  weekly: { key: string; url: string; make: Make }[];
  monthly: { newMonth: Make; payday: Make };
  yearly: Record<"newYear" | "baecation" | "girlsTrip" | "easter" | "midYear" | "holidays" | "december" | "christmas" | "newYearsEve", Make>;
  trip: { twoWeeks: TripMake; learnWords: TripMake; threeDays: TripMake; today: TripMake; back: TripMake };
}

const en: Copy = {
  weekly: [
    { key: "bored", url: "/trip/new", make: (c) => [c.hello ? `${c.hello}, ${c.first}! Bored? 🥱` : `Bored, ${c.first}? 🥱`, `Let's fix that. Tell ${c.ai} one sentence and get a whole weekend plan ${c.cheap}.`] },
    { key: "passport", url: "/visa", make: () => ["Your passport is feeling lonely 🛂", "Want to see everywhere it can take you without a visa?"] },
    { key: "gem", url: "gem", make: (c) => [`Hidden gem: ${c.gem.name} 💎`, `${c.gem.area}, ${c.gem.country}. ${c.gem.line}`] },
    { key: "weekend", url: "/trip/new", make: (c) => ["Need a plan for the weekend? 🌴", `Somewhere close to ${c.home}, two nights, no stress. ${c.ai} can sort it in a minute.`] },
    { key: "crew", url: "/trip/new", make: () => ["Your crew is waiting 👯", "Start a group trip, share the code, and vote on where to go together."] },
    { key: "letsgo", url: "/trip/new", make: (c) => [`${c.app}! Let's go! ✈️`, "The best time to plan a trip is before you need one. What's your next one?"] },
    { key: "shine", url: "/trip/new", make: (c) => ["Main character energy ✨", `Book the trip you keep talking about. ${c.ai} will do the boring bits.`] },
  ],
  monthly: {
    newMonth: (c) => [c.hello ? `${c.hello}! New month, new place? 🗺️` : "New month, new place? 🗺️", `Pick one spot near ${c.home} you've never been to. ${c.ai} will plan it.`],
    payday: () => ["Payday energy? 💸", "Turn it into a trip, not just takeaway. Pick a vibe and a budget and let's go."],
  },
  yearly: {
    newYear: (c) => ["New year, new stamps 🛂", `Where are you going in ${c.year}? Start your travel list now.`],
    baecation: () => ["Baecation season 💕", "Valentine's is close. Plan a getaway for two before the good places fill up."],
    girlsTrip: () => ["Girls' trip? 👯‍♀️", "Women's Day is on 8 March. Get the group chat together and plan something unforgettable."],
    easter: () => ["Easter long weekend 🐣", "Four days off is a mini holiday. Where are you going?"],
    midYear: () => ["Halfway through the year ☀️", "You deserve a break. Plan a trip for the second half."],
    holidays: (c) => ["Holiday season is here 🌍", `Family trip, road trip or a solo reset? ${c.ai} can plan it.`],
    december: () => ["December is closer than you think 🎄", "Book now, before prices go up. Where are you spending the holidays?"],
    christmas: () => ["Christmas plans? 🎄", "Home for the holidays or somewhere new? Let's plan it together."],
    newYearsEve: (c) => ["New Year's Eve getaway? 🎆", `Ring in ${c.next} somewhere special. There's still time.`],
  },
  trip: {
    twoWeeks: (trip, where) => [`2 weeks to ${trip} ⏳`, `Visas, insurance and money for ${where}: check your to-do list while there's time.`],
    learnWords: (_, where) => [`Learn a few words for ${where} 🗣️`, "Hello, thank you, how much? Learn the basics in a minute before you go."],
    threeDays: (_, where) => [`3 days to ${where}! 🎒`, "Packing time. Your list is in the trip."],
    today: (_, where) => ["Today's the day! ✈️", `Have the best time in ${where}. Check in with someone when you land.`],
    back: (_, where) => ["Welcome back! 🏡", `How was ${where}? Add it to your map and tell the community about your best spot.`],
  },
};

const sw: Copy = {
  weekly: [
    { key: "bored", url: "/trip/new", make: (c) => [`Mambo ${c.first}! Huna la kufanya? 🥱`, `Tulitatue hilo. Mwambie ${c.ai} sentensi moja upate mpango kamili wa mwisho wa wiki.`] },
    { key: "passport", url: "/visa", make: () => ["Pasipoti yako inakukumbuka 🛂", "Ungependa kuona nchi zote unazoweza kwenda bila viza?"] },
    { key: "gem", url: "gem", make: (c) => [`Hazina iliyofichika: ${c.gem.name} 💎`, `${c.gem.area}, ${c.gem.country}. Gusa uone kwa nini inafaa safari.`] },
    { key: "weekend", url: "/trip/new", make: (c) => ["Mipango ya mwisho wa wiki? 🌴", `Mahali karibu na ${c.home}, usiku mbili, bila wasiwasi. ${c.ai} atakupangia kwa dakika moja.`] },
    { key: "crew", url: "/trip/new", make: () => ["Marafiki wako wanangoja 👯", "Anzisha safari ya kikundi, tuma msimbo, na mpige kura mahali pa kwenda pamoja."] },
    { key: "letsgo", url: "/trip/new", make: (c) => [`${c.app}! Twende! ✈️`, "Wakati bora wa kupanga safari ni kabla hujaihitaji. Safari yako ijayo ni wapi?"] },
    { key: "shine", url: "/trip/new", make: (c) => ["Ni wakati wako wa kung'aa ✨", `Weka ile safari unayoizungumzia kila mara. ${c.ai} atashughulikia mambo magumu.`] },
  ],
  monthly: {
    newMonth: (c) => ["Mwezi mpya, mahali papya? 🗺️", `Chagua sehemu moja karibu na ${c.home} ambayo hujawahi kufika. ${c.ai} ataipanga.`],
    payday: () => ["Mshahara umeingia? 💸", "Ufanye safari, si chakula cha kuagiza tu. Chagua mtindo na bajeti, twende!"],
  },
  yearly: {
    newYear: (c) => ["Mwaka mpya, mihuri mipya 🛂", `Utaenda wapi mwaka ${c.year}? Anza orodha yako ya safari sasa.`],
    baecation: () => ["Msimu wa baecation 💕", "Siku ya Wapendanao inakaribia. Panga safari ya wawili kabla sehemu nzuri hazijajaa."],
    girlsTrip: () => ["Safari ya wasichana? 👯‍♀️", "Siku ya Wanawake Duniani ni tarehe 8 Machi. Kusanya kikundi, mpange kitu cha kukumbukwa."],
    easter: () => ["Sikukuu ya Pasaka inakaribia 🐣", "Siku nne za mapumziko ni likizo ndogo. Unaenda wapi?"],
    midYear: () => ["Nusu ya mwaka imefika ☀️", "Unastahili mapumziko. Panga safari ya nusu ya pili ya mwaka."],
    holidays: (c) => ["Msimu wa likizo umefika 🌍", `Safari ya familia, ya barabarani au ya peke yako? ${c.ai} atakupangia.`],
    december: () => ["Desemba inakaribia kuliko unavyofikiri 🎄", "Weka nafasi sasa, kabla bei hazijapanda. Utakuwa wapi wakati wa sikukuu?"],
    christmas: () => ["Mipango ya Krismasi? 🎄", "Nyumbani kwa sikukuu au mahali papya? Tupange pamoja."],
    newYearsEve: (c) => ["Mwaka Mpya mahali maalum? 🎆", `Ukaribishe mwaka ${c.next} mahali pa kipekee. Bado kuna muda.`],
  },
  trip: {
    twoWeeks: (trip, where) => [`Wiki 2 hadi ${trip} ⏳`, `Viza, bima na pesa za ${where}: angalia orodha yako ukiwa bado na muda.`],
    learnWords: (_, where) => [`Jifunze maneno machache ya ${where} 🗣️`, "Salamu, asante na kuuliza bei: jifunze maneno ya msingi kwa dakika moja kabla hujaondoka."],
    threeDays: (_, where) => [`Siku 3 hadi ${where}! 🎒`, "Wakati wa kupakia. Orodha yako iko kwenye safari."],
    today: (_, where) => ["Leo ndiyo siku! ✈️", `Furahia sana ${where}. Mjulishe mtu ukifika.`],
    back: (_, where) => ["Karibu nyumbani! 🏡", `${where} ilikuwaje? Iongeze kwenye ramani yako na uwaambie wenzako sehemu uliyopenda zaidi.`],
  },
};

const fr: Copy = {
  weekly: [
    { key: "bored", url: "/trip/new", make: (c) => [`Tu t'ennuies, ${c.first} ? 🥱`, `On règle ça. Dis une phrase à ${c.ai} et reçois un plan pour tout le week-end.`] },
    { key: "passport", url: "/visa", make: () => ["Ton passeport s'ennuie 🛂", "Tu veux voir tous les pays où il t'emmène sans visa ?"] },
    { key: "gem", url: "gem", make: (c) => [`Pépite cachée : ${c.gem.name} 💎`, `${c.gem.area}, ${c.gem.country}. Touche pour voir pourquoi ça vaut le voyage.`] },
    { key: "weekend", url: "/trip/new", make: (c) => ["Un plan pour le week-end ? 🌴", `Pas loin de chez toi, deux nuits, zéro stress. ${c.ai} s'en occupe en une minute.`] },
    { key: "crew", url: "/trip/new", make: () => ["Ta bande t'attend 👯", "Lance un voyage de groupe, partage le code et votez ensemble pour la destination."] },
    { key: "letsgo", url: "/trip/new", make: (c) => [`${c.app} ! On y va ! ✈️`, "Le meilleur moment pour planifier un voyage, c'est avant d'en avoir besoin. C'est quoi le prochain ?"] },
    { key: "shine", url: "/trip/new", make: (c) => ["À toi de briller ✨", `Réserve enfin le voyage dont tu parles tout le temps. ${c.ai} gère le reste.`] },
  ],
  monthly: {
    newMonth: (c) => ["Nouveau mois, nouvelle destination ? 🗺️", `Choisis un endroit pas loin de chez toi que tu ne connais pas encore. ${c.ai} le planifie.`],
    payday: () => ["C'est le jour de paie ? 💸", "Transforme-le en voyage, pas juste en livraison de repas. Choisis une ambiance et un budget, et c'est parti."],
  },
  yearly: {
    newYear: (c) => ["Nouvelle année, nouveaux tampons 🛂", `Où vas-tu en ${c.year} ? Commence ta liste de voyages maintenant.`],
    baecation: () => ["La saison des escapades en amoureux 💕", "La Saint-Valentin approche. Planifie une escapade à deux avant que les meilleures adresses soient complètes."],
    girlsTrip: () => ["Voyage entre filles ? 👯‍♀️", "La Journée de la femme, c'est le 8 mars. Réunis le groupe et planifiez quelque chose d'inoubliable."],
    easter: () => ["Long week-end de Pâques 🐣", "Quatre jours de repos, c'est déjà des mini-vacances. Tu vas où ?"],
    midYear: () => ["La moitié de l'année est passée ☀️", "Tu mérites une pause. Planifie un voyage pour le second semestre."],
    holidays: (c) => ["C'est la saison des vacances 🌍", `Voyage en famille, road trip ou pause en solo ? ${c.ai} s'occupe du plan.`],
    december: () => ["Décembre arrive plus vite que tu ne le crois 🎄", "Réserve maintenant, avant que les prix montent. Tu passes les fêtes où ?"],
    christmas: () => ["Des plans pour Noël ? 🎄", "À la maison pour les fêtes ou ailleurs ? Planifions ça ensemble."],
    newYearsEve: (c) => ["Une escapade pour le Nouvel An ? 🎆", `Fête l'arrivée de ${c.next} dans un endroit spécial. Il est encore temps.`],
  },
  trip: {
    twoWeeks: (trip, where) => [`Plus que 2 semaines avant ${trip} ⏳`, `Destination ${where} : visa, assurance et argent. Vérifie ta liste pendant qu'il est encore temps.`],
    learnWords: (_, where) => [`${where} : quelques mots à connaître 🗣️`, "Bonjour, merci, combien ? Apprends l'essentiel en une minute avant de partir."],
    threeDays: (_, where) => [`${where} dans 3 jours ! 🎒`, "C'est l'heure de faire la valise. Ta liste est dans le voyage."],
    today: () => ["C'est le grand jour ! ✈️", "Profite à fond de ton voyage. Préviens quelqu'un à ton arrivée."],
    back: (_, where) => ["Bon retour ! 🏡", `C'était comment, ${where} ? Ajoute ce voyage à ta carte et partage ton meilleur coin avec la communauté.`],
  },
};

const pt: Copy = {
  weekly: [
    { key: "bored", url: "/trip/new", make: (c) => [`Sem nada para fazer, ${c.first}? 🥱`, `Vamos resolver isso. Diz uma frase à ${c.ai} e recebe um plano para o fim de semana inteiro.`] },
    { key: "passport", url: "/visa", make: () => ["O teu passaporte sente a tua falta 🛂", "Queres ver todos os sítios onde ele te leva sem visto?"] },
    { key: "gem", url: "gem", make: (c) => [`Joia escondida: ${c.gem.name} 💎`, `${c.gem.area}, ${c.gem.country}. Toca para ver porque vale a viagem.`] },
    { key: "weekend", url: "/trip/new", make: (c) => ["Planos para o fim de semana? 🌴", `Perto de casa, duas noites, sem stress. A ${c.ai} trata disso num minuto.`] },
    { key: "crew", url: "/trip/new", make: () => ["A tua malta está à espera 👯", "Cria uma viagem de grupo, partilha o código e votem juntos no destino."] },
    { key: "letsgo", url: "/trip/new", make: (c) => [`${c.app}! Bora! ✈️`, "A melhor altura para planear uma viagem é antes de precisares dela. Qual é a próxima?"] },
    { key: "shine", url: "/trip/new", make: (c) => ["É a tua vez de brilhar ✨", `Marca finalmente aquela viagem de que falas sempre. A ${c.ai} trata da parte chata.`] },
  ],
  monthly: {
    newMonth: (c) => ["Mês novo, sítio novo? 🗺️", `Escolhe um lugar perto de casa onde nunca foste. A ${c.ai} planeia tudo.`],
    payday: () => ["Dia de salário? 💸", "Transforma-o numa viagem, não só em comida por entrega. Escolhe um estilo e um orçamento, e bora."],
  },
  yearly: {
    newYear: (c) => ["Ano novo, carimbos novos 🛂", `Para onde vais em ${c.year}? Começa já a tua lista de viagens.`],
    baecation: () => ["Época de escapadinhas a dois 💕", "O Dia dos Namorados está a chegar. Planeia uma escapadinha antes que os melhores sítios esgotem."],
    girlsTrip: () => ["Viagem só de amigas? 👯‍♀️", "O Dia Internacional da Mulher é a 8 de março. Junta o grupo e planeiem algo inesquecível."],
    easter: () => ["Fim de semana longo da Páscoa 🐣", "Quatro dias de folga já são umas mini-férias. Para onde vais?"],
    midYear: () => ["Metade do ano já passou ☀️", "Mereces uma pausa. Planeia uma viagem para a segunda metade do ano."],
    holidays: (c) => ["Chegou a época das férias 🌍", `Viagem em família, road trip ou uma pausa a solo? A ${c.ai} planeia.`],
    december: () => ["Dezembro está mais perto do que pensas 🎄", "Reserva já, antes que os preços subam. Onde vais passar as festas?"],
    christmas: () => ["Planos para o Natal? 🎄", "Em casa para as festas ou num sítio novo? Vamos planear juntos."],
    newYearsEve: (c) => ["Escapadinha de Ano Novo? 🎆", `Recebe ${c.next} num sítio especial. Ainda vais a tempo.`],
  },
  trip: {
    twoWeeks: (trip, where) => [`Faltam 2 semanas para ${trip} ⏳`, `Destino ${where}: vistos, seguro e dinheiro. Vê a tua lista enquanto há tempo.`],
    learnWords: (_, where) => [`${where}: aprende umas palavras 🗣️`, "Olá, obrigado, quanto custa? Aprende o básico num minuto antes de partires."],
    threeDays: (_, where) => [`${where} daqui a 3 dias! 🎒`, "Hora de fazer a mala. A tua lista está na viagem."],
    today: () => ["Chegou o dia! ✈️", "Aproveita ao máximo a viagem. Avisa alguém quando chegares."],
    back: () => ["Que bom ter-te de volta! 🏡", "Como correu a viagem? Junta-a ao teu mapa e conta à comunidade qual foi o teu sítio preferido."],
  },
};

const es: Copy = {
  weekly: [
    { key: "bored", url: "/trip/new", make: (c) => [`¿Sin planes, ${c.first}? 🥱`, `Lo arreglamos. Dile una frase a ${c.ai} y recibe un plan para todo el fin de semana.`] },
    { key: "passport", url: "/visa", make: () => ["Tu pasaporte te extraña 🛂", "¿Quieres ver todos los lugares a los que te lleva sin visa?"] },
    { key: "gem", url: "gem", make: (c) => [`Joya escondida: ${c.gem.name} 💎`, `${c.gem.area}, ${c.gem.country}. Toca para ver por qué vale el viaje.`] },
    { key: "weekend", url: "/trip/new", make: (c) => ["¿Planes para el fin de semana? 🌴", `Cerca de ${c.home}, dos noches, cero estrés. ${c.ai} lo organiza en un minuto.`] },
    { key: "crew", url: "/trip/new", make: () => ["Tu grupo te está esperando 👯", "Crea un viaje en grupo, comparte el código y voten juntos a dónde ir."] },
    { key: "letsgo", url: "/trip/new", make: (c) => [`¡${c.app}! ¡Vámonos! ✈️`, "El mejor momento para planear un viaje es antes de necesitarlo. ¿Cuál es el próximo?"] },
    { key: "shine", url: "/trip/new", make: (c) => ["Energía de protagonista ✨", `Reserva por fin ese viaje del que siempre hablas. ${c.ai} se encarga de lo aburrido.`] },
  ],
  monthly: {
    newMonth: (c) => ["¿Mes nuevo, lugar nuevo? 🗺️", `Elige un lugar cerca de ${c.home} donde nunca hayas estado. ${c.ai} lo planea.`],
    payday: () => ["¿Día de pago? 💸", "Conviértelo en un viaje, no solo en comida a domicilio. Elige un estilo y un presupuesto, y vámonos."],
  },
  yearly: {
    newYear: (c) => ["Año nuevo, sellos nuevos 🛂", `¿A dónde vas en ${c.year}? Empieza tu lista de viajes ahora.`],
    baecation: () => ["Temporada de escapadas en pareja 💕", "San Valentín está cerca. Planea una escapada para dos antes de que se llenen los mejores lugares."],
    girlsTrip: () => ["¿Viaje de chicas? 👯‍♀️", "El Día de la Mujer es el 8 de marzo. Junta al grupo y planeen algo inolvidable."],
    easter: () => ["Se viene Semana Santa 🐣", "Unos días libres ya son unas mini vacaciones. ¿A dónde vas?"],
    midYear: () => ["Ya va la mitad del año ☀️", "Te mereces un descanso. Planea un viaje para la segunda mitad."],
    holidays: (c) => ["Llegó la temporada de vacaciones 🌍", `¿Viaje en familia, road trip o una pausa en solitario? ${c.ai} lo planea.`],
    december: () => ["Diciembre está más cerca de lo que crees 🎄", "Reserva ya, antes de que suban los precios. ¿Dónde vas a pasar las fiestas?"],
    christmas: () => ["¿Planes para Navidad? 🎄", "¿En casa para las fiestas o en un lugar nuevo? Planeémoslo juntos."],
    newYearsEve: (c) => ["¿Escapada de Año Nuevo? 🎆", `Recibe el ${c.next} en un lugar especial. Todavía hay tiempo.`],
  },
  trip: {
    twoWeeks: (trip, where) => [`Faltan 2 semanas para ${trip} ⏳`, `Visas, seguro y dinero para ${where}: revisa tu lista mientras hay tiempo.`],
    learnWords: (_, where) => [`Aprende unas palabras para ${where} 🗣️`, "Hola, gracias, ¿cuánto cuesta? Aprende lo básico en un minuto antes de irte."],
    threeDays: (_, where) => [`¡Faltan 3 días para ${where}! 🎒`, "Hora de hacer la maleta. Tu lista está en el viaje."],
    today: (_, where) => ["¡Hoy es el día! ✈️", `Disfruta al máximo ${where}. Avísale a alguien cuando llegues.`],
    back: (_, where) => ["¡Qué bueno tenerte de vuelta! 🏡", `¿Qué tal ${where}? Agrégalo a tu mapa y cuéntale a la comunidad tu lugar favorito.`],
  },
};

// Hindi in Devanagari, the way it's read across India and Nepal.
const hi: Copy = {
  weekly: [
    { key: "bored", url: "/trip/new", make: (c) => [`बोर हो रहे हो, ${c.first}? 🥱`, `चलो, इसे ठीक करते हैं। ${c.ai} को एक लाइन बताओ और पूरे वीकेंड का प्लान पाओ।`] },
    { key: "passport", url: "/visa", make: () => ["तुम्हारा पासपोर्ट अकेला महसूस कर रहा है 🛂", "देखना है वो तुम्हें बिना वीज़ा कहाँ-कहाँ ले जा सकता है?"] },
    { key: "gem", url: "gem", make: (c) => [`छुपा हुआ खज़ाना: ${c.gem.name} 💎`, `${c.gem.area}, ${c.gem.country}। टैप करो और देखो यह सफ़र क्यों बनता है।`] },
    { key: "weekend", url: "/trip/new", make: (c) => ["वीकेंड का कोई प्लान है? 🌴", `${c.home} में कहीं पास, दो रातें, कोई टेंशन नहीं। ${c.ai} एक मिनट में प्लान बना देगा।`] },
    { key: "crew", url: "/trip/new", make: () => ["तुम्हारी गैंग इंतज़ार कर रही है 👯", "ग्रुप ट्रिप शुरू करो, कोड शेयर करो और मिलकर तय करो कहाँ जाना है।"] },
    { key: "letsgo", url: "/trip/new", make: (c) => [`${c.app}! चलो चलें! ✈️`, "ट्रिप प्लान करने का सबसे अच्छा समय है ज़रूरत से पहले। अगली ट्रिप कहाँ?"] },
    { key: "shine", url: "/trip/new", make: (c) => ["मेन कैरेक्टर एनर्जी ✨", `वो ट्रिप बुक कर ही लो जिसकी तुम हमेशा बात करते हो। बोरिंग काम ${c.ai} पर छोड़ दो।`] },
  ],
  monthly: {
    newMonth: (c) => ["नया महीना, नई जगह? 🗺️", `${c.home} में कोई ऐसी जगह चुनो जहाँ कभी नहीं गए। प्लान ${c.ai} बनाएगा।`],
    payday: () => ["सैलरी आ गई? 💸", "इसे सिर्फ़ फ़ूड डिलीवरी पर नहीं, एक ट्रिप पर खर्च करो। वाइब और बजट चुनो, और चलो!"],
  },
  yearly: {
    newYear: (c) => ["नया साल, नए स्टैम्प 🛂", `${c.year} में कहाँ जा रहे हो? अपनी ट्रैवल लिस्ट अभी शुरू करो।`],
    baecation: () => ["बेकेशन का मौसम 💕", "वैलेंटाइन डे आने वाला है। अच्छी जगहें भरने से पहले दो लोगों का गेटअवे प्लान करो।"],
    girlsTrip: () => ["गर्ल्स ट्रिप? 👯‍♀️", "8 मार्च को महिला दिवस है। ग्रुप को इकट्ठा करो और कुछ यादगार प्लान करो।"],
    easter: () => ["लंबा वीकेंड आ रहा है 🌸", "कुछ दिनों की छुट्टी मतलब मिनी वेकेशन। कहाँ जा रहे हो?"],
    midYear: () => ["आधा साल निकल गया ☀️", "ब्रेक तो बनता है। बाकी साल के लिए एक ट्रिप प्लान करो।"],
    holidays: (c) => ["छुट्टियों का मौसम आ गया 🌍", `फ़ैमिली ट्रिप, रोड ट्रिप या अकेले सुकून? प्लान ${c.ai} पर छोड़ दो।`],
    december: () => ["दिसंबर जल्दी आ रहा है 🎄", "दाम बढ़ने से पहले अभी बुक करो। छुट्टियाँ कहाँ बिताओगे?"],
    christmas: () => ["क्रिसमस का प्लान? 🎄", "घर पर या कहीं नई जगह? चलो मिलकर प्लान करते हैं।"],
    newYearsEve: (c) => ["न्यू ईयर पर कहीं घूमने चलें? 🎆", `${c.next} का स्वागत किसी खास जगह पर करो। अभी भी समय है।`],
  },
  trip: {
    twoWeeks: (trip, where) => [`${trip} में बस 2 हफ़्ते ⏳`, `${where} के लिए वीज़ा, बीमा और पैसे: समय रहते अपनी लिस्ट देख लो।`],
    learnWords: (_, where) => [`${where} जाने से पहले कुछ शब्द सीखो 🗣️`, "हेलो, थैंक यू, कितने का है? वहाँ की भाषा की बेसिक बातें एक मिनट में सीख लो।"],
    threeDays: (_, where) => [`${where} जाने में बस 3 दिन! 🎒`, "पैकिंग का समय। तुम्हारी लिस्ट ट्रिप में है।"],
    today: (_, where) => ["आज वो दिन आ गया! ✈️", `${where} में खूब मज़े करो। पहुँचकर किसी को बता देना।`],
    back: (_, where) => ["वापसी पर स्वागत है! 🏡", `${where} कैसा लगा? इसे अपने मैप में जोड़ो और कम्युनिटी को अपनी पसंदीदा जगह बताओ।`],
  },
};

// Mandarin Chinese, simplified characters (China, Singapore). The traditional set for Taiwan,
// Hong Kong and Macau (zt, below) is made from this one, with Taiwan's own words.
const zh: Copy = {
  weekly: [
    { key: "bored", url: "/trip/new", make: (c) => [`${c.first}，无聊了吗？🥱`, `我们来解决。跟${c.ai}说一句话，就能拿到整个周末的计划。`] },
    { key: "passport", url: "/visa", make: () => ["你的护照有点寂寞 🛂", "想看看它免签能带你去哪些地方吗？"] },
    { key: "gem", url: "gem", make: (c) => [`隐藏宝地：${c.gem.name} 💎`, `${c.gem.area}，${c.gem.country}。点开看看为什么值得一去。`] },
    { key: "weekend", url: "/trip/new", make: (c) => ["周末有安排吗？🌴", `就在${c.home}，两晚，零压力。${c.ai}一分钟帮你搞定。`] },
    { key: "crew", url: "/trip/new", make: () => ["你的旅伴在等你 👯", "发起一次结伴旅行，分享邀请码，一起投票决定去哪儿。"] },
    { key: "letsgo", url: "/trip/new", make: (c) => [`${c.app}！出发吧！✈️`, "计划旅行的最好时机，是在你需要之前。下一站去哪儿？"] },
    { key: "shine", url: "/trip/new", make: (c) => ["主角光环已上线 ✨", `把一直挂在嘴边的那趟旅行订下来吧。麻烦事交给${c.ai}。`] },
  ],
  monthly: {
    newMonth: (c) => ["新的一个月，去个新地方？🗺️", `在${c.home}选一个从没去过的地方，${c.ai}帮你规划。`],
    payday: () => ["发工资了？💸", "别只拿来点外卖，把它变成一次旅行吧。选好风格和预算，出发！"],
  },
  yearly: {
    newYear: (c) => ["新的一年，新的印章 🛂", `${c.year}年你想去哪儿？现在就开始列你的旅行清单。`],
    baecation: () => ["两人旅行季 💕", "情人节快到了。趁好地方还没订满，计划一次二人小旅行吧。"],
    girlsTrip: () => ["姐妹旅行？👯‍♀️", "3月8日是国际妇女节。约上姐妹们，计划一次难忘的旅行。"],
    easter: () => ["春季小长假 🌸", "几天假期就是一次小度假。你打算去哪儿？"],
    midYear: () => ["一年已经过半 ☀️", "你值得休息一下。为下半年计划一次旅行吧。"],
    holidays: (c) => ["假期季到了 🌍", `家庭游、自驾游，还是一个人放空？交给${c.ai}来规划。`],
    december: () => ["年底比你想的来得更快 🗓️", "趁价格还没涨，现在就订。年底假期去哪儿过？"],
    christmas: () => ["年末假期有计划吗？✨", "回家团聚，还是去个新地方？我们一起来规划。"],
    newYearsEve: (c) => ["跨年去哪儿？🎆", `在一个特别的地方迎接${c.next}年。现在还来得及。`],
  },
  trip: {
    twoWeeks: (trip, where) => [`距离${trip}还有2周 ⏳`, `去${where}的签证、保险和钱：趁还有时间，检查一下你的清单。`],
    learnWords: (_, where) => [`去${where}前学几句当地话 🗣️`, "你好、谢谢、多少钱？一分钟学会最基本的几句。"],
    threeDays: (_, where) => [`还有3天就去${where}了！🎒`, "该收拾行李了。清单就在行程里。"],
    today: (_, where) => ["就是今天！✈️", `在${where}玩得开心。到了记得跟家人朋友报个平安。`],
    back: (_, where) => ["欢迎回来！🏡", `${where}怎么样？把它加到你的地图上，和大家分享你最爱的地方。`],
  },
};

// Modern Standard Arabic, written so it reads well across the Gulf, the Levant and North Africa.
// December and Easter use neutral year-end and spring-break wording.
const ar: Copy = {
  weekly: [
    { key: "bored", url: "/trip/new", make: (c) => [`${c.first}، تشعر بالملل؟ 🥱`, `لنغيّر ذلك. اكتب جملة واحدة لـ${c.ai} واحصل على خطة كاملة لعطلة نهاية الأسبوع.`] },
    { key: "passport", url: "/visa", make: () => ["جواز سفرك يشتاق إلى المغامرة 🛂", "هل تريد أن ترى كل الأماكن التي يمكنك زيارتها بدون تأشيرة؟"] },
    { key: "gem", url: "gem", make: (c) => [`جوهرة مخفية: ${c.gem.name} 💎`, `${c.gem.area}، ${c.gem.country}. اضغط لترى لماذا تستحق الرحلة.`] },
    { key: "weekend", url: "/trip/new", make: (c) => ["خطة لعطلة نهاية الأسبوع؟ 🌴", `مكان قريب في ${c.home}، ليلتان بلا توتر. ${c.ai} يرتّبها لك في دقيقة.`] },
    { key: "crew", url: "/trip/new", make: () => ["أصدقاؤك بانتظارك 👯", "ابدأ رحلة جماعية، وشارك الرمز، وصوّتوا معًا على الوجهة."] },
    { key: "letsgo", url: "/trip/new", make: (c) => [`${c.app}! هيا بنا! ✈️`, "أفضل وقت للتخطيط لرحلة هو قبل أن تحتاج إليها. ما وجهتك القادمة؟"] },
    { key: "shine", url: "/trip/new", make: (c) => ["حان وقت التألّق ✨", `احجز الرحلة التي تتحدث عنها دائمًا. ${c.ai} سيتولّى التفاصيل المملّة.`] },
  ],
  monthly: {
    newMonth: (c) => ["شهر جديد، مكان جديد؟ 🗺️", `اختر مكانًا في ${c.home} لم تزره من قبل. ${c.ai} سيخطط له.`],
    payday: () => ["وصل الراتب؟ 💸", "حوّله إلى رحلة، لا إلى طلبات طعام فقط. اختر الأجواء والميزانية، وهيا بنا."],
  },
  yearly: {
    newYear: (c) => ["سنة جديدة، أختام جديدة 🛂", `إلى أين ستسافر في ${c.year}؟ ابدأ قائمة رحلاتك الآن.`],
    baecation: () => ["رحلة لشخصين؟ 💕", "خطط لعطلة قصيرة مع من تحب قبل أن تمتلئ أفضل الأماكن."],
    girlsTrip: () => ["رحلة مع الصديقات؟ 👯‍♀️", "يوم المرأة العالمي في 8 مارس. اجمعي الصديقات وخططن لشيء لا يُنسى."],
    easter: () => ["استراحة الربيع 🌸", "بضعة أيام إجازة تكفي لرحلة قصيرة. إلى أين ستذهب؟"],
    midYear: () => ["مضى نصف العام ☀️", "أنت تستحق استراحة. خطط لرحلة في النصف الثاني من العام."],
    holidays: (c) => ["موسم الإجازات هنا 🌍", `رحلة عائلية، أو رحلة برية، أو استراحة بمفردك؟ ${c.ai} يخطط لها.`],
    december: () => ["نهاية العام أقرب مما تظن 🗓️", "احجز الآن قبل أن ترتفع الأسعار. أين ستقضي إجازة نهاية العام؟"],
    christmas: () => ["إجازة نهاية العام؟ ✨", "في البيت مع العائلة أم في مكان جديد؟ لنخطط لها معًا."],
    newYearsEve: (c) => ["رأس السنة في مكان مميز؟ 🎆", `استقبل عام ${c.next} في مكان مميز. ما زال هناك وقت.`],
  },
  trip: {
    twoWeeks: (trip, where) => [`أسبوعان على ${trip} ⏳`, `التأشيرة والتأمين والمال لرحلتك إلى ${where}: راجع قائمتك ما دام هناك وقت.`],
    learnWords: (_, where) => [`كلمات بسيطة قبل السفر إلى ${where} 🗣️`, "مرحبًا، شكرًا، بكم هذا؟ تعلّم الأساسيات في دقيقة قبل أن تسافر."],
    threeDays: (_, where) => [`بقيت 3 أيام على رحلتك إلى ${where}! 🎒`, "حان وقت تجهيز الحقيبة. قائمتك موجودة في الرحلة."],
    today: (_, where) => ["اليوم هو اليوم! ✈️", `استمتع بوقتك في ${where}. أخبر أحدًا عندما تصل.`],
    back: (_, where) => ["أهلًا بعودتك! 🏡", `كيف كانت ${where}؟ أضفها إلى خريطتك وشارك أفضل مكان زرته مع المجتمع.`],
  },
};

const bn: Copy = {
  weekly: [
    { key: "bored", url: "/trip/new", make: (c) => [`বোর লাগছে, ${c.first}? 🥱`, `চলো, ঠিক করে ফেলি। ${c.ai}-কে এক লাইন বলো আর পুরো উইকেন্ডের প্ল্যান পেয়ে যাও।`] },
    { key: "passport", url: "/visa", make: () => ["তোমার পাসপোর্ট একা হয়ে পড়েছে 🛂", "দেখতে চাও ভিসা ছাড়া এটা তোমাকে কোথায় কোথায় নিয়ে যেতে পারে?"] },
    { key: "gem", url: "gem", make: (c) => [`লুকানো রত্ন: ${c.gem.name} 💎`, `${c.gem.area}, ${c.gem.country}। ট্যাপ করে দেখো কেন এখানে যাওয়া উচিত।`] },
    { key: "weekend", url: "/trip/new", make: (c) => ["উইকেন্ডের কোনো প্ল্যান আছে? 🌴", `${c.home}-এর ভেতরে কাছাকাছি কোথাও, দুই রাত, কোনো টেনশন নেই। ${c.ai} এক মিনিটে প্ল্যান করে দেবে।`] },
    { key: "crew", url: "/trip/new", make: () => ["তোমার দল অপেক্ষা করছে 👯", "গ্রুপ ট্রিপ শুরু করো, কোড শেয়ার করো আর একসাথে ঠিক করো কোথায় যাবে।"] },
    { key: "letsgo", url: "/trip/new", make: (c) => [`${c.app}! চলো যাই! ✈️`, "ট্রিপ প্ল্যান করার সেরা সময় হলো দরকারের আগে। পরের ট্রিপ কোথায়?"] },
    { key: "shine", url: "/trip/new", make: (c) => ["মেইন ক্যারেক্টার এনার্জি ✨", `যে ট্রিপের কথা সবসময় বলো, সেটা এবার বুক করেই ফেলো। ঝামেলার কাজ ${c.ai}-এর হাতে ছেড়ে দাও।`] },
  ],
  monthly: {
    newMonth: (c) => ["নতুন মাস, নতুন জায়গা? 🗺️", `${c.home}-এ এমন একটা জায়গা বেছে নাও যেখানে কখনো যাওনি। ${c.ai} প্ল্যান করে দেবে।`],
    payday: () => ["বেতন এসেছে? 💸", "শুধু খাবার অর্ডারে না, একটা ট্রিপে খরচ করো। ভাইব আর বাজেট বেছে নাও, তারপর চলো!"],
  },
  yearly: {
    newYear: (c) => ["নতুন বছর, নতুন স্ট্যাম্প 🛂", `${c.year}-এ কোথায় যাচ্ছ? এখনই তোমার ভ্রমণের তালিকা শুরু করো।`],
    baecation: () => ["দুজনের ঘুরতে যাওয়ার সময় 💕", "ভালোবাসা দিবস আসছে। ভালো জায়গাগুলো ভরে যাওয়ার আগে দুজনের একটা ছোট্ট ট্রিপ প্ল্যান করো।"],
    girlsTrip: () => ["বান্ধবীদের সাথে ট্রিপ? 👯‍♀️", "8 মার্চ আন্তর্জাতিক নারী দিবস। দলকে একসাথে করো আর স্মরণীয় কিছু প্ল্যান করো।"],
    easter: () => ["লম্বা ছুটি আসছে 🌸", "কয়েক দিনের ছুটিই একটা ছোট্ট ভ্রমণের জন্য যথেষ্ট। কোথায় যাচ্ছ?"],
    midYear: () => ["বছরের অর্ধেক পার হয়ে গেল ☀️", "একটা বিরতি তোমার প্রাপ্য। বছরের বাকি সময়ের জন্য একটা ট্রিপ প্ল্যান করো।"],
    holidays: (c) => ["ছুটির মৌসুম এসে গেছে 🌍", `পরিবারের সাথে, রোড ট্রিপ, নাকি একা একটু বিশ্রাম? ${c.ai} প্ল্যান করে দেবে।`],
    december: () => ["বছর শেষ হতে বেশি দেরি নেই 🗓️", "দাম বাড়ার আগেই এখন বুক করো। বছরের শেষের ছুটি কোথায় কাটাবে?"],
    christmas: () => ["বছর শেষের ছুটির প্ল্যান? ✨", "বাড়িতে, নাকি নতুন কোথাও? চলো একসাথে প্ল্যান করি।"],
    newYearsEve: (c) => ["নতুন বছর কোনো বিশেষ জায়গায়? 🎆", `${c.next}-কে কোনো বিশেষ জায়গায় স্বাগত জানাও। এখনো সময় আছে।`],
  },
  trip: {
    twoWeeks: (trip, where) => [`${trip} শুরু হতে আর 2 সপ্তাহ ⏳`, `${where}-এর জন্য ভিসা, বিমা আর টাকা: সময় থাকতে তালিকাটা দেখে নাও।`],
    learnWords: (_, where) => [`${where} যাওয়ার আগে কয়েকটা শব্দ শিখে নাও 🗣️`, "হ্যালো, ধন্যবাদ, দাম কত? সেখানকার ভাষার কয়েকটা দরকারি কথা এক মিনিটে শিখে নাও।"],
    threeDays: (_, where) => [`${where} যেতে আর 3 দিন! 🎒`, "ব্যাগ গোছানোর সময়। তোমার তালিকা ট্রিপের ভেতরেই আছে।"],
    today: (_, where) => ["আজই সেই দিন! ✈️", `${where}-এ দারুণ সময় কাটাও। পৌঁছে কাউকে জানিয়ে দিও।`],
    back: (_, where) => ["ফিরে আসায় স্বাগতম! 🏡", `${where} কেমন লাগল? এটা তোমার ম্যাপে যোগ করো আর কমিউনিটিকে তোমার প্রিয় জায়গার কথা বলো।`],
  },
};

const id: Copy = {
  weekly: [
    { key: "bored", url: "/trip/new", make: (c) => [`Lagi bosan, ${c.first}? 🥱`, `Yuk, kita atasi. Kasih tahu ${c.ai} satu kalimat dan dapatkan rencana untuk seluruh akhir pekan.`] },
    { key: "passport", url: "/visa", make: () => ["Paspormu kesepian nih 🛂", "Mau lihat ke mana saja kamu bisa pergi tanpa visa?"] },
    { key: "gem", url: "gem", make: (c) => [`Permata tersembunyi: ${c.gem.name} 💎`, `${c.gem.area}, ${c.gem.country}. Ketuk untuk lihat kenapa tempat ini layak dikunjungi.`] },
    { key: "weekend", url: "/trip/new", make: (c) => ["Ada rencana akhir pekan? 🌴", `Tempat dekat di ${c.home}, dua malam, tanpa ribet. ${c.ai} bisa atur dalam semenit.`] },
    { key: "crew", url: "/trip/new", make: () => ["Gengmu sudah menunggu 👯", "Mulai trip bareng, bagikan kodenya, dan pilih tujuan bersama."] },
    { key: "letsgo", url: "/trip/new", make: (c) => [`${c.app}! Ayo jalan! ✈️`, "Waktu terbaik merencanakan liburan adalah sebelum kamu butuh. Ke mana berikutnya?"] },
    { key: "shine", url: "/trip/new", make: (c) => ["Saatnya jadi tokoh utama ✨", `Pesan trip yang selalu kamu bicarakan. Urusan yang membosankan biar ${c.ai} yang beresin.`] },
  ],
  monthly: {
    newMonth: (c) => ["Bulan baru, tempat baru? 🗺️", `Pilih satu tempat di ${c.home} yang belum pernah kamu datangi. ${c.ai} yang rencanakan.`],
    payday: () => ["Udah gajian? 💸", "Jadikan liburan, bukan cuma pesan antar makanan. Pilih suasana dan anggaran, lalu berangkat!"],
  },
  yearly: {
    newYear: (c) => ["Tahun baru, cap paspor baru 🛂", `Mau ke mana di ${c.year}? Mulai daftar perjalananmu sekarang.`],
    baecation: () => ["Musim liburan berdua 💕", "Hari Valentine sudah dekat. Rencanakan liburan berdua sebelum tempat terbaik penuh."],
    girlsTrip: () => ["Liburan bareng bestie? 👯‍♀️", "Hari Perempuan Internasional jatuh pada 8 Maret. Kumpulkan geng dan rencanakan sesuatu yang tak terlupakan."],
    easter: () => ["Libur panjang datang 🌸", "Beberapa hari libur sudah cukup untuk liburan singkat. Mau ke mana?"],
    midYear: () => ["Sudah setengah tahun ☀️", "Kamu pantas istirahat. Rencanakan liburan untuk paruh kedua tahun ini."],
    holidays: (c) => ["Musim liburan telah tiba 🌍", `Liburan keluarga, road trip, atau me time sendirian? Biar ${c.ai} yang rencanakan.`],
    december: () => ["Akhir tahun lebih dekat dari yang kamu kira 🗓️", "Pesan sekarang, sebelum harga naik. Mau habiskan libur akhir tahun di mana?"],
    christmas: () => ["Rencana libur akhir tahun? ✨", "Pulang kampung atau ke tempat baru? Yuk, rencanakan bareng."],
    newYearsEve: (c) => ["Malam tahun baru di tempat spesial? 🎆", `Sambut ${c.next} di tempat yang istimewa. Masih ada waktu.`],
  },
  trip: {
    twoWeeks: (trip, where) => [`2 minggu lagi menuju ${trip} ⏳`, `Visa, asuransi, dan uang untuk ${where}: cek daftarmu selagi masih ada waktu.`],
    learnWords: (_, where) => [`Belajar beberapa kata sebelum ke ${where} 🗣️`, "Halo, terima kasih, berapa harganya? Pelajari dasar-dasarnya dalam semenit."],
    threeDays: (_, where) => [`3 hari lagi ke ${where}! 🎒`, "Waktunya berkemas. Daftarmu ada di trip."],
    today: (_, where) => ["Hari ini harinya! ✈️", `Selamat bersenang-senang di ${where}. Kabari seseorang saat kamu tiba.`],
    back: (_, where) => ["Selamat datang kembali! 🏡", `Gimana ${where}? Tambahkan ke petamu dan ceritakan tempat favoritmu ke komunitas.`],
  },
};

const ur: Copy = {
  weekly: [
    { key: "bored", url: "/trip/new", make: (c) => [`${c.first}، بور ہو رہے ہو؟ 🥱`, `چلو، اسے ٹھیک کرتے ہیں۔ ${c.ai} کو ایک جملہ بتاؤ اور پورے ویک اینڈ کا پلان پاؤ۔`] },
    { key: "passport", url: "/visa", make: () => ["تمہارا پاسپورٹ اداس ہے 🛂", "دیکھنا ہے وہ تمہیں بغیر ویزا کہاں کہاں لے جا سکتا ہے؟"] },
    { key: "gem", url: "gem", make: (c) => [`چھپا ہوا خزانہ: ${c.gem.name} 💎`, `${c.gem.area}، ${c.gem.country}۔ ٹیپ کرو اور دیکھو یہ سفر کیوں بنتا ہے۔`] },
    { key: "weekend", url: "/trip/new", make: (c) => ["ویک اینڈ کا کوئی پلان ہے؟ 🌴", `${c.home} میں کہیں قریب، دو راتیں، کوئی ٹینشن نہیں۔ ${c.ai} ایک منٹ میں پلان بنا دے گا۔`] },
    { key: "crew", url: "/trip/new", make: () => ["تمہارے دوست انتظار کر رہے ہیں 👯", "گروپ ٹرپ شروع کرو، کوڈ شیئر کرو اور مل کر طے کرو کہاں جانا ہے۔"] },
    { key: "letsgo", url: "/trip/new", make: (c) => [`${c.app}! چلو چلیں! ✈️`, "ٹرپ پلان کرنے کا بہترین وقت ضرورت سے پہلے ہے۔ اگلا ٹرپ کہاں؟"] },
    { key: "shine", url: "/trip/new", make: (c) => ["تمہارے چمکنے کا وقت ✨", `وہ ٹرپ بک کر ہی لو جس کی تم ہمیشہ بات کرتے ہو۔ بورنگ کام ${c.ai} پر چھوڑ دو۔`] },
  ],
  monthly: {
    newMonth: (c) => ["نیا مہینہ، نئی جگہ؟ 🗺️", `${c.home} میں کوئی ایسی جگہ چنو جہاں کبھی نہیں گئے۔ پلان ${c.ai} بنائے گا۔`],
    payday: () => ["تنخواہ آ گئی؟ 💸", "اسے صرف کھانا منگوانے پر نہیں، ایک ٹرپ پر لگاؤ۔ موڈ اور بجٹ چنو، اور چلو!"],
  },
  yearly: {
    newYear: (c) => ["نیا سال، نئی مہریں 🛂", `${c.year} میں کہاں جا رہے ہو؟ اپنے سفر کی فہرست ابھی شروع کرو۔`],
    baecation: () => ["دو لوگوں کا سفر؟ 💕", "اچھی جگہیں بھرنے سے پہلے کسی خاص کے ساتھ ایک چھوٹا سا سفر پلان کرو۔"],
    girlsTrip: () => ["سہیلیوں کے ساتھ سفر؟ 👯‍♀️", "8 مارچ کو خواتین کا عالمی دن ہے۔ سہیلیوں کو اکٹھا کرو اور کچھ یادگار پلان کرو۔"],
    easter: () => ["لمبا ویک اینڈ آ رہا ہے 🌸", "کچھ دن کی چھٹیاں ایک چھوٹے سفر کے لیے کافی ہیں۔ کہاں جا رہے ہو؟"],
    midYear: () => ["آدھا سال گزر گیا ☀️", "تم ایک وقفے کے حقدار ہو۔ باقی سال کے لیے ایک ٹرپ پلان کرو۔"],
    holidays: (c) => ["چھٹیوں کا موسم آ گیا 🌍", `فیملی ٹرپ، روڈ ٹرپ یا اکیلے سکون؟ پلان ${c.ai} پر چھوڑ دو۔`],
    december: () => ["سال کا آخر قریب ہے 🗓️", "قیمتیں بڑھنے سے پہلے ابھی بک کرو۔ سال کے آخر کی چھٹیاں کہاں گزارو گے؟"],
    christmas: () => ["سال کے آخر کی چھٹیوں کا پلان؟ ✨", "گھر پر یا کہیں نئی جگہ؟ چلو مل کر پلان کرتے ہیں۔"],
    newYearsEve: (c) => ["نیا سال کسی خاص جگہ پر؟ 🎆", `${c.next} کا استقبال کسی خاص جگہ پر کرو۔ ابھی بھی وقت ہے۔`],
  },
  trip: {
    twoWeeks: (trip, where) => [`${trip} میں بس 2 ہفتے ⏳`, `${where} کے لیے ویزا، انشورنس اور پیسے: وقت رہتے اپنی فہرست دیکھ لو۔`],
    learnWords: (_, where) => [`${where} جانے سے پہلے چند الفاظ سیکھو 🗣️`, "ہیلو، شکریہ، کتنے کا ہے؟ وہاں کی زبان کی بنیادی باتیں ایک منٹ میں سیکھ لو۔"],
    threeDays: (_, where) => [`${where} جانے میں بس 3 دن! 🎒`, "پیکنگ کا وقت۔ تمہاری فہرست ٹرپ میں ہے۔"],
    today: (_, where) => ["آج وہ دن آ گیا! ✈️", `${where} میں خوب مزے کرو۔ پہنچ کر کسی کو بتا دینا۔`],
    back: (_, where) => ["واپسی مبارک! 🏡", `${where} کیسا لگا؟ اسے اپنے نقشے میں شامل کرو اور کمیونٹی کو اپنی پسندیدہ جگہ بتاؤ۔`],
  },
};

// Mandarin Chinese, traditional characters (Taiwan, Hong Kong, Macau), made from the set above.
const zt: Copy = {
  weekly: [
    { key: "bored", url: "/trip/new", make: (c) => [`${c.first}，無聊了嗎？🥱`, `我們來解決。跟${c.ai}說一句話，就能拿到整個週末的計畫。`] },
    { key: "passport", url: "/visa", make: () => ["你的護照有點寂寞 🛂", "想看看它免籤能帶你去哪些地方嗎？"] },
    { key: "gem", url: "gem", make: (c) => [`隱藏寶地：${c.gem.name} 💎`, `${c.gem.area}，${c.gem.country}。點開看看為什麼值得一去。`] },
    { key: "weekend", url: "/trip/new", make: (c) => ["週末有安排嗎？🌴", `就在${c.home}，兩晚，零壓力。${c.ai}一分鐘幫你搞定。`] },
    { key: "crew", url: "/trip/new", make: () => ["你的旅伴在等你 👯", "發起一次結伴旅行，分享邀請碼，一起投票決定去哪裡。"] },
    { key: "letsgo", url: "/trip/new", make: (c) => [`${c.app}！出發吧！✈️`, "計畫旅行的最好時機，是在你需要之前。下一站去哪裡？"] },
    { key: "shine", url: "/trip/new", make: (c) => ["主角光環已上線 ✨", `把一直掛在嘴邊的那趟旅行訂下來吧。麻煩事交給${c.ai}。`] },
  ],
  monthly: {
    newMonth: (c) => ["新的一個月，去個新地方？🗺️", `在${c.home}選一個從沒去過的地方，${c.ai}幫你規劃。`],
    payday: () => ["領薪水了？💸", "別只拿來叫外送，把它變成一次旅行吧。選好風格和預算，出發！"],
  },
  yearly: {
    newYear: (c) => ["新的一年，新的印章 🛂", `${c.year}年你想去哪裡？現在就開始列你的旅行清單。`],
    baecation: () => ["兩人旅行季 💕", "情人節快到了。趁好地方還沒訂滿，計畫一次二人小旅行吧。"],
    girlsTrip: () => ["姐妹旅行？👯‍♀️", "3月8日是國際婦女節。約上姐妹們，計畫一次難忘的旅行。"],
    easter: () => ["春季小長假 🌸", "幾天假期就是一次小度假。你打算去哪裡？"],
    midYear: () => ["一年已經過半 ☀️", "你值得休息一下。為下半年計畫一次旅行吧。"],
    holidays: (c) => ["假期季到了 🌍", `家庭遊、自駕遊，還是一個人放空？交給${c.ai}來規劃。`],
    december: () => ["年底比你想的來得更快 🗓️", "趁價格還沒漲，現在就訂。年底假期去哪裡過？"],
    christmas: () => ["年末假期有計畫嗎？✨", "回家團聚，還是去個新地方？我們一起來規劃。"],
    newYearsEve: (c) => ["跨年去哪裡？🎆", `在一個特別的地方迎接${c.next}年。現在還來得及。`],
  },
  trip: {
    twoWeeks: (trip, where) => [`距離${trip}還有2週 ⏳`, `去${where}的簽證、保險和錢：趁還有時間，檢查一下你的清單。`],
    learnWords: (_, where) => [`去${where}前學幾句當地話 🗣️`, "你好、謝謝、多少錢？一分鐘學會最基本的幾句。"],
    threeDays: (_, where) => [`還有3天就去${where}了！🎒`, "該收拾行李了。清單就在行程裡。"],
    today: (_, where) => ["就是今天！✈️", `在${where}玩得開心。到了記得跟家人朋友報個平安。`],
    back: (_, where) => ["歡迎回來！🏡", `${where}怎麼樣？把它加到你的地圖上，和大家分享你最愛的地方。`],
  },
};

export const COPY: Record<NudgeLang, Copy> = { en, zh, zt, hi, es, ar, fr, bn, pt, id, ur, sw };
