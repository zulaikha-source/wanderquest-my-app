export type LandmarkId =
  | 'petronas-towers'
  | 'merdeka-square'
  | 'batu-caves'
  | 'a-famosa'
  | 'christ-church'
  | 'penang-shophouses'
  | 'kek-lok-si'
  | 'penang-hill';

export type RegionName = 'Kuala Lumpur' | 'Selangor' | 'Melaka' | 'Penang';

export interface TriviaQuestion {
  id: string;
  prompt: string;
  choices: string[];
  correctIndex: number;
  kancilHint: string;
  funFact: string;
}

export interface LandmarkStop {
  id: LandmarkId;
  order: number;
  name: string;
  region: RegionName;
  tagline: string;
  story: string;
  badgeTitle: string;
  xpReward: number;
  coinReward: number;
  mapX: number;
  mapY: number;
  awningVariant: 'teal' | 'orange' | 'jungle';
  questions: TriviaQuestion[];
}

export type SouvenirId =
  | 'batik-scarf'
  | 'kaya-picnic'
  | 'nyonya-tiffin'
  | 'wau-kite'
  | 'teh-tarik'
  | 'rattan-hat';

export interface SouvenirItem {
  id: SouvenirId;
  name: string;
  origin: string;
  description: string;
  price: number;
  awningVariant: 'teal' | 'orange' | 'jungle';
}

export interface SwatchOption {
  label: string;
  hex: string;
}

export const HAT_SWATCHES: SwatchOption[] = [
  { label: 'Warm Gold', hex: '#e8a317' },
  { label: 'Jungle Leaf', hex: '#2f8f4e' },
  { label: 'Sunset Coral', hex: '#e2552d' },
  { label: 'Straits Teal', hex: '#0f7c8c' },
  { label: 'Cream Straw', hex: '#e9d8b4' },
];

export const SHIRT_SWATCHES: SwatchOption[] = [
  { label: 'Straits Teal', hex: '#0f7c8c' },
  { label: 'Sunset Orange', hex: '#e2552d' },
  { label: 'Jungle Green', hex: '#2f8f4e' },
  { label: 'Sky Breeze', hex: '#5bb4e5' },
  { label: 'Warm Gold', hex: '#e8a317' },
];

