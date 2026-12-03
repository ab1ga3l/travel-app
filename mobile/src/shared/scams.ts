// GENERATED from src/lib/scams.ts by scripts/sync-shared.js. Do not edit here.
// Tourist scams to watch for: common ones everywhere, plus well-known local ones by country.
export const COMMON_SCAMS = [
  "Unofficial taxis at the airport. Use the official rank, a ride app, or your hotel's driver, and agree the price first.",
  "\"That place is closed today, let me take you somewhere better.\" It's open; they're steering you to a shop that pays them.",
  "Friendly strangers who help at the ATM. Use machines inside banks and cover your PIN.",
  "Prices that change after the ride or meal. Agree the price, in which currency, before you start.",
  "Fake tour and safari sellers online. Book licensed operators with recent reviews, and pay by card where you can.",
];

export const SCAMS: Record<string, string[]> = {
  KE: ["\"Beach boys\" on the coast selling tours and boat trips: book through your hotel or a licensed operator.", "Fake safari companies with prices far below others: check they're licensed and reviewed.", "M-Pesa \"wrong number\" messages asking you to send money back: check your real balance first."],
  TZ: ["Touts (\"papasi\") in Stone Town offering tours and spice farms: use registered guides.", "Unlicensed Kilimanjaro and safari operators: check the company is licensed by the park authority.", "Fake ferry tickets at Dar es Salaam port: buy only at the official ticket offices."],
  ZA: ["\"Helpers\" at ATMs: walk away and use a machine inside a shop or bank.", "Unmarked taxis at airports: use ride apps or the official taxi rank.", "Card skimming at petrol stations and restaurants: keep your card in sight."],
  EG: ["Horse and camel rides at the pyramids that cost much more to get off: agree the full price first.", "\"Free\" gifts and papyrus or perfume shop visits that end in pressure to buy.", "Fake officials saying an area is closed and offering a paid shortcut."],
  MA: ["Self-appointed guides in the medina who demand money: politely say no, or book an official guide.", "\"That street is closed\" or \"the tannery is this way\": they lead you to shops that pay commission.", "Henna \"gifts\" that suddenly cost money."],
  NG: ["Fake airport touts offering to \"fast-track\" immigration for a fee.", "Unofficial money changers at the airport: change at banks or licensed bureaus."],
  GH: ["Unlicensed money changers offering better rates: use banks or licensed forex bureaus.", "Fake tour guides at Cape Coast and Elmina: book through the castle or a known operator."],
  SN: ["Persistent \"friends\" who walk with you and then ask for money or lead you to shops.", "Fake guides at Gorée Island: use the official ones at the pier."],
  TH: ["Tuk-tuk drivers offering cheap city tours that stop at gem and suit shops.", "\"The Grand Palace is closed today\": it isn't; go to the main gate.", "Jet ski operators who claim you damaged the ski: photograph it before you ride."],
  ID: ["Money changers in Bali who short-change you with sleight of hand: use bank-branded counters and count in front of them.", "Unofficial temple \"guides\" who demand fees."],
  VN: ["Taxis with fast meters: use Grab or reputable companies.", "Cyclo and motorbike rides where the price triples at the end: agree it first, in writing."],
  IN: ["\"Your hotel is closed\" or \"burned down\": go to the hotel yourself.", "Fake tourist offices near train stations selling expensive tickets."],
  AE: ["Luxury car rental deposits that are never returned: rent from known companies.", "Fake desert safari websites: book through your hotel or licensed operators."],
  TR: ["The shoe shiner who drops his brush, then charges for a shine after you pick it up.", "Friendly strangers inviting you to a bar in Istanbul, with a huge bill at the end."],
  FR: ["Petition clipboards and \"friendship bracelets\" near tourist sights: a distraction for pickpockets.", "The \"found\" gold ring trick: someone picks up a ring and offers to sell it to you."],
  IT: ["Costumed \"gladiators\" near the Colosseum who charge for photos.", "Friendship bracelets tied on your wrist, then a demand for money."],
  ES: ["Pickpockets on Las Ramblas and the metro in Barcelona: keep phones out of back pockets.", "Fake police asking to check your wallet: real officers won't."],
  GB: ["Unlicensed minicabs touting on the street: use black cabs or apps.", "Card machines in tourist shops set to charge in your home currency at a bad rate: always pay in pounds."],
  US: ["Fake ESTA websites that charge extra: only use esta.cbp.dhs.gov.", "Times Square costumed characters who demand tips for photos."],
  MX: ["Car rental quotes without compulsory insurance, then a much bigger bill at the desk.", "Fake police asking for on-the-spot fines."],
  BR: ["Beach theft in Rio: take only what you need to the beach.", "Unlicensed taxis at airports: use the official cooperatives or apps."],
  PE: ["Fake taxis in Lima and Cusco: use apps or call a company.", "Counterfeit notes given as change: check notes before you accept them."],
  CO: ["Drink spiking in bars: never leave a drink, and meet dates in public places.", "Fake police asking to check your money for counterfeits."],
  CN: ["\"Tea ceremony\" and art student invitations that end in a huge bill.", "Unlicensed taxis at airports and stations."],
  JP: ["Touts in Kabukicho and Roppongi leading you to bars with massive bills."],
  PH: ["Taxi drivers who \"forget\" the meter: use Grab.", "Fake friends who invite you home for a card game."],
  MY: ["Taxis without meters: use Grab."],
  GR: ["Bars in tourist areas with very expensive drinks: check prices first."],
  PT: ["Street sellers offering \"hashish\" in Lisbon that's actually bay leaves, and is illegal anyway."],
};

export const scamsFor = (code: string) => [...(SCAMS[code.toUpperCase()] ?? []), ...COMMON_SCAMS];
