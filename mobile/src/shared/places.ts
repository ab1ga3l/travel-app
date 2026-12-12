// GENERATED from src/lib/places.ts by scripts/sync-shared.js. Do not edit here.
// Local guides: real, named places for the most popular destinations, used to build specific plans
// (where to eat, what to see and do, where to shop) even when Aviora is offline.
// Long-running, well-known places only. Opening hours and prices change: every item links to Google Maps.

export type Spot = [name: string, area: string, tip: string];
export interface Guide { country: string; eat: Spot[]; see: Spot[]; do: Spot[]; shop: Spot[]; night?: Spot[] }

export const GUIDES: Record<string, Guide> = {
  zanzibar: {
    country: "TZ",
    eat: [
      ["Forodhani Gardens night market", "Stone Town waterfront", "Zanzibar pizza, seafood skewers and sugarcane juice from sunset"],
      ["Lukmaan Restaurant", "Stone Town", "Local favourite for a Swahili lunch: biryani, curries, fresh juice"],
      ["Emerson Spice Tea House", "Stone Town rooftop", "Sunset set dinner over the rooftops; book ahead"],
      ["The Rock Restaurant", "Michamvi Pingwe", "Seafood on a rock in the sea; walk at low tide, boat at high tide. Book ahead"],
      ["Mercury's", "Stone Town waterfront", "Sundowners and seafood by the beach where dhows come in"],
    ],
    see: [
      ["Stone Town walking tour", "Stone Town", "Carved doors, the Old Fort and narrow alleys; take a licensed guide"],
      ["Old Slave Market and Anglican Cathedral", "Mkunazini, Stone Town", "A moving memorial on the site of the last slave market"],
      ["Jozani Chwaka Bay National Park", "Central Zanzibar", "Red colobus monkeys and a mangrove boardwalk"],
      ["Prison Island (Changuu)", "20 minutes by boat from Stone Town", "Giant tortoises and snorkelling"],
    ],
    do: [
      ["Spice farm tour", "Kizimbani, outside Stone Town", "Taste cloves, nutmeg and vanilla where they grow"],
      ["Snorkelling at Mnemba Atoll", "Boats from Nungwi or Matemwe", "Turtles and dolphins; go early when the sea is calm"],
      ["Nakupenda sandbank trip", "Boat from Stone Town", "A strip of white sand, seafood lunch and swimming"],
      ["Sunset dhow cruise", "From Stone Town", "Traditional sailing boat at golden hour"],
      ["Kitesurfing lesson", "Paje", "Flat, shallow lagoon that's ideal for beginners"],
      ["Sunset at Kendwa beach", "Kendwa / Nungwi", "Swim at any tide; one of the island's best sunsets"],
    ],
    shop: [
      ["Gizenga and Hurumzi streets", "Stone Town", "Kangas, kikoys, carvings and paintings; bargain kindly"],
      ["Darajani Market", "Stone Town", "Spices to take home, fruit and the busy local market"],
      ["Memories of Zanzibar", "Kenyatta Road, Stone Town", "Fixed-price jewellery, fabrics and crafts"],
    ],
    night: [["Kendwa Rocks", "Kendwa", "Beach bar with the famous monthly full-moon party"]],
  },
  nairobi: {
    country: "KE",
    eat: [
      ["Carnivore", "Langata", "Famous for nyama choma and grilled meats on swords"],
      ["Mama Oliech", "Kilimani", "Fried tilapia with ugali; a Nairobi institution"],
      ["Kosewe Ranalo Foods", "CBD", "Busy local spot for fish, ugali and sukuma"],
      ["Talisman", "Karen", "Garden restaurant for a long lunch"],
      ["Java House", "All over the city", "Kenyan coffee and breakfast"],
    ],
    see: [
      ["Sheldrick Wildlife Trust elephant orphanage", "Nairobi National Park edge", "Baby elephants' feeding hour late morning; book online first"],
      ["Giraffe Centre", "Langata", "Feed Rothschild giraffes from a raised platform"],
      ["Nairobi National Park game drive", "Langata", "Lions and rhinos with skyscrapers behind; go at sunrise"],
      ["Karen Blixen Museum", "Karen", "The farmhouse from Out of Africa"],
      ["Nairobi National Museum", "Museum Hill", "History, culture and art in one place"],
    ],
    do: [
      ["Karura Forest", "Muthaiga", "Walk or cycle to the waterfall and caves"],
      ["Ngong Hills hike", "Ngong", "Ridge walk with views of the Rift Valley; go with a guide"],
      ["Bomas of Kenya", "Langata", "Traditional dances from across Kenya in the afternoon"],
    ],
    shop: [
      ["Maasai Market", "Changes location by day", "Beadwork, baskets and kikoys; check where it is that day"],
      ["Kazuri Beads", "Karen", "Handmade ceramic jewellery; watch the women who make it"],
    ],
    night: [["Westlands", "Westlands", "Nairobi's nightlife strip: rooftops, live music and clubs"]],
  },
  mombasa: {
    country: "KE",
    eat: [
      ["Tamarind Mombasa", "Nyali, on Tudor Creek", "Seafood with creek views; also does dhow dinner cruises"],
      ["Old Town street food", "Old Town", "Mahamri, bhajia and viazi karai from the stalls"],
      ["Barka Restaurant", "Old Town", "Simple Swahili dishes: pilau, biryani, fish"],
    ],
    see: [
      ["Fort Jesus", "Old Town", "16th-century Portuguese fort and museum (UNESCO)"],
      ["Old Town walking tour", "Old Town", "Carved doors, mosques and the old port"],
      ["Haller Park", "Bamburi", "Giraffes, hippos and tortoises in a restored quarry"],
    ],
    do: [
      ["Mombasa Marine National Park", "Nyali / Bamburi", "Glass-bottom boat and snorkelling"],
      ["Nyali Beach", "Nyali", "Swim and relax; watch the tides"],
    ],
    shop: [
      ["Biashara Street", "Mombasa Island", "Kangas and kikoys by the metre"],
      ["Bombolulu Workshops", "Bombolulu", "Crafts made by artisans with disabilities"],
    ],
  },
  diani: {
    country: "KE",
    eat: [
      ["Ali Barbour's Cave Restaurant", "Diani Beach Road", "Dinner inside a coral cave, open to the stars; book ahead"],
      ["Nomad Beach Bar & Restaurant", "Diani Beach", "Lunch with your feet in the sand"],
      ["Sails Beach Bar", "Diani Beach", "Seafood and cocktails on the beach"],
    ],
    see: [
      ["Colobus Conservation", "Diani Beach Road", "Guided walk to see the rare Angolan colobus"],
      ["Kaya Kinondo sacred forest", "South of Diani", "Guided walk through a Digo sacred forest"],
      ["Shimba Hills National Reserve", "Inland from Diani", "Sable antelope, elephants and Sheldrick Falls"],
    ],
    do: [
      ["Kisite-Mpunguti dhow and snorkel trip", "From Shimoni", "Dolphins, reef snorkelling and lunch on Wasini Island"],
      ["Kitesurfing lesson", "Galu / Diani", "Steady winds most of the year"],
      ["Skydive Diani", "Diani airstrip", "Jump over the coastline; book ahead"],
    ],
    shop: [["Beach curio stalls", "Diani Beach Road", "Carvings and kikoys; agree prices first"]],
  },
  malindi: {
    country: "KE",
    eat: [
      ["Old Man and the Sea", "Malindi seafront", "Fresh seafood in an old Swahili house"],
      ["Baby Marrow", "Malindi", "Italian food in a garden; Malindi has a big Italian scene"],
      ["Malindi gelato and pizza spots", "Town centre", "Proper Italian gelato after the beach"],
    ],
    see: [
      ["Vasco da Gama Pillar", "Malindi seafront", "Navigation cross from 1498 with ocean views"],
      ["Gede Ruins", "Between Malindi and Watamu", "13th-century Swahili town in the forest"],
      ["Marafa Depression (Hell's Kitchen)", "40 km inland", "Red and orange canyon; go for sunset"],
    ],
    do: [
      ["Malindi Marine National Park", "Casuarina Point", "Glass-bottom boat and snorkelling over the reef"],
      ["Sabaki River mouth", "North of town", "Birdwatching at the estuary"],
      ["Deep-sea fishing trip", "Malindi harbour", "Half or full day with local skippers"],
    ],
    shop: [["Malindi handicraft market", "Town centre", "Carvings, kikoys and baskets"]],
  },
  watamu: {
    country: "KE",
    eat: [
      ["Papa Remo Beach", "Watamu beach", "Italian seafood on the sand"],
      ["The Crab Shack", "Dabaso, Mida Creek", "Crab and sunset on a boardwalk in the mangroves; community run"],
      ["Hemingways Watamu", "Watamu beach", "Sundowners on the terrace"],
      ["Ocean Sports", "Watamu beach", "Beachfront lunch and the Sunday curry buffet"],
      ["Pilipan Restaurant", "Watamu, by Mida Creek", "Indian and Thai food on a deck over the creek"],
    ],
    see: [
      ["Watamu Marine National Park", "Watamu", "Snorkel with turtles and reef fish at low tide"],
      ["Local Ocean Conservation", "Watamu", "Sea turtle rescue centre; visits support the work"],
      ["Arabuko Sokoke Forest", "Gede", "Rare birds and elephant shrews on a guided walk"],
    ],
    do: [
      ["Mida Creek canoe at sunset", "Mida Creek", "Paddle through mangroves with local guides"],
      ["Bio-Ken Snake Farm", "Watamu", "Snake research centre with guided tours"],
      ["Kitesurfing", "Watamu beach", "Lessons for beginners in season"],
    ],
    shop: [["Watamu village shops", "Watamu village", "Kikoys, beach wear and local crafts"]],
  },
  lamu: {
    country: "KE",
    eat: [
      ["Peponi Hotel", "Shela", "Sundowners and seafood on the terrace"],
      ["Bush Gardens", "Lamu seafront", "Grilled fish and fresh juices"],
      ["Street food on the seafront", "Lamu town", "Mandazi, samosas and chai in the evening"],
    ],
    see: [
      ["Lamu Old Town", "Lamu", "UNESCO Swahili town with no cars, only donkeys"],
      ["Lamu Fort and Museum", "Lamu town", "Swahili history and culture"],
      ["Donkey Sanctuary", "Lamu town", "Free, and a sweet stop"],
    ],
    do: [
      ["Sunset dhow sail", "From Lamu town", "Fish, sail and watch the sun go down"],
      ["Shela beach", "Shela", "Miles of empty sand dunes and beach"],
      ["Takwa Ruins by dhow", "Manda Island", "Ruined Swahili town, reached by boat"],
    ],
    shop: [["Old Town carvers and silversmiths", "Lamu Old Town", "Carved Lamu furniture and silver jewellery"]],
  },
  naivasha: {
    country: "KE",
    eat: [
      ["Lake Naivasha Country Club", "Moi South Lake Road", "Lunch on the lawns by the lake"],
      ["Roadside nyama choma", "Naivasha town", "Grilled goat with kachumbari"],
    ],
    see: [
      ["Crescent Island walking safari", "Boat across the lake", "Walk among giraffes, zebras and wildebeest"],
      ["Crater Lake Sanctuary", "West of the lake", "Green crater lake with flamingos"],
    ],
    do: [
      ["Hell's Gate National Park by bike", "South of the lake", "Cycle past zebras, then hike the gorge with a guide"],
      ["Boat ride to see hippos", "Lake Naivasha", "Hippos and fish eagles, early morning"],
    ],
    shop: [["Naivasha town market", "Naivasha", "Fresh produce and local snacks"]],
  },
  "cape town": {
    country: "ZA",
    eat: [
      ["Neighbourgoods Market", "Old Biscuit Mill, Woodstock", "Saturday food market; go before lunchtime"],
      ["Mzansi Restaurant", "Langa", "Home-cooked African buffet with live music; book ahead"],
      ["Gatsby at Miriam's Kitchen", "Athlone", "The famous Cape Town gatsby sandwich"],
      ["V&A Food Market", "V&A Waterfront", "Lots of choice in one hall"],
      ["Kloof Street restaurants", "Gardens", "A strip of good restaurants and bars"],
    ],
    see: [
      ["Table Mountain", "City Bowl", "Cable car or hike Platteklip Gorge; check the wind first"],
      ["Robben Island", "Ferry from the V&A Waterfront", "Tour led by former political prisoners; book ahead"],
      ["Bo-Kaap", "Below Signal Hill", "Colourful houses and Cape Malay history"],
      ["Boulders Beach penguins", "Simon's Town", "African penguins on the beach"],
      ["Kirstenbosch Gardens", "Newlands", "Botanical gardens and the canopy walkway"],
    ],
    do: [
      ["Lion's Head hike", "Signal Hill", "Go for sunrise or sunset"],
      ["Chapman's Peak and Cape Point drive", "Peninsula", "One of the world's great coastal drives"],
      ["Wine tram or tastings", "Franschhoek / Stellenbosch", "Hop-on wine estates; don't drive"],
      ["Sunset at Camps Bay", "Camps Bay", "Beach, palms and the Twelve Apostles"],
    ],
    shop: [
      ["Greenmarket Square", "City centre", "African crafts and souvenirs"],
      ["The Watershed", "V&A Waterfront", "Local designers, art and fashion"],
    ],
    night: [["Long Street", "City centre", "Bars and clubs; go with friends and use ride apps"]],
  },
  accra: {
    country: "GH",
    eat: [
      ["Buka", "Osu", "West African dishes: jollof, banku and tilapia"],
      ["Papaye", "Osu", "Grilled chicken and fried rice, a local favourite"],
      ["Chop bars", "All over town", "Fufu with light soup; ask locals for their favourite"],
      ["Skybar 25", "Ridge", "Rooftop drinks with city views"],
    ],
    see: [
      ["Kwame Nkrumah Memorial Park", "Central Accra", "Ghana's first president and independence history"],
      ["Jamestown", "Old Accra", "Lighthouse, boxing gyms and street art; take a local guide"],
      ["W.E.B. Du Bois Centre", "Cantonments", "Home and resting place of the Pan-Africanist"],
      ["Independence Square and Black Star Gate", "Osu", "Huge square on the sea"],
    ],
    do: [
      ["Labadi Beach", "Labadi", "Weekend drumming, horse rides and beach bars"],
      ["Cape Coast and Elmina castles day trip", "Central Region", "Moving history of the slave trade; leave early"],
      ["Kakum National Park canopy walk", "Near Cape Coast", "Rope bridges through the rainforest canopy"],
      ["Aburi Botanical Gardens", "Aburi hills", "Cool air and views over Accra"],
    ],
    shop: [
      ["Makola Market", "Central Accra", "Busy market for fabrics and everything else"],
      ["Arts Centre (Centre for National Culture)", "High Street", "Kente, carvings and drums; bargain"],
    ],
    night: [["Oxford Street", "Osu", "Bars, food spots and nightlife"]],
  },
  lagos: {
    country: "NG",
    eat: [
      ["Terra Kulture", "Victoria Island", "Nigerian food, art and theatre in one place"],
      ["Yellow Chilli", "Victoria Island / Ikeja", "Classic Nigerian dishes, done well"],
      ["Amala Shitta", "Surulere", "Famous amala with ewedu and gbegiri"],
      ["Nok by Alara", "Victoria Island", "Modern African food in a design space"],
    ],
    see: [
      ["Lekki Conservation Centre", "Lekki", "Africa's longest canopy walkway; go early"],
      ["Nike Art Gallery", "Lekki", "Five floors of Nigerian art"],
      ["Freedom Park", "Lagos Island", "Former colonial prison turned culture park with live music"],
    ],
    do: [
      ["Tarkwa Bay beach", "Boat from Lagos", "Calm beach reached by boat"],
      ["The New Afrika Shrine", "Ikeja", "Live Afrobeat where Fela's legacy lives on"],
      ["Landmark Beach", "Victoria Island", "Beach clubs and food"],
    ],
    shop: [
      ["Lekki Arts and Crafts Market", "Lekki", "Fabrics, carvings and beads; bargain"],
      ["Alara", "Victoria Island", "Concept store for African designers"],
    ],
  },
  kigali: {
    country: "RW",
    eat: [
      ["Heaven Restaurant", "Kiyovu", "Terrace dining with city views"],
      ["Repub Lounge", "Kimihurura", "Rwandan dishes and brochettes"],
      ["Question Coffee", "Gishushu", "Rwandan coffee, roasted by women farmers' cooperatives"],
      ["Brochettes and fries", "Anywhere", "Rwanda's favourite street-style meal"],
    ],
    see: [
      ["Kigali Genocide Memorial", "Gisozi", "Essential, moving visit; allow 2 hours"],
      ["Inema Arts Center", "Kacyiru", "Contemporary Rwandan art"],
      ["Nyamirambo walking tour", "Nyamirambo", "Led by the Nyamirambo Women's Center"],
    ],
    do: [
      ["Kimironko Market tailor", "Kimironko", "Pick African fabric and get clothes made in a day or two"],
      ["Day trip to Lake Kivu", "Rubavu (Gisenyi)", "Beaches and sunsets, about 3 hours away"],
      ["Gorilla trek", "Volcanoes National Park", "Permits sell out: book months ahead"],
    ],
    shop: [
      ["Kimironko Market", "Kimironko", "Fabrics, baskets and fresh produce"],
      ["Caplaki craft village", "Kiyovu", "Agaseke baskets, carvings and jewellery"],
    ],
  },
  marrakech: {
    country: "MA",
    eat: [
      ["Jemaa el-Fnaa food stalls", "Medina", "Grilled meats, snail soup and orange juice from dusk"],
      ["Café des Épices", "Rahba Kedima", "Rooftop lunch over the spice square"],
      ["Nomad", "Medina", "Modern Moroccan with a rooftop"],
      ["Le Jardin", "Medina", "Lunch in a leafy riad courtyard"],
    ],
    see: [
      ["Jardin Majorelle and the YSL Museum", "Guéliz", "Cobalt-blue garden; book a time slot"],
      ["Bahia Palace", "Medina", "Painted ceilings and tiled courtyards"],
      ["Ben Youssef Madrasa", "Medina", "Stunning carved courtyard"],
      ["Saadian Tombs", "Kasbah", "Ornate royal tombs"],
    ],
    do: [
      ["Hammam and massage", "Medina", "A traditional steam bath and scrub"],
      ["Agafay desert sunset and dinner", "40 minutes out of town", "Camel ride, stars and dinner in the stony desert"],
      ["Atlas Mountains day trip", "Ourika Valley / Imlil", "Berber villages and waterfalls"],
      ["Moroccan cooking class", "Medina", "Shop the market, then cook tagine"],
    ],
    shop: [
      ["The souks", "Medina", "Leather, lamps, rugs and spices; bargain with a smile"],
      ["Ensemble Artisanal", "Avenue Mohammed V", "Fixed prices, good for checking what things cost"],
    ],
  },
  cairo: {
    country: "EG",
    eat: [
      ["Koshary Abou Tarek", "Downtown", "The famous koshary, cheap and filling"],
      ["Abou El Sid", "Zamalek", "Classic Egyptian dishes in a old-style setting"],
      ["El Fishawy café", "Khan el-Khalili", "Tea and shisha in a 200-year-old café"],
      ["Felfela", "Downtown", "Ful, ta'meya and Egyptian breakfasts"],
    ],
    see: [
      ["Pyramids of Giza and the Sphinx", "Giza", "Go at opening time to beat the heat and crowds"],
      ["Grand Egyptian Museum", "Near Giza", "Tutankhamun's treasures; book online"],
      ["Islamic Cairo and Al-Azhar Park", "Old Cairo", "Mosques, minarets and a park with views"],
      ["Coptic Cairo", "Old Cairo", "The Hanging Church and old Christian quarter"],
    ],
    do: [
      ["Felucca on the Nile at sunset", "Corniche", "An hour on a traditional sailboat"],
      ["Sound and light show", "Giza pyramids", "Evening show at the pyramids"],
    ],
    shop: [["Khan el-Khalili bazaar", "Old Cairo", "Lamps, spices and perfume; bargain hard"]],
  },
  dubai: {
    country: "AE",
    eat: [
      ["Ravi Restaurant", "Satwa", "Legendary cheap Pakistani curries"],
      ["Al Ustad Special Kebab", "Bur Dubai", "Old-school Iranian kebabs since the 1970s"],
      ["Arabian Tea House", "Al Fahidi", "Emirati breakfast in a courtyard"],
    ],
    see: [
      ["Burj Khalifa At the Top", "Downtown", "Book a sunset slot online"],
      ["Dubai Fountain show", "Dubai Mall", "Free, every 30 minutes in the evening"],
      ["Al Fahidi Historical District", "Bur Dubai", "Wind towers and old Dubai"],
      ["Museum of the Future", "Sheikh Zayed Road", "Book tickets in advance"],
    ],
    do: [
      ["Abra across Dubai Creek", "Bur Dubai to Deira", "1-dirham boat ride to the souks"],
      ["Desert safari", "Outside the city", "Dune drive, camels and a desert dinner"],
      ["JBR Beach", "Dubai Marina", "Beach walk with cafés"],
    ],
    shop: [
      ["Gold Souk and Spice Souk", "Deira", "Bargain for spices; gold is sold by weight"],
      ["Dubai Mall", "Downtown", "Everything, plus the aquarium"],
    ],
  },
  "dar es salaam": {
    country: "TZ",
    eat: [
      ["Samaki Samaki", "Masaki / city centre", "Seafood and grills, lively at night"],
      ["Mama's chips mayai", "Street stalls", "Chips omelette, the classic Tanzanian snack"],
      ["The Slipway", "Msasani", "Waterfront restaurants and sunset"],
    ],
    see: [
      ["National Museum", "City centre", "Tanzanian history and early human fossils"],
      ["Kivukoni fish market", "Kivukoni", "Lively morning fish auctions"],
    ],
    do: [
      ["Bongoyo Island", "Boat from The Slipway", "Beach and snorkelling day trip"],
      ["Coco Beach", "Msasani", "Local beach scene, especially at weekends"],
    ],
    shop: [
      ["Kariakoo Market", "Kariakoo", "Huge market for everything; keep valuables close"],
      ["Mwenge Carvers' Market", "Mwenge", "Makonde carvings and Tingatinga paintings"],
    ],
  },
  arusha: {
    country: "TZ",
    eat: [
      ["Fifi's", "Arusha town", "Café for breakfast and lunch"],
      ["Local nyama choma spots", "Arusha town", "Grilled meat with ndizi"],
    ],
    see: [
      ["Arusha National Park", "Near town", "Giraffes, colobus monkeys and canoeing on the lakes"],
      ["Ngorongoro Crater day trip", "3 hours away", "Big Five in a volcanic crater; leave very early"],
    ],
    do: [
      ["Materuni waterfalls and coffee tour", "Near Moshi", "Hike to the falls, then roast your own coffee"],
      ["Chemka (Kikuletwa) hot springs", "Between Arusha and Moshi", "Clear turquoise pool under fig trees"],
      ["Tarangire safari", "2 hours away", "Elephants and baobabs, great in the dry season"],
    ],
    shop: [["Maasai Market and Curio Market", "Arusha town", "Beadwork and Tanzanite (buy only from certified dealers)"]],
  },
  "addis ababa": {
    country: "ET",
    eat: [
      ["Yod Abyssinia", "Bole", "Ethiopian dinner with traditional music and dance"],
      ["Tomoca Coffee", "Piassa", "Historic coffee house since 1953"],
      ["Kategna", "Bole", "Ethiopian dishes done well: try kitfo and tibs"],
    ],
    see: [
      ["National Museum of Ethiopia", "Arat Kilo", "Home of Lucy, our 3.2-million-year-old ancestor"],
      ["Holy Trinity Cathedral", "Arat Kilo", "Haile Selassie's resting place"],
      ["Entoto Park", "Entoto hills", "Views over the city and forest walks"],
    ],
    do: [
      ["Coffee ceremony", "Anywhere", "Roasted, ground and brewed in front of you"],
      ["Merkato walk with a guide", "Merkato", "One of Africa's largest open markets"],
    ],
    shop: [["Shiro Meda market", "Shiro Meda", "Handwoven scarves and traditional dresses"]],
  },
  kampala: {
    country: "UG",
    eat: [
      ["Rolex stalls", "All over town", "Chapati rolled with eggs: Uganda's famous street food"],
      ["Endiro Coffee", "Kisementi / Kansanga", "Ugandan coffee and brunch"],
    ],
    see: [
      ["Uganda National Mosque (Gaddafi Mosque)", "Old Kampala", "Climb the minaret for views over the seven hills"],
      ["Kasubi Tombs", "Kasubi", "Royal tombs of the Buganda kings (UNESCO)"],
      ["Ndere Cultural Centre", "Ntinda", "Evening show of dances from across Uganda"],
    ],
    do: [
      ["White-water rafting on the Nile", "Jinja", "Day trip from Kampala"],
      ["Source of the Nile boat trip", "Jinja", "Where the Nile leaves Lake Victoria"],
    ],
    shop: [["Owino (St. Balikuddembe) Market", "City centre", "Huge market for everything; go with a local"]],
  },
  "victoria falls": {
    country: "ZW",
    eat: [
      ["The Lookout Café", "Batoka Gorge edge", "Lunch over the gorge and bridge"],
      ["The Boma", "Victoria Falls town", "Dinner with drumming and local dishes"],
    ],
    see: [
      ["Victoria Falls rainforest walk", "Victoria Falls National Park", "Bring a raincoat in high water (Feb–Jun)"],
      ["Victoria Falls Bridge", "Border with Zambia", "Walk the bridge for views of the gorge"],
    ],
    do: [
      ["Sunset cruise on the Zambezi", "Upper Zambezi", "Hippos, elephants and a big sunset"],
      ["Devil's Pool", "Zambian side", "Swim at the edge of the falls in low water (Aug–Jan); book ahead"],
      ["Bungee or gorge swing", "Victoria Falls Bridge", "For thrill seekers"],
    ],
    shop: [["Elephant's Walk", "Victoria Falls town", "Local art and crafts"]],
  },
  dakar: {
    country: "SN",
    eat: [
      ["Thiéboudienne at a local restaurant", "Plateau / Medina", "Senegal's national dish of fish and rice, at lunchtime"],
      ["Soumbédioune fish market", "Soumbédioune", "Pick fresh fish and have it grilled"],
    ],
    see: [
      ["Gorée Island", "Ferry from Dakar port", "UNESCO island and the House of Slaves"],
      ["African Renaissance Monument", "Ouakam", "Huge statue with views over Dakar"],
      ["Village des Arts", "Near the airport road", "Artists' studios you can visit"],
    ],
    do: [
      ["Lac Rose (Lake Retba)", "1 hour from Dakar", "Pink lake and salt harvesters"],
      ["Surfing at Yoff or Ngor", "North Dakar", "Lessons for beginners"],
      ["Île de Ngor", "Short boat from Ngor", "Small island with beaches and cafés"],
    ],
    shop: [["Marché Kermel", "Plateau", "Crafts, fabrics and fresh produce"]],
  },
  bujumbura: {
    country: "BI",
    eat: [
      ["Cercle Nautique", "Lake Tanganyika shore", "Lakeside dinner; watch for hippos at dusk"],
      ["Brochettes and Primus at a local bar", "Rohero / Kinindo", "Burundi's classic night out: goat brochettes and a cold Primus"],
      ["Mukeke (Lake Tanganyika fish)", "Lakeside restaurants", "The local fish, grilled or fried; ask for it with rice or ndagala"],
    ],
    see: [
      ["Musée Vivant", "Rohero", "Small live museum with a traditional royal compound"],
      ["Livingstone–Stanley Monument", "Mugere, 12 km south", "Where the explorers stopped in 1871; views over the lake"],
      ["Gishora Drum Sanctuary", "Near Gitega", "The royal drummers of Burundi (UNESCO); call ahead for a show"],
    ],
    do: [
      ["Beach afternoon at Saga Plage", "Lake Tanganyika", "Sand, lake swims and beach bars"],
      ["Rusizi National Park boat trip", "Rusizi delta", "Hippos, crocodiles and birds where the river meets the lake"],
      ["Source of the Nile at Rutovu", "Bururi province", "The southernmost source of the Nile, marked by a pyramid; a day trip"],
    ],
    shop: [["Woven baskets and drums at city-centre craft stalls", "Centre-ville", "Ask for Burundian baskets and small Gitega drums"]],
  },
  kinshasa: {
    country: "CD",
    eat: [
      ["Liboke de poisson at a nganda", "Matonge / Bandal", "Fish steamed in banana leaves at a local eatery"],
      ["Pondu and grilled fish", "Any busy nganda", "Cassava leaves with fish or chicken: a Kinshasa staple"],
    ],
    see: [
      ["Lola ya Bonobo sanctuary", "Mont Ngafula", "The world's only bonobo sanctuary; book a visit"],
      ["Musée National de la RDC", "Boulevard du Triomphe", "Congo's national museum, opened in 2019"],
      ["Académie des Beaux-Arts", "Gombe", "Art school with sculpture garden and working artists"],
    ],
    do: [
      ["Rumba night in Matonge", "Matonge", "Congolese rumba (UNESCO heritage) played live"],
      ["Sunset on the Congo River", "Gombe riverside", "Watch the sun go down over Brazzaville across the river"],
    ],
    shop: [["Grand Marché (Marché Central)", "Gombe", "Kinshasa's huge central market: wax prints and more; go with a local"]],
  },
  johannesburg: {
    country: "ZA",
    eat: [
      ["Sakhumzi Restaurant", "Vilakazi Street, Soweto", "Township buffet next to Mandela House"],
      ["Marble", "Rosebank", "Fire-grilled food with views over the city"],
      ["Chaf Pozi", "Orlando Towers, Soweto", "Shisa nyama under the painted towers"],
    ],
    see: [
      ["Apartheid Museum", "Gold Reef City", "Allow 2 to 3 hours"],
      ["Constitution Hill", "Braamfontein", "Old prison, now the Constitutional Court"],
      ["Mandela House", "Vilakazi Street, Soweto", "Nelson Mandela's home, now a museum"],
      ["Cradle of Humankind", "Maropeng, 1 hour away", "Sterkfontein Caves and fossil finds"],
    ],
    do: [
      ["Soweto bicycle tour", "Soweto", "See Soweto by bike with a local guide"],
      ["Maboneng street art walk", "Maboneng", "Murals, galleries and rooftop bars"],
    ],
    shop: [
      ["Neighbourgoods Market", "Braamfontein", "Saturday food and design market"],
      ["Rosebank Sunday Market", "Rosebank Mall rooftop", "Crafts, art and food on Sundays"],
    ],
    night: [["Kitcheners Carvery Bar", "Braamfontein", "Old-school bar with DJs at night"]],
  },
  mauritius: {
    country: "MU",
    eat: [
      ["Dholl puri from a Port Louis street stall", "Port Louis", "Mauritius's favourite snack: flatbread with curries"],
      ["Chez Tante Athalie", "Pamplemousses", "Creole home cooking among old cars"],
      ["Le Chamarel Restaurant", "Chamarel", "Lunch with views down to the west coast"],
    ],
    see: [
      ["Aapravasi Ghat", "Port Louis", "UNESCO site where indentured workers arrived"],
      ["Chamarel Seven Coloured Earth", "Chamarel", "Dunes in seven colours, plus a waterfall"],
      ["Sir Seewoosagur Ramgoolam Botanical Garden", "Pamplemousses", "Giant water lilies"],
    ],
    do: [
      ["Catamaran to Île aux Cerfs", "East coast", "A day of lagoons, snorkelling and a beach barbecue"],
      ["Hike Le Morne Brabant", "Le Morne", "UNESCO mountain; start early with a guide"],
      ["Black River Gorges National Park hike", "South-west", "Forest trails and viewpoints"],
    ],
    shop: [
      ["Port Louis Central Market", "Port Louis", "Spices, fruit, tea and vanilla"],
      ["Caudan Craft Market", "Le Caudan Waterfront", "Local crafts and model ships"],
    ],
    night: [["Grand Baie bars", "Grand Baie", "The island's main night-out strip"]],
  },
  seychelles: {
    country: "SC",
    eat: [
      ["Marie Antoinette", "Victoria, Mahé", "Classic Creole set menu in an old colonial house"],
      ["Takeaway Creole lunch box", "Anywhere", "Fish curry, rice and salad: cheap and very local"],
    ],
    see: [
      ["Anse Source d'Argent", "La Digue", "The famous granite-boulder beach; go at low tide"],
      ["Vallée de Mai", "Praslin", "UNESCO forest of coco de mer palms"],
      ["Anse Lazio", "Praslin", "One of the world's best beaches"],
    ],
    do: [
      ["Snorkel Sainte Anne Marine Park", "Off Mahé", "Glass-bottom boat and snorkelling"],
      ["Copolia trail hike", "Morne Seychellois, Mahé", "Short hike with huge views"],
      ["Cycle around La Digue", "La Digue", "Rent a bike: there are almost no cars"],
    ],
    shop: [["Sir Selwyn Selwyn-Clarke Market", "Victoria, Mahé", "Spices, fish and souvenirs"]],
  },
  istanbul: {
    country: "TR",
    eat: [
      ["Karaköy Lokantası", "Karaköy", "Classic Turkish dishes at lunch"],
      ["Çiya Sofrası", "Kadıköy", "Regional Anatolian food on the Asian side"],
      ["Balık ekmek by the Galata Bridge", "Eminönü", "Grilled fish sandwich by the water"],
    ],
    see: [
      ["Hagia Sophia", "Sultanahmet", "Go early to skip the queue"],
      ["Topkapı Palace", "Sultanahmet", "Allow half a day, including the Harem"],
      ["Basilica Cistern", "Sultanahmet", "Underground hall of columns"],
    ],
    do: [
      ["Bosphorus ferry ride", "Eminönü to Kadıköy", "The cheapest, best boat trip in the city"],
      ["Hammam at Kılıç Ali Paşa", "Tophane", "A restored 16th-century bath"],
    ],
    shop: [
      ["Grand Bazaar", "Beyazıt", "Lamps, rugs, ceramics; bargain with a smile"],
      ["Spice Bazaar", "Eminönü", "Turkish delight, spices and tea"],
    ],
  },
  london: {
    country: "GB",
    eat: [
      ["Dishoom", "Covent Garden / Shoreditch", "Bombay café food; queue or book"],
      ["Borough Market", "London Bridge", "Food stalls for lunch"],
      ["Brick Lane bagels (Beigel Bake)", "Brick Lane", "Salt beef bagel, open 24 hours"],
    ],
    see: [
      ["British Museum", "Bloomsbury", "Free; pick two or three galleries"],
      ["Tower of London", "Tower Hill", "Crown Jewels; book ahead"],
      ["Sky Garden", "City of London", "Free city views; book a slot"],
    ],
    do: [
      ["Walk the South Bank", "Westminster to Tower Bridge", "Big Ben, the London Eye and Tate Modern on the way"],
      ["A West End show", "Theatreland", "Same-day tickets at the TKTS booth"],
    ],
    shop: [["Peckham and Brixton markets", "South London", "African and Caribbean food, fabric and music"]],
  },
  paris: {
    country: "FR",
    eat: [
      ["Bouillon Chartier", "Grands Boulevards", "Classic French food at low prices"],
      ["L'As du Fallafel", "Le Marais", "The famous falafel on Rue des Rosiers"],
      ["Café de Flore", "Saint-Germain", "Coffee at the famous café"],
    ],
    see: [
      ["Louvre Museum", "1st arrondissement", "Book a time slot online"],
      ["Sacré-Cœur and Montmartre", "18th arrondissement", "Views over Paris and artists' square"],
      ["Eiffel Tower", "Champ de Mars", "Best at night when it sparkles on the hour"],
    ],
    do: [
      ["Seine river cruise", "Pont de l'Alma", "One hour on the river, at sunset if you can"],
      ["Picnic at Canal Saint-Martin", "10th arrondissement", "Where locals sit out on summer evenings"],
    ],
    shop: [["Château Rouge market streets", "Goutte d'Or, 18th", "Paris's African quarter: fabrics, spices and food"]],
  },

};