export const LANDMARK_STOPS: LandmarkStop[] = [
  {
    id: 'penang-hill',
    order: 1,
    name: 'Penang Hill Funicular',
    region: 'Penang',
    tagline: 'Breezy mountaintop railway above the clouds',
    story:
      'All aboard the bright-red funicular carriage! Climbing steep emerald rainforest slopes since 1923, the train brings travellers up to crisp highland breezes and sweeping island views.',
    badgeTitle: 'Cloud Climber',
    xpReward: 80,
    coinReward: 45,
    mapX: 16,
    mapY: 22,
    awningVariant: 'orange',
    questions: [
      {
        id: 'ph-1',
        prompt: 'What kind of railway carries travellers straight up the steep slopes of Penang Hill?',
        choices: ['Funicular railway', 'Subway metro', 'Maglev bullet train', 'Steam paddle ferry'],
        correctIndex: 0,
        kancilHint: 'Two carriages balance each other on a steep cable track!',
        funFact: 'Opened in 1923, the Penang Hill Funicular is one of the steepest tunnel tracks in the world.',
      },
      {
        id: 'ph-2',
        prompt: 'How does the weather feel at the top of Penang Hill compared to George Town below?',
        choices: ['Cooler and breezy', 'Much hotter and drier', 'Covered in snow', 'Below sea level'],
        correctIndex: 0,
        kancilHint: 'Bring a light scarf—it sits over 800 metres above sea level!',
        funFact: 'At 833 metres high, Penang Hill is roughly 5°C cooler than the city streets below.',
      },
    ],
  },
  {
    id: 'kek-lok-si',
    order: 2,
    name: 'Kek Lok Si Pagoda',
    region: 'Penang',
    tagline: 'Hillside temple of a thousand lanterns',
    story:
      'Perched in Air Itam, Kek Lok Si blends Chinese, Thai, and Burmese architectural tiers into one soaring seven-storey pagoda overlooking Penang.',
    badgeTitle: 'Lantern Keeper',
    xpReward: 90,
    coinReward: 50,
    mapX: 25,
    mapY: 36,
    awningVariant: 'teal',
    questions: [
      {
        id: 'kl-1',
        prompt: 'How many storeys tall is the famous Pagoda of Ten Thousand Buddhas at Kek Lok Si?',
        choices: ['Seven storeys', 'Two storeys', 'Twenty storeys', 'One underground floor'],
        correctIndex: 0,
        kancilHint: 'Count the octagonal tiers—each blends a different Buddhist roof style!',
        funFact: 'The pagoda has a Chinese octagonal base, a Thai middle section, and a Burmese golden crown.',
      },
      {
        id: 'kl-2',
        prompt: 'What lights up Kek Lok Si in glowing gold and red during Lunar New Year evenings?',
        choices: ['Thousands of glowing lanterns', 'Ice sculptures', 'Windmills', 'Neon skateboards'],
        correctIndex: 0,
        kancilHint: 'Look up toward the pagodas and eaves—they shimmer warmly after dusk!',
        funFact: 'Over 10,000 traditional lanterns illuminate the hillside complex each year.',
      },
    ],
  },
  {
    id: 'penang-shophouses',
    order: 3,
    name: 'Penang Shophouses',
    region: 'Penang',
    tagline: 'Pastel heritage rows & sleepy afternoon cats',
    story:
      'Along the shaded five-foot walkways of George Town, pastel shophouses boast carved wooden louvre shutters, Peranakan tiles, and fragrant kopitiams.',
    badgeTitle: 'Heritage Stroller',
    xpReward: 85,
    coinReward: 50,
    mapX: 18,
    mapY: 54,
    awningVariant: 'jungle',
    questions: [
      {
        id: 'ps-1',
        prompt: 'What is the covered sidewalk running along the front of Malaysian shophouses called?',
        choices: ['Five-foot way (Kaki Lima)', 'Skybridge', 'Boardwalk Pier', 'Cobble Tunnel'],
        correctIndex: 0,
        kancilHint: 'Its name comes from its classic width—about five feet across!',
        funFact: 'Five-foot ways shelter pedestrians from both tropical sun and sudden afternoon rain.',
      },
      {
        id: 'ps-2',
        prompt: 'Which heritage city in Penang is famous for its colourful Peranakan shophouses and street murals?',
        choices: ['George Town', 'Kuantan', 'Kuching', 'Ipoh'],
        correctIndex: 0,
        kancilHint: 'It is the historic capital of Penang Island!',
        funFact: 'George Town became a UNESCO World Heritage Site in 2008 alongside Melaka.',
      },
    ],
  },
  {
    id: 'batu-caves',
    order: 4,
    name: 'Batu Caves Stairs',
    region: 'Selangor',
    tagline: '272 rainbow steps into a limestone cathedral',
    story:
      'Rising dramatically from lush greenery north of Kuala Lumpur, 272 vivid painted steps wind up into a soaring sunlit limestone cavern.',
    badgeTitle: 'Rainbow Climber',
    xpReward: 95,
    coinReward: 55,
    mapX: 46,
    mapY: 28,
    awningVariant: 'orange',
    questions: [
      {
        id: 'bc-1',
        prompt: 'How many steps lead up to the main Temple Cave at Batu Caves?',
        choices: ['272 steps', '48 steps', '1,000 steps', '12 steps'],
        correctIndex: 0,
        kancilHint: 'Just shy of three hundred—and painted like a bright rainbow!',
        funFact: 'The 272 steps were originally built of wood in 1920 before being rebuilt in concrete.',
      },
      {
        id: 'bc-2',
        prompt: 'Which playful wild animal is often seen near the trees beside the Batu Caves steps?',
        choices: ['Long-tailed macaque monkeys', 'Polar bears', 'Kangaroos', 'Puffins'],
        correctIndex: 0,
        kancilHint: 'Look up in the branches on our map—one is swinging right now!',
        funFact: 'Macaques live around the limestone outcrops and love shiny snacks, so hold onto your hat!',
      },
    ],
  },
  {
    id: 'petronas-towers',
    order: 5,
    name: 'Petronas Twin Towers',
    region: 'Kuala Lumpur',
    tagline: 'Gleaming twin spires linked by a skybridge',
    story:
      'Inspired by geometric Islamic motifs, these 88-storey twin skyscrapers sparkle above KLCC Park and connect high in the air at the double-decker Skybridge.',
    badgeTitle: 'Skybridge Explorer',
    xpReward: 100,
    coinReward: 60,
    mapX: 54,
    mapY: 46,
    awningVariant: 'teal',
    questions: [
      {
        id: 'pt-1',
        prompt: 'Which two floors of the Petronas Twin Towers are joined by the famous Skybridge?',
        choices: ['Floors 41 and 42', 'Floors 5 and 6', 'Floor 88 roof', 'Basement level 2'],
        correctIndex: 0,
        kancilHint: 'Right around the middle of the 88-storey towers!',
        funFact: 'The Skybridge is 170 metres above the street and is not bolted rigidly so the towers can sway gently in the wind.',
      },
      {
        id: 'pt-2',
        prompt: 'What geometric shape forms the eight-pointed floor plan of each tower?',
        choices: ['Rub el Hizb star', 'Triangle pyramid', 'Hexagonal honeycomb', 'Simple circle'],
        correctIndex: 0,
        kancilHint: 'Two overlapping squares forming an eight-pointed star!',
        funFact: 'The Rub el Hizb pattern reflects unity, harmony, and stability in traditional Malaysian design.',
      },
    ],
  },
  {
    id: 'merdeka-square',
    order: 6,
    name: 'Merdeka Square Flagpole',
    region: 'Kuala Lumpur',
    tagline: 'Historic green padang & towering clock spire',
    story:
      'Opposite the copper domes of the Sultan Abdul Samad Building, the crisp green field and 95-metre flagpole mark where Malaysia proclaimed independence in 1957.',
    badgeTitle: 'Padang Chronicler',
    xpReward: 95,
    coinReward: 55,
    mapX: 48,
    mapY: 64,
    awningVariant: 'jungle',
    questions: [
      {
        id: 'ms-1',
        prompt: 'In what year was the Malaysian flag first raised at Merdeka Square (Dataran Merdeka)?',
        choices: ['1957', '1998', '1824', '2005'],
        correctIndex: 0,
        kancilHint: 'On the midnight of August 31st in the late 1950s!',
        funFact: 'The Union Jack was lowered and the Malayan flag rose for the first time at midnight on 31 August 1957.',
      },
      {
        id: 'ms-2',
        prompt: 'Which landmark building with copper domes and a 41-metre clock tower faces Merdeka Square?',
        choices: ['Sultan Abdul Samad Building', 'Penang Town Hall', 'Stadthuys', 'Istana Budaya'],
        correctIndex: 0,
        kancilHint: 'Its brick arches and Moorish clock tower face right onto the green field!',
        funFact: 'Completed in 1897, the building is fondly nicknamed Malaysia’s clock-tower jewel.',
      },
    ],
  },
  {
    id: 'christ-church',
    order: 7,
    name: 'Christ Church Melaka',
    region: 'Melaka',
    tagline: 'Terracotta-red square & ringing trishaw bells',
    story:
      'Painted in unmistakable warm terracotta red at Melaka’s Dutch Square, this 1753 church watches brightly garlanded trishaws roll merrily past the fountain.',
    badgeTitle: 'Red Square Rider',
    xpReward: 95,
    coinReward: 60,
    mapX: 76,
    mapY: 42,
    awningVariant: 'orange',
    questions: [
      {
        id: 'cc-1',
        prompt: 'What signature colour are Christ Church and the historic Dutch Square buildings painted?',
        choices: ['Terracotta red', 'Deep cobalt blue', 'Lemon yellow', 'Mint grey'],
        correctIndex: 0,
        kancilHint: 'Look at the red brick facade with its bright white cross!',
        funFact: 'Originally whitewashed, the Dutch Square buildings were painted their iconic red around 1911.',
      },
      {
        id: 'cc-2',
        prompt: 'Which festive three-wheeled ride waits outside Christ Church to give visitors tours?',
        choices: ['Decorated trishaw (Beca)', 'Gondola boat', 'Dog sled', 'Double-decker tram'],
        correctIndex: 0,
        kancilHint: 'You can spot one pedaling past the square on our travel map!',
        funFact: 'Melaka trishaws are famous for handmade flower garlands, pinwheels, and cheerful music.',
      },
    ],
  },
  {
    id: 'a-famosa',
    order: 8,
    name: 'A Famosa Gate',
    region: 'Melaka',
    tagline: 'Ancient coastal stone arch overlooking the Straits',
    story:
      'Standing guard near the Straits of Melaka for over five centuries, the weathered laterite stone arch of Porta de Santiago whispers tales of maritime spice routes.',
    badgeTitle: 'Straits Voyager',
    xpReward: 110,
    coinReward: 70,
    mapX: 83,
    mapY: 66,
    awningVariant: 'teal',
    questions: [
      {
        id: 'af-1',
        prompt: 'What is the surviving stone gatehouse of the A Famosa fortress called?',
        choices: ['Porta de Santiago', 'Arc de Triomphe', 'Gate of Dawn', 'Merlion Arch'],
        correctIndex: 0,
        kancilHint: 'A Portuguese name dating back to 1511!',
        funFact: 'Porta de Santiago is one of the oldest surviving European architectural remains in Southeast Asia.',
      },
      {
        id: 'af-2',
        prompt: 'Which famous waterway stretches right beside Melaka’s historic coast?',
        choices: ['Straits of Melaka', 'English Channel', 'Suez Canal', 'Coral Sea'],
        correctIndex: 0,
        kancilHint: 'Our palette even celebrates its deep teal waters—Straits teal!',
        funFact: 'For centuries, the Straits of Melaka connected spice traders between the Indian Ocean and South China Sea.',
      },
    ],
  },
];

