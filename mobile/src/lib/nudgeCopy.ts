// The words for travel nudges, in the traveller's own language. The language comes from the country
// they live in (or their passport), and they can switch to English in Profile → Travel nudges.
// English, Swahili (Tanzania only), French, Spanish, Portuguese and Hindi (in Hinglish, the way
// Indian apps write notifications) have full sets. In other countries the English set opens
// with a local hello. Have a native speaker read a set before adding a new language.

export type NudgeLang = "en" | "sw" | "fr" | "es" | "pt" | "hi";

/** Which language a country's nudges use. Countries not listed get English. */
const LANG_BY_COUNTRY: Record<string, NudgeLang> = {
  TZ: "sw",
  ES: "es", MX: "es", GQ: "es", AR: "es", CO: "es", PE: "es", CL: "es", VE: "es", EC: "es", GT: "es", CU: "es",
  BO: "es", DO: "es", HN: "es", PY: "es", SV: "es", NI: "es", CR: "es", PA: "es", UY: "es",
  IN: "hi",
  SN: "fr", CI: "fr", CM: "fr", CD: "fr", CG: "fr", GA: "fr", BF: "fr", ML: "fr", NE: "fr", TG: "fr", BJ: "fr",
  GN: "fr", MG: "fr", TD: "fr", CF: "fr", DJ: "fr", KM: "fr", BI: "fr", MA: "fr", TN: "fr", DZ: "fr", FR: "fr", BE: "fr",
  AO: "pt", MZ: "pt", CV: "pt", GW: "pt", ST: "pt", PT: "pt", BR: "pt",
};
/** A local hello for English-language countries, so nudges still sound like home. */
const HELLO: Record<string, string> = {
  NG: "How far", GH: "Chale", ZA: "Howzit", ET: "Selam", RW: "Muraho", UG: "Oli otya", ZW: "Mhoro", ZM: "Muli shani", EG: "Ahlan",
};
export const LANG_NAME: Record<NudgeLang, string> = { en: "English", sw: "Swahili", fr: "French", es: "Spanish", pt: "Portuguese", hi: "Hindi" };

export function nudgeLang(country: string | undefined, choice?: "local" | "en"): NudgeLang {
  if (choice === "en") return "en";
  return (country && LANG_BY_COUNTRY[country.toUpperCase()]) || "en";
}
export const localLang = (country: string | undefined): NudgeLang => nudgeLang(country, "local");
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
  trip: { twoWeeks: TripMake; threeDays: TripMake; today: TripMake; back: TripMake };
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
    { key: "weekend", url: "/trip/new", make: (c) => ["Un plan pour le week-end ? 🌴", `Pas loin de ${c.home}, deux nuits, zéro stress. ${c.ai} s'en occupe en une minute.`] },
    { key: "crew", url: "/trip/new", make: () => ["Ta bande t'attend 👯", "Lance un voyage de groupe, partage le code et votez ensemble pour la destination."] },
    { key: "letsgo", url: "/trip/new", make: (c) => [`${c.app} ! On y va ! ✈️`, "Le meilleur moment pour planifier un voyage, c'est avant d'en avoir besoin. C'est quoi le prochain ?"] },
    { key: "shine", url: "/trip/new", make: (c) => ["À toi de briller ✨", `Réserve enfin le voyage dont tu parles tout le temps. ${c.ai} gère le reste.`] },
  ],
  monthly: {
    newMonth: (c) => ["Nouveau mois, nouvelle destination ? 🗺️", `Choisis un endroit près de ${c.home} que tu ne connais pas encore. ${c.ai} le planifie.`],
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
    twoWeeks: (trip, where) => [`Plus que 2 semaines avant ${trip} ⏳`, `Visa, assurance et argent pour ${where} : vérifie ta liste pendant qu'il est encore temps.`],
    threeDays: (_, where) => [`Plus que 3 jours avant ${where} ! 🎒`, "C'est l'heure de faire la valise. Ta liste est dans le voyage."],
    today: (_, where) => ["C'est le grand jour ! ✈️", `Profite à fond de ${where}. Préviens quelqu'un à ton arrivée.`],
    back: (_, where) => ["Bon retour ! 🏡", `C'était comment, ${where} ? Ajoute-le à ta carte et partage ton meilleur coin avec la communauté.`],
  },
};