/** Town names (and areas) that map to a guide. */
const ALIASES: Record<string, string> = {
  "stone town": "zanzibar", nungwi: "zanzibar", kendwa: "zanzibar", paje: "zanzibar", jambiani: "zanzibar", matemwe: "zanzibar", michamvi: "zanzibar",
  "diani beach": "diani", ukunda: "diani", shimoni: "diani", nyali: "mombasa", giza: "cairo",
  stellenbosch: "cape town", franschhoek: "cape town", jinja: "kampala", moshi: "arusha", kilimanjaro: "arusha", ngorongoro: "arusha", serengeti: "arusha",
  livingstone: "victoria falls", "gisenyi": "kigali", musanze: "kigali",
  soweto: "johannesburg", joburg: "johannesburg", "port louis": "mauritius", "grand baie": "mauritius", "le morne": "mauritius",
  mahe: "seychelles", "mahé": "seychelles", praslin: "seychelles", "la digue": "seychelles", "victoria, seychelles": "seychelles",
  gitega: "bujumbura", kinshasa: "kinshasa",
};
/** The town a country-only trip starts from. */
const DEFAULT_TOWN: Record<string, string> = {
  KE: "nairobi", TZ: "zanzibar", ZA: "cape town", GH: "accra", NG: "lagos", RW: "kigali", MA: "marrakech", EG: "cairo", AE: "dubai",
  ET: "addis ababa", UG: "kampala", ZW: "victoria falls", SN: "dakar", BI: "bujumbura", CD: "kinshasa", MU: "mauritius",
  SC: "seychelles", TR: "istanbul", GB: "london", FR: "paris", ZM: "victoria falls",
};

