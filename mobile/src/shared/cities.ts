// GENERATED from src/lib/cities.ts by scripts/sync-shared.js. Do not edit here.
// Cities people search for, and the country each is in. Visa rules are set per country, so picking
// "Paris" checks France. Africa first, then the most visited cities and islands elsewhere.
export const CITIES: [string, string][] = [
  // East Africa
  ["Nairobi", "KE"], ["Mombasa", "KE"], ["Kisumu", "KE"], ["Nakuru", "KE"], ["Eldoret", "KE"], ["Naivasha", "KE"], ["Nanyuki", "KE"], ["Diani", "KE"], ["Malindi", "KE"], ["Watamu", "KE"], ["Lamu", "KE"], ["Maasai Mara", "KE"], ["Kilifi", "KE"], ["Vipingo", "KE"], ["Nyali", "KE"], ["Shimoni", "KE"], ["Wasini", "KE"], ["Tsavo", "KE"], ["Amboseli", "KE"], ["Samburu", "KE"], ["Nyeri", "KE"], ["Thika", "KE"], ["Machakos", "KE"], ["Kericho", "KE"],
  ["Dar es Salaam", "TZ"], ["Zanzibar", "TZ"], ["Stone Town", "TZ"], ["Arusha", "TZ"], ["Moshi", "TZ"], ["Dodoma", "TZ"], ["Mwanza", "TZ"], ["Serengeti", "TZ"], ["Kilimanjaro", "TZ"],
  ["Kampala", "UG"], ["Entebbe", "UG"], ["Jinja", "UG"], ["Kigali", "RW"], ["Musanze", "RW"], ["Gisenyi", "RW"], ["Bujumbura", "BI"], ["Gitega", "BI"], ["Paje", "TZ"], ["Nungwi", "TZ"], ["Kendwa", "TZ"], ["Mafia Island", "TZ"], ["Pemba", "TZ"], ["Ngorongoro", "TZ"], ["Tanga", "TZ"], ["Bagamoyo", "TZ"],
  ["Addis Ababa", "ET"], ["Lalibela", "ET"], ["Gondar", "ET"], ["Bahir Dar", "ET"], ["Mogadishu", "SO"], ["Hargeisa", "SO"], ["Djibouti City", "DJ"], ["Asmara", "ER"], ["Juba", "SS"], ["Khartoum", "SD"],
  // Southern Africa
  ["Johannesburg", "ZA"], ["Cape Town", "ZA"], ["Durban", "ZA"], ["Pretoria", "ZA"], ["Port Elizabeth", "ZA"], ["Gqeberha", "ZA"], ["Stellenbosch", "ZA"], ["Kruger", "ZA"],
  ["Windhoek", "NA"], ["Swakopmund", "NA"], ["Gaborone", "BW"], ["Maun", "BW"], ["Harare", "ZW"], ["Victoria Falls", "ZW"], ["Bulawayo", "ZW"], ["Lusaka", "ZM"], ["Livingstone", "ZM"],
  ["Lilongwe", "MW"], ["Blantyre", "MW"], ["Maputo", "MZ"], ["Tofo", "MZ"], ["Maseru", "LS"], ["Mbabane", "SZ"], ["Luanda", "AO"],
  ["Antananarivo", "MG"], ["Nosy Be", "MG"], ["Port Louis", "MU"], ["Grand Baie", "MU"], ["Victoria", "SC"], ["Mahé", "SC"], ["Praslin", "SC"], ["Moroni", "KM"], ["Saint-Denis", "RE"],
  // West Africa
  ["Lagos", "NG"], ["Abuja", "NG"], ["Port Harcourt", "NG"], ["Ibadan", "NG"], ["Calabar", "NG"], ["Kano", "NG"], ["Enugu", "NG"],
  ["Accra", "GH"], ["Kumasi", "GH"], ["Cape Coast", "GH"], ["Takoradi", "GH"], ["Dakar", "SN"], ["Saint-Louis", "SN"], ["Saly", "SN"],
  ["Abidjan", "CI"], ["Yamoussoukro", "CI"], ["Assinie", "CI"], ["Lomé", "TG"], ["Cotonou", "BJ"], ["Ouidah", "BJ"], ["Ouagadougou", "BF"], ["Bamako", "ML"], ["Niamey", "NE"],
  ["Banjul", "GM"], ["Conakry", "GN"], ["Bissau", "GW"], ["Freetown", "SL"], ["Monrovia", "LR"], ["Nouakchott", "MR"], ["Praia", "CV"], ["Sal", "CV"], ["Mindelo", "CV"], ["Boa Vista", "CV"],
  // Central Africa
  ["Douala", "CM"], ["Yaoundé", "CM"], ["Kinshasa", "CD"], ["Lubumbashi", "CD"], ["Goma", "CD"], ["Brazzaville", "CG"], ["Libreville", "GA"], ["Malabo", "GQ"], ["Bangui", "CF"], ["N'Djamena", "TD"], ["São Tomé", "ST"],
  // North Africa
  ["Cairo", "EG"], ["Alexandria", "EG"], ["Luxor", "EG"], ["Aswan", "EG"], ["Sharm El Sheikh", "EG"], ["Hurghada", "EG"], ["Dahab", "EG"], ["Giza", "EG"],
  ["Marrakech", "MA"], ["Marrakesh", "MA"], ["Casablanca", "MA"], ["Fes", "MA"], ["Rabat", "MA"], ["Tangier", "MA"], ["Chefchaouen", "MA"], ["Essaouira", "MA"], ["Agadir", "MA"],
  ["Tunis", "TN"], ["Djerba", "TN"], ["Sousse", "TN"], ["Algiers", "DZ"], ["Oran", "DZ"], ["Tripoli", "LY"],
  // Middle East
  ["Dubai", "AE"], ["Abu Dhabi", "AE"], ["Sharjah", "AE"], ["Doha", "QA"], ["Riyadh", "SA"], ["Jeddah", "SA"], ["Mecca", "SA"], ["Medina", "SA"], ["AlUla", "SA"], ["Muscat", "OM"], ["Manama", "BH"], ["Kuwait City", "KW"],
  ["Amman", "JO"], ["Petra", "JO"], ["Beirut", "LB"], ["Tel Aviv", "IL"], ["Jerusalem", "IL"], ["Istanbul", "TR"], ["Antalya", "TR"], ["Cappadocia", "TR"], ["Ankara", "TR"], ["Bodrum", "TR"],
  // Asia
  ["Bangkok", "TH"], ["Phuket", "TH"], ["Chiang Mai", "TH"], ["Krabi", "TH"], ["Koh Samui", "TH"], ["Pattaya", "TH"], ["Bali", "ID"], ["Jakarta", "ID"], ["Ubud", "ID"], ["Lombok", "ID"], ["Yogyakarta", "ID"],
  ["Kuala Lumpur", "MY"], ["Penang", "MY"], ["Langkawi", "MY"], ["Singapore", "SG"], ["Manila", "PH"], ["Cebu", "PH"], ["Boracay", "PH"], ["Palawan", "PH"], ["El Nido", "PH"],
  ["Hanoi", "VN"], ["Ho Chi Minh City", "VN"], ["Saigon", "VN"], ["Da Nang", "VN"], ["Hoi An", "VN"], ["Ha Long", "VN"], ["Phnom Penh", "KH"], ["Siem Reap", "KH"], ["Vientiane", "LA"], ["Luang Prabang", "LA"],
  ["Tokyo", "JP"], ["Kyoto", "JP"], ["Osaka", "JP"], ["Hokkaido", "JP"], ["Seoul", "KR"], ["Busan", "KR"], ["Jeju", "KR"], ["Beijing", "CN"], ["Shanghai", "CN"], ["Guangzhou", "CN"], ["Shenzhen", "CN"], ["Hong Kong", "HK"], ["Macau", "MO"], ["Taipei", "TW"],
  ["Delhi", "IN"], ["New Delhi", "IN"], ["Mumbai", "IN"], ["Goa", "IN"], ["Jaipur", "IN"], ["Bangalore", "IN"], ["Bengaluru", "IN"], ["Chennai", "IN"], ["Kerala", "IN"], ["Agra", "IN"],
  ["Colombo", "LK"], ["Kandy", "LK"], ["Galle", "LK"], ["Malé", "MV"], ["Maldives", "MV"], ["Kathmandu", "NP"], ["Pokhara", "NP"], ["Dhaka", "BD"], ["Karachi", "PK"], ["Lahore", "PK"], ["Islamabad", "PK"],
  // Europe
  ["London", "GB"], ["Manchester", "GB"], ["Edinburgh", "GB"], ["Birmingham", "GB"], ["Dublin", "IE"], ["Paris", "FR"], ["Nice", "FR"], ["Lyon", "FR"], ["Marseille", "FR"],
  ["Madrid", "ES"], ["Barcelona", "ES"], ["Seville", "ES"], ["Ibiza", "ES"], ["Mallorca", "ES"], ["Malaga", "ES"], ["Tenerife", "ES"], ["Lisbon", "PT"], ["Porto", "PT"], ["Algarve", "PT"], ["Madeira", "PT"],
  ["Rome", "IT"], ["Milan", "IT"], ["Venice", "IT"], ["Florence", "IT"], ["Naples", "IT"], ["Amalfi", "IT"], ["Sicily", "IT"], ["Athens", "GR"], ["Santorini", "GR"], ["Mykonos", "GR"], ["Crete", "GR"],
  ["Berlin", "DE"], ["Munich", "DE"], ["Frankfurt", "DE"], ["Hamburg", "DE"], ["Amsterdam", "NL"], ["Rotterdam", "NL"], ["Brussels", "BE"], ["Zurich", "CH"], ["Geneva", "CH"], ["Vienna", "AT"],
  ["Prague", "CZ"], ["Budapest", "HU"], ["Warsaw", "PL"], ["Krakow", "PL"], ["Copenhagen", "DK"], ["Stockholm", "SE"], ["Oslo", "NO"], ["Helsinki", "FI"], ["Reykjavik", "IS"], ["Tallinn", "EE"], ["Riga", "LV"],
  ["Dubrovnik", "HR"], ["Split", "HR"], ["Zagreb", "HR"], ["Valletta", "MT"], ["Malta", "MT"], ["Moscow", "RU"], ["Kyiv", "UA"], ["Tbilisi", "GE"], ["Baku", "AZ"], ["Yerevan", "AM"],
  // Americas
  ["New York", "US"], ["Los Angeles", "US"], ["Miami", "US"], ["Las Vegas", "US"], ["Atlanta", "US"], ["Houston", "US"], ["Chicago", "US"], ["Washington DC", "US"], ["San Francisco", "US"], ["Orlando", "US"], ["Hawaii", "US"],
  ["Toronto", "CA"], ["Vancouver", "CA"], ["Montreal", "CA"], ["Calgary", "CA"], ["Mexico City", "MX"], ["Cancún", "MX"], ["Tulum", "MX"], ["Playa del Carmen", "MX"],
  ["Havana", "CU"], ["Kingston", "JM"], ["Montego Bay", "JM"], ["Punta Cana", "DO"], ["Santo Domingo", "DO"], ["Nassau", "BS"], ["Bridgetown", "BB"], ["Port of Spain", "TT"], ["Aruba", "AW"], ["Curaçao", "CW"], ["Turks and Caicos", "TC"],
  ["Rio de Janeiro", "BR"], ["São Paulo", "BR"], ["Salvador", "BR"], ["Buenos Aires", "AR"], ["Patagonia", "AR"], ["Lima", "PE"], ["Cusco", "PE"], ["Machu Picchu", "PE"], ["Bogotá", "CO"], ["Cartagena", "CO"], ["Medellín", "CO"],
  ["Santiago", "CL"], ["Quito", "EC"], ["Galápagos", "EC"], ["La Paz", "BO"], ["Montevideo", "UY"], ["San José", "CR"], ["Panama City", "PA"],
  // Oceania
  ["Sydney", "AU"], ["Melbourne", "AU"], ["Brisbane", "AU"], ["Perth", "AU"], ["Gold Coast", "AU"], ["Auckland", "NZ"], ["Queenstown", "NZ"], ["Wellington", "NZ"], ["Nadi", "FJ"], ["Fiji", "FJ"], ["Bora Bora", "PF"], ["Tahiti", "PF"],
];

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
/** Cities whose name matches the search, best matches first. */
export function searchCities(q: string, limit = 8): { city: string; code: string }[] {
  const s = norm(q.trim());
  if (s.length < 2) return [];
  return CITIES.filter(([c]) => norm(c).includes(s))
    .sort(([a], [b]) => Number(!norm(b).startsWith(s)) - Number(!norm(a).startsWith(s)) || a.length - b.length)
    .slice(0, limit).map(([city, code]) => ({ city, code }));
}