const pt: Copy = {
  weekly: [
    { key: "bored", url: "/trip/new", make: (c) => [`Sem nada para fazer, ${c.first}? 🥱`, `Vamos resolver isso. Diz uma frase à ${c.ai} e recebe um plano para o fim de semana inteiro.`] },
    { key: "passport", url: "/visa", make: () => ["O teu passaporte sente a tua falta 🛂", "Queres ver todos os sítios onde ele te leva sem visto?"] },
    { key: "gem", url: "gem", make: (c) => [`Joia escondida: ${c.gem.name} 💎`, `${c.gem.area}, ${c.gem.country}. Toca para ver porque vale a viagem.`] },
    { key: "weekend", url: "/trip/new", make: (c) => ["Planos para o fim de semana? 🌴", `Perto de ${c.home}, duas noites, sem stress. A ${c.ai} trata disso num minuto.`] },
    { key: "crew", url: "/trip/new", make: () => ["A tua malta está à espera 👯", "Cria uma viagem de grupo, partilha o código e votem juntos no destino."] },
    { key: "letsgo", url: "/trip/new", make: (c) => [`${c.app}! Bora! ✈️`, "A melhor altura para planear uma viagem é antes de precisares dela. Qual é a próxima?"] },
    { key: "shine", url: "/trip/new", make: (c) => ["É a tua vez de brilhar ✨", `Marca finalmente aquela viagem de que falas sempre. A ${c.ai} trata da parte chata.`] },
  ],
  monthly: {
    newMonth: (c) => ["Mês novo, sítio novo? 🗺️", `Escolhe um lugar perto de ${c.home} onde nunca foste. A ${c.ai} planeia tudo.`],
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
    twoWeeks: (trip, where) => [`Faltam 2 semanas para ${trip} ⏳`, `Vistos, seguro e dinheiro para ${where}: vê a tua lista enquanto há tempo.`],
    threeDays: (_, where) => [`Faltam 3 dias para ${where}! 🎒`, "Hora de fazer a mala. A tua lista está na viagem."],
    today: (_, where) => ["Chegou o dia! ✈️", `Aproveita ao máximo ${where}. Avisa alguém quando chegares.`],
    back: (_, where) => ["Que bom ter-te de volta! 🏡", `Como foi ${where}? Junta-o ao teu mapa e conta à comunidade qual foi o teu sítio preferido.`],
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
    threeDays: (_, where) => [`¡Faltan 3 días para ${where}! 🎒`, "Hora de hacer la maleta. Tu lista está en el viaje."],
    today: (_, where) => ["¡Hoy es el día! ✈️", `Disfruta al máximo ${where}. Avísale a alguien cuando llegues.`],
    back: (_, where) => ["¡Qué bueno tenerte de vuelta! 🏡", `¿Qué tal ${where}? Agrégalo a tu mapa y cuéntale a la comunidad tu lugar favorito.`],
  },
};

// Hindi in Hinglish (Hindi in Latin letters, mixed with English), as most Indian apps write their notifications.
const hi: Copy = {
  weekly: [
    { key: "bored", url: "/trip/new", make: (c) => [`Bore ho rahe ho, ${c.first}? 🥱`, `Chalo fix karte hain. ${c.ai} ko ek line bolo aur poore weekend ka plan pao.`] },
    { key: "passport", url: "/visa", make: () => ["Tumhara passport bore ho raha hai 🛂", "Dekhna hai woh tumhe bina visa kahan kahan le ja sakta hai?"] },
    { key: "gem", url: "gem", make: (c) => [`Hidden gem: ${c.gem.name} 💎`, `${c.gem.area}, ${c.gem.country}. Tap karo aur dekho kyun yeh trip worth it hai.`] },
    { key: "weekend", url: "/trip/new", make: (c) => ["Weekend ka plan bana? 🌴", `${c.home} ke paas kahin, do raatein, zero tension. ${c.ai} se ek minute mein plan ready.`] },
    { key: "crew", url: "/trip/new", make: () => ["Tumhari gang wait kar rahi hai 👯", "Group trip shuru karo, code share karo aur saath milke decide karo kahan jaana hai."] },
    { key: "letsgo", url: "/trip/new", make: (c) => [`${c.app}! Chalo chalein! ✈️`, "Trip plan karne ka best time hai zaroorat se pehle. Agla trip kahan?"] },
    { key: "shine", url: "/trip/new", make: (c) => ["Main character energy ✨", `Woh trip book kar hi lo jiski baat tum hamesha karte ho. Boring kaam ${c.ai} pe chhodo.`] },
  ],
  monthly: {
    newMonth: (c) => ["Naya mahina, nayi jagah? 🗺️", `${c.home} ke paas ek aisi jagah chuno jahan kabhi nahi gaye. Plan ${c.ai} pe chhodo.`],
    payday: () => ["Salary aa gayi? 💸", "Isse trip banao, sirf food delivery nahi. Vibe aur budget chuno, aur chalo!"],
  },
  yearly: {
    newYear: (c) => ["Naya saal, naye stamps 🛂", `${c.year} mein kahan ja rahe ho? Apni travel list abhi shuru karo.`],
    baecation: () => ["Baecation season 💕", "Valentine's aa raha hai. Achhi jagahein full hone se pehle do logon ka getaway plan karo."],
    girlsTrip: () => ["Girls' trip? 👯‍♀️", "8 March ko Women's Day hai. Group ko ikattha karo aur kuch yaadgaar plan karo."],
    easter: () => ["Long weekend aa raha hai 🐣", "Kuch din ki chhutti matlab mini vacation. Kahan ja rahe ho?"],
    midYear: () => ["Aadha saal nikal gaya ☀️", "Break toh banta hai. Baaki saal ke liye ek trip plan karo."],
    holidays: (c) => ["Holiday season aa gaya 🌍", `Family trip, road trip ya solo reset? Plan ${c.ai} pe chhodo.`],
    december: () => ["December jaldi aa raha hai 🎄", "Abhi book karo, prices badhne se pehle. Holidays kahan bitaoge?"],
    christmas: () => ["Christmas ka plan? 🎄", "Ghar pe ya kahin naya? Chalo saath milke plan karte hain."],
    newYearsEve: (c) => ["New Year's Eve getaway? 🎆", `${c.next} ka welcome kisi special jagah pe karo. Abhi bhi time hai.`],
  },
  trip: {
    twoWeeks: (trip, where) => [`${trip} mein bas 2 hafte ⏳`, `${where} ke liye visa, insurance aur paise: time rehte apni list check kar lo.`],
    threeDays: (_, where) => [`${where} mein bas 3 din! 🎒`, "Packing ka time. Tumhari list trip mein hai."],
    today: (_, where) => ["Aaj ka din aa gaya! ✈️", `${where} mein full enjoy karo. Pahunch kar kisi ko bata dena.`],
    back: (_, where) => ["Welcome back! 🏡", `${where} kaisa laga? Apne map mein add karo aur community ko apni favourite jagah batao.`],
  },
};

export const COPY: Record<NudgeLang, Copy> = { en, sw, fr, es, pt, hi };