/** A place to stay: [name, area, tier, about USD a night for a room, tip]. */
export type StaySpot = [name: string, area: string, tier: StayTier, usd: number, tip: string];
export type StayTier = "budget" | "mid" | "luxury";

/** Restaurants in the guides above that are a dress-up, special-night price. */
const FINE = new Set(["Emerson Spice Tea House", "The Rock Restaurant", "Talisman", "Carnivore", "Tamarind Mombasa", "Ali Barbour's Cave Restaurant",
  "Hemingways Watamu", "Peponi Hotel", "Skybar 25", "Nok by Alara", "Heaven Restaurant", "Abou El Sid", "The Boma", "Marble", "Le Chamarel Restaurant", "Marie Antoinette"]);

/** Extra special-night restaurants, and places to stay with a rough nightly price (it changes: always check). */
const MORE: Record<string, { fine?: Spot[]; stay?: StaySpot[] }> = {
  zanzibar: { stay: [
    ["Lost & Found Hostel", "Stone Town", "budget", 25, "Social hostel in the old town"],
    ["Tembo House Hotel", "Stone Town seafront", "mid", 110, "On the beach in Stone Town, with a pool"],
    ["Emerson Spice Hotel", "Stone Town", "mid", 180, "Restored merchant's house with the famous rooftop"],
    ["Park Hyatt Zanzibar", "Stone Town seafront", "luxury", 380, "Infinity pool over the Indian Ocean"],
    ["Zuri Zanzibar", "Kendwa", "luxury", 550, "Bungalows on one of the island's best beaches"],
  ] },
  nairobi: {
    fine: [["Cultiva Farm", "Karen", "Farm-to-table dinner in a garden; book ahead"]],
    stay: [
      ["Wildebeest Eco Camp", "Langata", "budget", 45, "Tents and rooms in a garden, close to the national park"],
      ["Ibis Styles Nairobi Westlands", "Westlands", "mid", 85, "Simple and central, near restaurants and bars"],
      ["Tribe Hotel", "Village Market, Gigiri", "mid", 190, "Design hotel with a big heated pool"],
      ["Hemingways Nairobi", "Karen", "luxury", 550, "Colonial-style suites with Ngong Hills views"],
      ["Giraffe Manor", "Langata", "luxury", 1500, "Giraffes at breakfast; book many months ahead"],
    ],
  },
  mombasa: { stay: [
    ["Tamarind Village", "Nyali", "mid", 90, "Apartments over Tudor Creek, next to Tamarind restaurant"],
    ["Voyager Beach Resort", "Nyali", "mid", 150, "Family resort, all meals included"],
    ["Sarova Whitesands Beach Resort", "Bamburi", "mid", 160, "Big beach resort with several pools"],
  ] },
  diani: { stay: [
    ["Diani Backpackers", "Diani", "budget", 25, "Hostel a short walk from the beach"],
    ["The Sands at Nomad", "Diani Beach", "mid", 200, "Beach cottages next to Nomad restaurant"],
    ["Leopard Beach Resort", "Diani Beach", "mid", 220, "Beach resort with a spa"],
    ["Almanara Luxury Villas", "Diani Beach", "luxury", 450, "Private villas with your own staff"],
  ] },
  malindi: { stay: [["Driftwood Beach Club", "Silversands", "mid", 110, "Relaxed beach club with a pool"]] },
  watamu: { stay: [
    ["Turtle Bay Beach Club", "Watamu bay", "mid", 160, "All meals included, right on the bay"],
    ["Hemingways Watamu", "Watamu beach", "luxury", 320, "Ocean-view rooms and big-game fishing"],
    ["Medina Palms", "Watamu", "luxury", 380, "Pool villas and suites"],
  ] },
  lamu: { stay: [
    ["Lamu House", "Lamu old town", "mid", 150, "Swahili-style rooms with plunge pools"],
    ["Peponi Hotel", "Shela", "luxury", 300, "The classic hotel on Shela beach"],
  ] },
  naivasha: { stay: [
    ["Camp Carnelley's", "Lake Naivasha", "budget", 40, "Bandas and camping by the lake"],
    ["Lake Naivasha Country Club", "Lake Naivasha", "mid", 150, "Old lodge with lawns down to the lake"],
  ] },
  "cape town": {
    fine: [["The Pot Luck Club", "Old Biscuit Mill, Woodstock", "Small plates with city views; book weeks ahead"], ["La Colombe", "Constantia", "Famous tasting menu; book well ahead"]],
    stay: [
      ["Once in Cape Town", "Gardens", "budget", 35, "Popular hostel on Kloof Street"],
      ["Protea Hotel Fire & Ice", "Gardens", "mid", 110, "Fun hotel close to Kloof Street"],
      ["One&Only Cape Town", "V&A Waterfront", "luxury", 650, "Island suites with Table Mountain views"],
    ],
  },
  accra: { stay: [
    ["Labadi Beach Hotel", "Labadi", "mid", 220, "Beachfront hotel with gardens"],
    ["Villa Monticello", "Airport Residential", "luxury", 250, "Boutique hotel"],
    ["Kempinski Hotel Gold Coast City", "Ministries", "luxury", 330, "Accra's grandest hotel"],
  ] },
  lagos: { stay: [
    ["Radisson Blu Anchorage Hotel", "Victoria Island", "mid", 200, "Lagoon views"],
    ["The George", "Ikoyi", "luxury", 260, "Boutique hotel in Ikoyi"],
    ["Eko Hotel & Suites", "Victoria Island", "luxury", 280, "Big hotel by the ocean"],
  ] },
  kigali: { stay: [
    ["Hotel des Mille Collines", "Kiyovu", "mid", 170, "The famous hotel, with a pool and views"],
    ["Kigali Marriott Hotel", "Kiyovu", "luxury", 250, "Big pool, central"],
    ["The Retreat by Heaven", "Kiyovu", "luxury", 350, "Small eco-luxury hotel"],
  ] },
  marrakech: {
    fine: [["Al Fassia", "Gueliz", "Moroccan feast run by women; book ahead"], ["La Mamounia", "Medina edge", "Dress up for dinner at the palace hotel"]],
    stay: [
      ["Riad Yasmine", "Medina", "mid", 140, "The famous green-tiled pool"],
      ["La Mamounia", "Medina edge", "luxury", 750, "Legendary palace hotel and gardens"],
    ],
  },
  cairo: { stay: [
    ["Steigenberger Hotel El Tahrir", "Downtown", "mid", 100, "Next to Tahrir Square and the old museum"],
    ["Marriott Mena House", "Giza", "luxury", 250, "Pyramid views from the pool"],
  ] },
  dubai: {
    fine: [["At.mosphere", "Burj Khalifa, level 122", "Dinner high above the city; dress up"], ["Al Mahara", "Burj Al Arab", "Seafood beside a giant aquarium"]],
    stay: [
      ["Rove Downtown", "Downtown", "mid", 120, "Good-value hotel near the Burj Khalifa"],
      ["Atlantis The Palm", "Palm Jumeirah", "luxury", 500, "Waterpark and aquarium included"],
    ],
  },
  "dar es salaam": { stay: [
    ["Slipway Hotel", "Msasani", "mid", 120, "Ocean sunsets, shops and restaurants downstairs"],
    ["Hyatt Regency Dar es Salaam, The Kilimanjaro", "Kivukoni", "luxury", 220, "Rooftop pool over the harbour"],
  ] },
  arusha: { stay: [
    ["Kibo Palace Hotel", "Arusha centre", "mid", 130, "Central, good for safari starts"],
    ["Gran Melia Arusha", "Arusha", "luxury", 250, "Views of Mount Meru"],
    ["Arusha Coffee Lodge", "Burka coffee estate", "luxury", 350, "Plantation houses on a coffee farm"],
  ] },
  "addis ababa": { stay: [
    ["Hyatt Regency Addis Ababa", "Meskel Square", "luxury", 230, "Central and modern"],
    ["Sheraton Addis", "Addis Ababa", "luxury", 280, "Big gardens and pools"],
  ] },
  kampala: { stay: [
    ["Speke Resort Munyonyo", "Munyonyo", "mid", 160, "On the shore of Lake Victoria"],
    ["Kampala Serena Hotel", "City centre", "luxury", 250, "Garden hotel in the middle of town"],
  ] },
  "victoria falls": { stay: [
    ["Shoestring Backpackers", "Victoria Falls town", "budget", 20, "Hostel with a pool bar"],
    ["Ilala Lodge", "Victoria Falls town", "mid", 350, "Walk to the falls"],
    ["The Victoria Falls Hotel", "Victoria Falls", "luxury", 450, "Historic hotel with views of the bridge"],
  ] },
  dakar: { stay: [
    ["Radisson Blu Hotel Dakar Sea Plaza", "Corniche", "mid", 200, "Pool over the ocean"],
    ["Terrou-Bi", "Corniche", "luxury", 250, "Beach, pool and casino on the Corniche"],
  ] },
  bujumbura: { stay: [["Hotel Club du Lac Tanganyika", "Lake shore", "mid", 120, "Pool and beach on the lake"]] },
  kinshasa: { stay: [
    ["Pullman Kinshasa Grand Hotel", "Gombe", "luxury", 250, "Pool and gardens in the centre"],
    ["Fleuve Congo Hotel", "Gombe", "luxury", 300, "Rooms looking over the Congo River"],
  ] },
  johannesburg: { stay: [
    ["Curiocity Hostel", "Maboneng", "budget", 25, "Hostel in the arts district"],
    ["Radisson RED Hotel Rosebank", "Rosebank", "mid", 110, "Rooftop bar, close to the Gautrain"],
    ["The Saxon", "Sandhurst", "luxury", 500, "Where Mandela finished his memoir"],
  ] },
  mauritius: { stay: [
    ["Veranda Grand Baie", "Grand Baie", "mid", 180, "Walk to Grand Baie's restaurants"],
    ["LUX* Grand Gaube", "Grand Gaube", "luxury", 400, "Two beaches and great food"],
  ] },
  seychelles: { stay: [
    ["Coral Strand Hotel", "Beau Vallon, Mahé", "mid", 250, "On Beau Vallon beach"],
    ["Constance Ephelia", "Mahé", "luxury", 600, "Huge resort between two beaches"],
  ] },
  istanbul: { stay: [
    ["Sirkeci Mansion", "Sultanahmet", "mid", 150, "Walk to Hagia Sophia"],
    ["Pera Palace Hotel", "Beyoğlu", "luxury", 300, "The grand old hotel of Istanbul"],
  ] },
  london: {
    fine: [["Sketch", "Mayfair", "Afternoon tea or dinner in the pink room"]],
    stay: [
      ["Generator London", "King's Cross", "budget", 45, "Big, social hostel"],
      ["The Hoxton, Shoreditch", "Shoreditch", "mid", 220, "Stylish rooms near Brick Lane"],
      ["The Savoy", "Strand", "luxury", 750, "London's classic grand hotel"],
    ],
  },
  paris: {
    fine: [["Le Train Bleu", "Gare de Lyon", "Belle Époque dining room"]],
    stay: [
      ["Generator Paris", "10th arrondissement", "budget", 50, "Hostel with a rooftop bar"],
      ["Hôtel des Grands Boulevards", "2nd arrondissement", "mid", 280, "Boutique hotel with a rooftop"],
      ["Le Bristol Paris", "8th arrondissement", "luxury", 1500, "Palace hotel with a rooftop pool"],
    ],
  },
};

