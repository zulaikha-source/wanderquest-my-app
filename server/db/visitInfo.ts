/**
 * Real-world "Plan your visit" info for every seeded attraction.
 *
 * Researched in December 2026 from official sites (Tourism Malaysia, Sabah Parks,
 * BOH, Penang Hill Corporation, etc.) plus recent travel guides. Hours and fees
 * change, so the UI always shows the "checked on" date and asks visitors to
 * confirm on the official site before travelling. Admins can edit every field.
 */
export interface VisitInfoSeed {
  openingHours: string;
  entryFee: string;
  gettingThere: string;
  bestTime: string;
  officialUrl: string | null;
}

export const VISIT_INFO_CHECKED_AT = '2026-12-25';

export const VISIT_INFO: Record<string, VisitInfoSeed> = {
  // ---------------- George Town, Penang ----------------
  'Kek Lok Si Pagoda': {
    openingHours: 'Daily, about 8:30am – 5:30pm (be out by 6pm).',
    entryFee: 'Temple grounds free. Small fees for the pagoda (about RM2) and the inclined lift (about RM3 each way).',
    gettingThere: 'Rapid Penang bus to Air Itam, then a short uphill walk. Grab from George Town is about 20 minutes.',
    bestTime: 'Weekday mornings for cooler air; Chinese New Year evenings for the lantern lights.',
    officialUrl: null,
  },
  'Penang Hill Funicular': {
    openingHours: 'Trains about 6:30am – 11pm (last train down from the upper station). Closed some days for twice-yearly maintenance.',
    entryFee: 'Return funicular ticket; MyKad holders pay a lower local rate. Check current fares on the official site.',
    gettingThere: 'Rapid Penang bus 204 to the Lower Station in Air Itam, or Grab from George Town.',
    bestTime: 'Early morning for clear views, or after 6pm for the sunset and city lights.',
    officialUrl: 'https://www.penanghill.gov.my',
  },
  'Armenian Street & Peranakan Shophouses': {
    openingHours: 'Street open all day. Most shops and cafés about 10am – 6pm; Pinang Peranakan Mansion about 9:30am – 5pm.',
    entryFee: 'Walking the street is free. Pinang Peranakan Mansion charges an entry fee (about RM20–25 for adults).',
    gettingThere: 'Free CAT shuttle bus around the George Town heritage zone, or walk from Weld Quay.',
    bestTime: 'Before 10am for mural photos without crowds.',
    officialUrl: null,
  },

  // ---------------- Melaka ----------------
  'A Famosa (Porta de Santiago)': {
    openingHours: 'Open 24 hours (outdoor ruin).',
    entryFee: 'Free.',
    gettingThere: 'Walk from Dutch Square (about 5 minutes) — it sits at the foot of St. Paul\'s Hill.',
    bestTime: 'Early morning or late afternoon to avoid the midday heat.',
    officialUrl: null,
  },
  'Christ Church & Dutch Square': {
    openingHours: 'Square open all day. Christ Church about 9am – 4:30pm Mon–Sat (Sunday for services). Stadthuys museum about 9am – 5pm.',
    entryFee: 'Square and church free. Stadthuys museum complex about RM3–12.',
    gettingThere: 'Heart of Melaka town; Panorama Melaka bus or Grab from Melaka Sentral (about 15 minutes).',
    bestTime: 'Morning for photos; evening when the trishaws light up.',
    officialUrl: null,
  },
  'Jonker Walk Heritage Street': {
    openingHours: 'Street open daily. Night market on Fridays, Saturdays and Sundays, roughly 6pm – midnight.',
    entryFee: 'Free.',
    gettingThere: 'Cross the bridge from Dutch Square — about a 3-minute walk.',
    bestTime: 'Friday to Sunday evenings for the night market food stalls.',
    officialUrl: null,
  },

  // ---------------- Kuala Lumpur ----------------
  'Petronas Twin Towers': {
    openingHours: 'Skybridge & Observation Deck about 9am – 9pm with timed entry slots.',
    entryFee: 'Paid timed ticket. International adults roughly RM130+; MyKad holders get a much lower local rate (about RM40+). Book online.',
    gettingThere: 'LRT Kelana Jaya Line to KLCC station, which connects straight into Suria KLCC.',
    bestTime: 'Book the first morning slot, then come back after dark for the KLCC Park fountain show.',
    officialUrl: 'https://www.petronastwintowers.com.my',
  },
  'Merdeka Square & Sultan Abdul Samad Building': {
    openingHours: 'Open 24 hours (public square).',
    entryFee: 'Free.',
    gettingThere: 'LRT to Masjid Jamek station, then a 5–10 minute walk.',
    bestTime: 'Evening when the building is lit up, or around 31 August for National Day.',
    officialUrl: null,
  },
  'Batu Caves': {
    openingHours: 'Daily, about 6am – 9pm.',
    entryFee: 'Main Temple Cave is free. Some side caves charge a small fee.',
    gettingThere: 'KTM Komuter from KL Sentral to Batu Caves station (end of the line).',
    bestTime: 'Early morning before the heat. Cover shoulders and knees (sarongs can be rented). Thaipusam is very crowded.',
    officialUrl: null,
  },

  // ---------------- Langkawi ----------------
  'Langkawi Sky Bridge': {
    openingHours: 'SkyCab about 9:30am – 6pm. Closes in bad weather and for yearly maintenance.',
    entryFee: 'SkyCab packages from about RM85 (international adult); lower MyKad rates. Sky Bridge may be an add-on.',
    gettingThere: 'Oriental Village, Burau Bay — about 30 minutes by car or Grab from Pantai Cenang.',
    bestTime: 'Go early in the morning before clouds roll in over Mat Cincang.',
    officialUrl: 'https://www.panoramalangkawi.com',
  },
  'Pantai Cenang': {
    openingHours: 'Public beach, open all day.',
    entryFee: 'Free. Water sports and beach bars are paid.',
    gettingThere: 'About 10 minutes by car or Grab from Langkawi International Airport.',
    bestTime: 'Sunset. November to April is the drier season on the west coast.',
    officialUrl: null,
  },
  'Kilim Geoforest Park': {
    openingHours: 'Boat tours leave Kilim Jetty roughly 9am – 5pm.',
    entryFee: 'Pay for the boat tour (shared or private, 1–4 hours). Prices vary by operator and boat size.',
    gettingThere: 'Kilim Jetty in the north-east, about 30–40 minutes by car from Kuah or Pantai Cenang.',
    bestTime: 'Morning, and check the tide — at low tide some boats can pass through the caves.',
    officialUrl: null,
  },

  // ---------------- Ipoh ----------------
  'Ipoh Old Town & Concubine Lane': {
    openingHours: 'Lane is open all day. Stalls and shops mostly about 10am – 6pm.',
    entryFee: 'Free.',
    gettingThere: 'Walk from Ipoh railway station (about 10 minutes). Grab from Amanjaya bus terminal is about RM12–20.',
    bestTime: 'Weekday mornings; weekends are lively but crowded.',
    officialUrl: null,
  },
  "Kellie's Castle": {
    openingHours: 'Daily. Day hours about 9am – 6pm; night visits added in 2026 (about 9:30am – 10pm, last entry 9:30pm).',
    entryFee: 'Malaysians about RM5 adult / RM3 child; international about RM10 adult / RM8 child.',
    gettingThere: 'Jalan Gopeng, Batu Gajah — about 30 minutes\' drive from Ipoh town.',
    bestTime: 'Late afternoon for golden light on the brick walls.',
    officialUrl: 'https://malaysia.travel/explore/kellie-s-castle',
  },
  'Kek Lok Tong Cave Temple': {
    openingHours: 'Daily, about 7am – 5:30pm (some guides list until 7pm).',
    entryFee: 'Free (donations welcome). Small charges for pedal boats and bicycles in the garden.',
    gettingThere: 'About 20 minutes by Grab from Ipoh Old Town (no direct public bus). Free parking.',
    bestTime: 'Morning, before the garden gets hot.',
    officialUrl: null,
  },

  // ---------------- Cameron Highlands ----------------
  'Tea Plantation': {
    openingHours: 'BOH Sungei Palas: Tuesday – Sunday, 8:30am – 4:30pm. Closed Mondays (except some public and school holidays).',
    entryFee: 'Free entry. Tea and cakes at the café are paid.',
    gettingThere: 'Narrow road up from Brinchang town — Grab, taxi or a tour; parking is limited at weekends.',
    bestTime: 'Weekday mornings when the valley is misty and quiet.',
    officialUrl: 'https://bohtea.com/visit-our-tea-gardens/',
  },
  'Mossy Forest': {
    openingHours: 'About 9am – 4pm (weather permitting).',
    entryFee: 'About RM30 adult / RM15 child (since 2019). Guided tours often exclude this fee.',
    gettingThere: 'Steep single-lane road up Gunung Brinchang — most visitors join a 4x4 tour from Tanah Rata or Brinchang.',
    bestTime: 'Early morning for thick mist. Bring a jacket and grippy shoes — the boardwalk is wet.',
    officialUrl: null,
  },
  'Strawberry Farm': {
    openingHours: 'Big Red Strawberry Farm about 8:30am – 6pm daily.',
    entryFee: 'Free entry. Strawberry picking is paid by weight.',
    gettingThere: 'Jalan Kaktus, Brinchang — a few minutes from Brinchang town, free parking.',
    bestTime: 'Weekdays; weekends and school holidays bring heavy traffic.',
    officialUrl: null,
  },

  // ---------------- Kuala Terengganu ----------------
  'Crystal Mosque': {
    openingHours: 'Visitors welcome daily outside prayer times (roughly 9am – 6pm).',
    entryFee: 'Free. Non-Muslim visitors borrow a robe and headscarf at the entrance.',
    gettingThere: 'Taman Tamadun Islam on Pulau Wan Man, about 2.5 km from the town centre — taxi or Grab.',
    bestTime: 'Sunset and after dark, when the glass and steel reflect the lights on the river.',
    officialUrl: 'https://malaysia.travel/explore/taman-tamadun-islam',
  },
  'Pasar Payang': {
    openingHours: 'About 8am – 6pm. The new Pasar Payang building opened in August 2024.',
    entryFee: 'Free.',
    gettingThere: 'On the riverfront in central Kuala Terengganu, next to the Chinatown area.',
    bestTime: 'Morning, when the food and keropok stalls are freshest.',
    officialUrl: null,
  },
  'Redang Island': {
    openingHours: 'Resorts and ferries run about March – October. Most close in the November – February monsoon.',
    entryFee: 'Marine park conservation fee (about RM30 international adult, lower for Malaysians), plus ferry from Merang or Shahbandar jetty.',
    gettingThere: 'Ferry from Merang Jetty or Shahbandar Jetty (Kuala Terengganu). Most resorts arrange transfers.',
    bestTime: 'May – August for the calmest seas and clearest water.',
    officialUrl: 'https://malaysia.travel/explore/redang-island',
  },

  // ---------------- Kota Kinabalu ----------------
  'Mount Kinabalu': {
    openingHours: 'Kinabalu Park HQ open daily. Climbs need a booked slot; from 8 Jan 2027 the climb package is a 3-day itinerary.',
    entryFee: 'Park conservation fee about RM10 (Malaysian adult) / RM50 (international adult). Climbing permit, guide and hut stay are extra.',
    gettingThere: 'About 2 hours by road from Kota Kinabalu to Kinabalu Park HQ (Ranau road).',
    bestTime: 'March – September tends to be drier. Book climb slots months ahead.',
    officialUrl: 'https://www.sabahparks.org.my/kinabalu-park',
  },
  'Tunku Abdul Rahman Park': {
    openingHours: 'Boats about 8am – 4pm daily (last return boat around 4pm).',
    entryFee: 'Sabah Parks conservation fee about RM8 (Malaysian adult) / RM25 (international adult), plus the boat ticket.',
    gettingThere: 'Boats now leave from the South Jetty behind Jesselton Quay (moved from Jesselton Point on 1 March 2026).',
    bestTime: 'Leave early in the morning when the sea is calmest.',
    officialUrl: 'https://jesseltonpoint.com.my/schedule/',
  },
  'Gaya Street Sunday Market': {
    openingHours: 'Sundays only, about 6:30am – 1pm.',
    entryFee: 'Free.',
    gettingThere: 'Jalan Gaya in central Kota Kinabalu — walkable from most city hotels.',
    bestTime: 'Arrive before 8am to beat the heat and the crowds.',
    officialUrl: null,
  },

  // ---------------- Kuching ----------------
  'Kuching Waterfront': {
    openingHours: 'Promenade open all day.',
    entryFee: 'Free. The traditional sampan river crossing costs a small fare (about RM1).',
    gettingThere: 'Central Kuching — walk from most city hotels.',
    bestTime: 'Evening for the sunset, the river cruise and the musical fountain.',
    officialUrl: null,
  },
  'Sarawak Cultural Village': {
    openingHours: 'Daily, 9am – 5pm. The cultural dance show runs about 45 minutes.',
    entryFee: 'Paid entry ticket (check the official site for current prices).',
    gettingThere: 'At the foot of Mount Santubong, about 35–45 minutes by car or shuttle from Kuching.',
    bestTime: 'Arrive in the morning so you have time to visit every longhouse before the show.',
    officialUrl: 'https://scv.com.my',
  },
  'Semenggoh Wildlife Centre': {
    openingHours: 'Open daily except over lunch. Orangutan feeding sessions in the morning and afternoon.',
    entryFee: 'Small entrance fee.',
    gettingThere: 'About 24 km (30 minutes) south of Kuching on the Borneo Highland road.',
    bestTime: 'Arrive 20–30 minutes before a feeding session. Sightings are not guaranteed — the orangutans are semi-wild.',
    officialUrl: null,
  },
};