export const SOUVENIR_ITEMS: SouvenirItem[] = [
  {
    id: 'batik-scarf',
    name: 'Batik Traveller Scarf',
    origin: 'Kelantan & Penang Craft',
    description: 'Hand-stamped floral batik neckerchief soft enough for breezy hill rides.',
    price: 45,
    awningVariant: 'teal',
  },
  {
    id: 'kaya-picnic',
    name: 'Kaya Toast Picnic Box',
    origin: 'Kopitiam Classic',
    description: 'Crispy charcoal toast with fragrant coconut-pandan jam and butter pats.',
    price: 35,
    awningVariant: 'orange',
  },
  {
    id: 'nyonya-tiffin',
    name: 'Nyonya Tiffin Carrier',
    origin: 'Melaka Heritage',
    description: 'Three-tier enamelled floral lunchbox for keeping kuih warm on the trail.',
    price: 65,
    awningVariant: 'jungle',
  },
  {
    id: 'wau-kite',
    name: 'Wau Bulan Mini Kite',
    origin: 'East Coast Sky Craft',
    description: 'Crescent-moon bamboo kite painted with gold-leaf hibiscus filigree.',
    price: 75,
    awningVariant: 'orange',
  },
  {
    id: 'teh-tarik',
    name: 'Pulled Teh Tarik Mug',
    origin: 'Mamak Stall Favourite',
    description: 'Frothy spiced milk tea served in an insulated cream enamel camp mug.',
    price: 30,
    awningVariant: 'teal',
  },
  {
    id: 'rattan-hat',
    name: 'Woven Rattan Sun Hat',
    origin: 'Rainforest Weave',
    description: 'Lightweight sun-woven explorer hat with a bright jungle-green ribbon.',
    price: 55,
    awningVariant: 'jungle',
  },
];