/** Food delivery apps that work in each country (apps come and go: check it works where you stay). */
const DELIVERY: Record<string, string[]> = {
  KE: ["Glovo"], NG: ["Chowdeck", "Glovo"], GH: ["Glovo", "Bolt Food"], ZA: ["Uber Eats", "Mr D"], EG: ["Talabat"], AE: ["Talabat", "Deliveroo"],
  MA: ["Glovo"], UG: ["Glovo"], RW: ["Vuba Vuba"], ET: ["Deliver Addis"], CI: ["Glovo"], GB: ["Deliveroo", "Uber Eats", "Just Eat"],
  FR: ["Uber Eats", "Deliveroo"], TR: ["Yemeksepeti", "Getir"],
};
export const deliveryApps = (country: string) => DELIVERY[country.toUpperCase()] ?? [];

export interface FullGuide extends Guide { key: string; local: Spot[]; fancy: Spot[]; stays: StaySpot[] }

export function guideFor(place: string): FullGuide | undefined {
  const k0 = place.trim().toLowerCase();
  const key = GUIDES[k0] ? k0 : ALIASES[k0];
  const g = key ? GUIDES[key] : undefined;
  if (!g || !key) return undefined;
  const more = MORE[key] ?? {};
  const local = g.eat.filter((x) => !FINE.has(x[0]));
  return { ...g, key, local: local.length ? local : g.eat, fancy: [...g.eat.filter((x) => FINE.has(x[0])), ...(more.fine ?? [])], stays: more.stay ?? [] };
}
export const defaultTown = (country: string) => DEFAULT_TOWN[country.toUpperCase()];
/** A Google Maps search for a place, so people can check it, its reviews and opening hours. */
export const mapsLink = (name: string, area: string, country: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([name, area, country].filter(Boolean).join(", "))}`;
/** Short videos of a place on TikTok. */
export const tiktokLink = (name: string, area: string) => `https://www.tiktok.com/search?q=${encodeURIComponent([name, area].filter(Boolean).join(" "))}`;
/** Reviews of a place on Tripadvisor. */
export const reviewsLink = (name: string, area: string) => `https://www.tripadvisor.com/Search?q=${encodeURIComponent([name, area].filter(Boolean).join(" "))}`;
