import bcrypt from 'bcryptjs';
import { and, eq, isNull, sql } from 'drizzle-orm';
import { db, getDbDriver, prepareDatabase } from '../../src/db/index.ts';
import {
  appMeta,
  attractions,
  badges,
  challengeOptions,
  challenges,
  destinations,
  hotspots,
  roles,
  sessions,
  shopItems,
  userItems,
  users,
} from '../../src/db/schema.ts';
import { runAtomic, type Tx } from './atomic.ts';
import { VISIT_INFO, VISIT_INFO_CHECKED_AT } from './visitInfo.ts';

const BCRYPT_COST = 12;

export const SEEDED_ADMIN_USERNAME = 'admin';
export const SEEDED_EXPLORER_USERNAME = 'explorer';

// Seeded account passwords come ONLY from environment secrets (never hard-coded).
// Older builds shipped with publicly known fallback passwords; these are kept
// here solely so the seed can detect and rotate accounts still using them.
const LEGACY_DEFAULT_PASSWORDS: Record<string, string> = {
  admin: 'WanderAdmin2026!',
  explorer: 'ExplorerMY2026!',
};

function readSeedPassword(envKey: 'SEED_ADMIN_PASSWORD' | 'SEED_EXPLORER_PASSWORD'): string | null {
  const value = process.env[envKey]?.trim() ?? '';
  if (!value) return null;
  if (value.length < 8 || !/[A-Za-z]/.test(value) || !/\d/.test(value)) {
    console.warn(
      `[seed] ${envKey} is too weak (needs 8+ characters with a letter and a number). Ignoring it.`
    );
    return null;
  }
  return value;
}

/**
 * Creates a seeded account if it is missing, or rotates its password when
 * (a) RESET_SEED_PASSWORDS=true, or (b) it still uses an old public default.
 */
async function ensureSeededAccount(
  tx: Tx,
  account: {
    username: string;
    email: string;
    displayName: string;
    roleId: number;
    envKey: 'SEED_ADMIN_PASSWORD' | 'SEED_EXPLORER_PASSWORD';
  }
): Promise<void> {
  const password = readSeedPassword(account.envKey);
  const [existing] = await tx
    .select({ id: users.id, passwordHash: users.passwordHash })
    .from(users)
    .where(eq(users.username, account.username))
    .limit(1);

  if (!existing) {
    if (!password) {
      console.warn(
        `[seed] ${account.envKey} is not set, so the '${account.username}' account was not created. ` +
          'Add it as a secret / in .env and restart.'
      );
      return;
    }
    await tx.insert(users).values({
      username: account.username,
      email: account.email,
      passwordHash: await bcrypt.hash(password, BCRYPT_COST),
      displayName: account.displayName,
      roleId: account.roleId,
      xp: 0,
      level: 1,
      totalPoints: 0,
      streakDays: 0,
    });
    return;
  }

  const legacyDefault = LEGACY_DEFAULT_PASSWORDS[account.username];
  const usesLegacyDefault = legacyDefault
    ? await bcrypt.compare(legacyDefault, existing.passwordHash)
    : false;
  const forceReset = process.env['RESET_SEED_PASSWORDS'] === 'true';

  if ((forceReset || usesLegacyDefault) && password) {
    await tx
      .update(users)
      .set({ passwordHash: await bcrypt.hash(password, BCRYPT_COST) })
      .where(eq(users.id, existing.id));
    // Sign out any sessions that were opened with the old password
    await tx.delete(sessions).where(eq(sessions.userId, existing.id));
    console.info(`[seed] Password for '${account.username}' was updated from ${account.envKey}.`);
  } else if (usesLegacyDefault) {
    console.warn(
      `[seed] SECURITY: '${account.username}' still uses the old public default password. ` +
        `Set ${account.envKey} to a new secret and restart to rotate it.`
    );
  }
}

interface ChallengeSeedItem {
  type: 'trivia' | 'history' | 'culture';
  question: string;
  explanation: string;
  points: number;
  difficulty: 'easy' | 'medium' | 'hard';
  options: Array<{
    optionText: string;
    isCorrect: boolean;
  }>;
}

interface HotspotSeedItem {
  label: string;
  description: string;
  pitch: number;
  yaw: number;
  sortOrder: number;
}

interface AttractionSeedItem {
  name: string;
  description: string;
  funFact: string;
  panoramaUrl: string | null;
  sortOrder: number;
  challenges: ChallengeSeedItem[];
  hotspots: HotspotSeedItem[];
}

function visitInfoFor(attractionName: string) {
  const info = VISIT_INFO[attractionName];
  if (!info) return {};
  return {
    openingHours: info.openingHours,
    entryFee: info.entryFee,
    gettingThere: info.gettingThere,
    bestTime: info.bestTime,
    officialUrl: info.officialUrl,
    visitInfoCheckedAt: VISIT_INFO_CHECKED_AT,
  };
}

interface DestinationSeedItem {
  name: string;
  state: string;
  description: string;
  latitude: number;
  longitude: number;
  imageUrl: string;
  requiredStamps?: number;
  attractions: AttractionSeedItem[];
}

interface BadgeSeedItem {
  name: string;
  description: string;
  icon: string;
  ruleType: 'correct_answers' | 'points' | 'stamps' | 'hunts_completed';
  ruleValue: number;
}

const DESTINATION_SEEDS: DestinationSeedItem[] = [
  {
    name: 'George Town',
    state: 'Penang',
    description:
      'A UNESCO World Heritage port city famous for pastel Peranakan shophouses, vibrant street murals, and breezy hilltops.',
    latitude: 5.4141,
    longitude: 100.3288,
    imageUrl: '/images/george-town.svg',
    attractions: [
      {
        name: 'Kek Lok Si Pagoda',
        description:
          'A sweeping hillside Buddhist temple complex in Air Itam crowned by a seven-storey pagoda.',
        funFact:
          'Its Pagoda of Ten Thousand Buddhas blends a Chinese octagonal base, Thai middle tiers, and a Burmese golden crown.',
        panoramaUrl: null,
        sortOrder: 1,
        challenges: [
          {
            type: 'trivia',
            question: 'Which Penang town hosts the hilltop Kek Lok Si temple complex?',
            explanation:
              'Kek Lok Si sits on the hillside of Air Itam, a lively town west of George Town known for its market and valley views.',
            points: 20,
            difficulty: 'easy',
            options: [
              { optionText: 'Air Itam', isCorrect: true },
              { optionText: 'Batu Ferringhi', isCorrect: false },
              { optionText: 'Teluk Bahang', isCorrect: false },
              { optionText: 'Butterworth', isCorrect: false },
            ],
          },
          {
            type: 'history',
            question:
              'Which three architectural traditions meet on the Pagoda of Ten Thousand Buddhas?',
            explanation:
              'The seven-storey pagoda combines a Chinese octagonal base, Thai middle tiers, and a Burmese golden crown.',
            points: 30,
            difficulty: 'medium',
            options: [
              { optionText: 'Chinese, Thai, and Burmese', isCorrect: true },
              { optionText: 'Japanese, Korean, and Tibetan', isCorrect: false },
              { optionText: 'Portuguese, Dutch, and British', isCorrect: false },
              { optionText: 'Javanese, Balinese, and Khmer', isCorrect: false },
            ],
          },
        ],
        hotspots: [
          {
            label: 'Sunbathing Turtle',
            description:
              'One of the calm temple tortoises enjoying warm afternoon sunshine by the garden pond.',
            pitch: -15,
            yaw: -78,
            sortOrder: 1,
          },
          {
            label: 'Pink Lotus Blossom',
            description:
              'A fresh pink lotus floating peacefully in the courtyard pond below the hillside terraces.',
            pitch: -14,
            yaw: -36,
            sortOrder: 2,
          },
          {
            label: 'Jade Garden Lantern',
            description:
              'A quiet green silk lantern swaying beneath the Air Itam hillside garden trees.',
            pitch: 4,
            yaw: 88,
            sortOrder: 3,
          },
        ],
      },
      {
        name: 'Penang Hill Funicular',
        description:
          'A bright-red cable railway climbing steep emerald rainforest slopes to crisp 833-metre highland views.',
        funFact:
          'Opened in 1923, the Penang Hill Funicular climbs one of the steepest tunnel railway tracks in the world.',
        panoramaUrl: '/panoramas/penang-hill.jpg',
        sortOrder: 2,
        challenges: [
          {
            type: 'trivia',
            question: 'How high does Penang Hill rise above sea level at its peak?',
            explanation:
              'Penang Hill (Bukit Bendera) peaks at 833 metres above sea level, making its air noticeably cooler than George Town below.',
            points: 20,
            difficulty: 'easy',
            options: [
              { optionText: '833 metres', isCorrect: true },
              { optionText: '310 metres', isCorrect: false },
              { optionText: '1,950 metres', isCorrect: false },
              { optionText: '4,095 metres', isCorrect: false },
            ],
          },
          {
            type: 'history',
            question: 'In which year did the Penang Hill Funicular Railway officially open?',
            explanation:
              'Opened in 1923, the Penang Hill Funicular replaced slow sedan chairs and climbs one of the steepest tunnel tracks in the world.',
            points: 30,
            difficulty: 'hard',
            options: [
              { optionText: '1923', isCorrect: true },
              { optionText: '1887', isCorrect: false },
              { optionText: '1957', isCorrect: false },
              { optionText: '1974', isCorrect: false },
            ],
          },
        ],
        hotspots: [
          {
            label: 'Dusky Leaf Monkey',
            description:
              'Penang Hill’s shy spectacled langur peeking out with bright white rings around its eyes.',
            pitch: 12,
            yaw: -68,
            sortOrder: 1,
          },
          {
            label: 'Brass Funicular Ticket',
            description:
              'A vintage 1923-style railway stub for the steep red cable train climbing Bukit Bendera.',
            pitch: -13,
            yaw: 4,
            sortOrder: 2,
          },
          {
            label: 'Viewpoint Binoculars',
            description:
              'Handy hillside binoculars aimed across the misty strait towards George Town and the bridge.',
            pitch: -6,
            yaw: 86,
            sortOrder: 3,
          },
        ],
      },
      {
        name: 'Armenian Street & Peranakan Shophouses',
        description:
          'Shaded five-foot walkways lined with carved wooden shutters, Straits-eclectic tiles, and kopitiam cafés.',
        funFact:
          'Five-foot ways (kaki lima) were designed to shelter pedestrians from both tropical midday sun and sudden rainstorms.',
        panoramaUrl: null,
        sortOrder: 3,
        challenges: [
          {
            type: 'culture',
            question: 'What is the traditional Malaysian term for the covered five-foot shophouse walkway?',
            explanation:
              'Kaki lima literally means “five feet” in Malay, referring to the standard width of the shaded corridor running along heritage shophouses.',
            points: 20,
            difficulty: 'easy',
            options: [
              { optionText: 'Kaki lima', isCorrect: true },
              { optionText: 'Rumah panjang', isCorrect: false },
              { optionText: 'Balai raya', isCorrect: false },
              { optionText: 'Pasar malam', isCorrect: false },
            ],
          },
          {
            type: 'culture',
            question: 'Why were covered walkways mandated in historic Straits Settlements shophouses?',
            explanation:
              'Connected overhanging upper floors keep walkers sheltered from both strong equatorial sunshine and sudden tropical downpours.',
            points: 25,
            difficulty: 'medium',
            options: [
              { optionText: 'To shade pedestrians from tropical sun and rain', isCorrect: true },
              { optionText: 'To store fishing boats overnight', isCorrect: false },
              { optionText: 'To hold royal horse parades indoors', isCorrect: false },
              { optionText: 'To freeze spices during winter', isCorrect: false },
            ],
          },
        ],
        hotspots: [
          {
            label: 'Spiky Durian',
            description:
              'Penang’s famous king of fruits — sweet, creamy, and unmistakable at a George Town hawker stall.',
            pitch: -15,
            yaw: -72,
            sortOrder: 1,
          },
          {
            label: 'Vintage Bicycle Bell',
            description:
              'A shiny brass ring-ring bell mounted on a trusty touring bicycle leaning against a painted wall.',
            pitch: -13,
            yaw: -2,
            sortOrder: 2,
          },
          {
            label: 'Paper Wau Kite',
            description:
              'A cheerful mini crescent kite caught fluttering gently above Armenian Street’s pastel shutters.',
            pitch: 14,
            yaw: 82,
            sortOrder: 3,
          },
        ],
      },
    ],
  },
  {
    name: 'Melaka City',
    state: 'Melaka',
    description:
      'Historic maritime crossroads along the Straits of Melaka blending 16th-century fortresses, Dutch squares, and Peranakan alleys.',
    latitude: 2.1896,
    longitude: 102.2501,
    imageUrl: '/images/melaka-city.svg',
    attractions: [
      {
        name: 'A Famosa (Porta de Santiago)',
        description:
          'The surviving 1511 Portuguese laterite stone gatehouse standing guard near the Straits of Melaka.',
        funFact:
          'Porta de Santiago is among the oldest surviving European architectural structures in Southeast Asia.',
        panoramaUrl: null,
        sortOrder: 1,
        challenges: [
          {
            type: 'history',
            question: 'Which European seafaring power originally built A Famosa in 1511?',
            explanation:
              'Portuguese forces built the A Famosa fortress in 1511 to defend Melaka’s busy spice-trade harbour; Porta de Santiago is its surviving gate.',
            points: 20,
            difficulty: 'easy',
            options: [
              { optionText: 'The Portuguese', isCorrect: true },
              { optionText: 'The Spanish', isCorrect: false },
              { optionText: 'The French', isCorrect: false },
              { optionText: 'The Venetians', isCorrect: false },
            ],
          },
          {
            type: 'trivia',
            question: 'What reddish local stone gives Porta de Santiago its warm earthy walls?',
            explanation:
              'Local laterite stone is rich in iron, giving the surviving gatehouse its distinctive warm reddish-brown colour and rugged texture.',
            points: 30,
            difficulty: 'medium',
            options: [
              { optionText: 'Laterite stone', isCorrect: true },
              { optionText: 'Carrara marble', isCorrect: false },
              { optionText: 'Basalt obsidian', isCorrect: false },
              { optionText: 'White chalkstone', isCorrect: false },
            ],
          },
        ],
        hotspots: [
          {
            label: 'Iron Cannonball',
            description:
              'Heavy forged-iron cannonball once fired by fortress artillery defending the Straits of Melaka.',
            pitch: -15,
            yaw: -52,
            sortOrder: 1,
          },
          {
            label: 'Portuguese Stone Crest',
            description:
              'Weathered royal coat-of-arms carved into the surviving 1511 Porta de Santiago stonework.',
            pitch: 12,
            yaw: -1,
            sortOrder: 2,
          },
          {
            label: 'Old Brass Spyglass',
            description:
              'Seafarer’s pocket telescope used to spot merchant ships sailing towards Melaka’s harbour.',
            pitch: -11,
            yaw: 74,
            sortOrder: 3,
          },
        ],
      },
      {
        name: 'Christ Church & Dutch Square',
        description:
          'Iconic 1753 terracotta-red plaza where flower-garlanded trishaws jingle past heritage clock towers.',
        funFact:
          'Originally whitewashed, the Dutch Square buildings were painted their famous terracotta red around 1911.',
        panoramaUrl: null,
        sortOrder: 2,
        challenges: [
          {
            type: 'trivia',
            question: 'What colour were Christ Church and the Stadthuys before they were painted red in 1911?',
            explanation:
              'Under Dutch rule these buildings were originally whitewashed; they received their iconic terracotta-red coat around 1911.',
            points: 20,
            difficulty: 'easy',
            options: [
              { optionText: 'Whitewashed', isCorrect: true },
              { optionText: 'Emerald green', isCorrect: false },
              { optionText: 'Cobalt blue', isCorrect: false },
              { optionText: 'Charcoal black', isCorrect: false },
            ],
          },
          {
            type: 'culture',
            question: 'Which colourful pedal-powered vehicles famously gather around Dutch Square today?',
            explanation:
              'Melaka’s trishaws (beca) are decked out with handmade flowers, spinning pinwheels, lights, and music for sightseeing rides.',
            points: 25,
            difficulty: 'easy',
            options: [
              { optionText: 'Flower-decorated trishaws (beca)', isCorrect: true },
              { optionText: 'Snow sleighs', isCorrect: false },
              { optionText: 'Double-decker streetcars', isCorrect: false },
              { optionText: 'Venetian gondolas', isCorrect: false },
            ],
          },
        ],
        hotspots: [
          {
            label: 'Clock Tower Pigeon',
            description:
              'A cheeky Melaka pigeon taking a golden-hour nap on the 1886 red clock tower cornice.',
            pitch: 13,
            yaw: 42,
            sortOrder: 1,
          },
          {
            label: 'Trishaw Silk Pinwheel',
            description:
              'Colourful spinning pinwheel and silk hibiscus garland decorating a Dutch Square trishaw.',
            pitch: -14,
            yaw: -84,
            sortOrder: 2,
          },
          {
            label: 'Copper Fountain Coin',
            description:
              'A shiny wishing coin resting beside the white rim of Queen Victoria’s 1904 marble fountain.',
            pitch: -13,
            yaw: 0,
            sortOrder: 3,
          },
        ],
      },
      {
        name: 'Jonker Walk Heritage Street',
        description:
          'Chinatown’s lively heritage lane brimming with clan houses, antique workshops, and fragrant Nyonya kuih.',
        funFact:
          'Several shophouses along Jonker Street date back more than three centuries to the Dutch colonial era.',
        panoramaUrl: null,
        sortOrder: 3,
        challenges: [
          {
            type: 'culture',
            question: 'Which traditional bite-sized heritage pastries are a signature treat along Jonker Walk?',
            explanation:
              'Nyonya kuih are colourful Peranakan bite-sized treats made with coconut milk, pandan, glutinous rice, and gula melaka palm sugar.',
            points: 20,
            difficulty: 'easy',
            options: [
              { optionText: 'Nyonya kuih', isCorrect: true },
              { optionText: 'Belgian waffles', isCorrect: false },
              { optionText: 'Sicilian cannoli', isCorrect: false },
              { optionText: 'Scottish shortbread', isCorrect: false },
            ],
          },
          {
            type: 'history',
            question: 'Roughly how old are the oldest heritage shophouses standing along Jonker Street?',
            explanation:
              'Several narrow shophouses along Jonker Street date back over 300 years to Melaka’s Dutch colonial period.',
            points: 30,
            difficulty: 'hard',
            options: [
              { optionText: 'Over 300 years old', isCorrect: true },
              { optionText: 'About 25 years old', isCorrect: false },
              { optionText: 'Exactly 75 years old', isCorrect: false },
              { optionText: 'Over 1,200 years old', isCorrect: false },
            ],
          },
        ],
        hotspots: [
          {
            label: 'Bowl of Cendol',
            description:
              'Icy bowl of Melaka cendol drizzled with rich gula melaka palm sugar and pandan jelly.',
            pitch: -14,
            yaw: -76,
            sortOrder: 1,
          },
          {
            label: 'Ornate Jade Lantern',
            description:
              'A special jade-trimmed festival lantern swaying gently between Jonker Walk’s heritage shophouses.',
            pitch: 15,
            yaw: -14,
            sortOrder: 2,
          },
          {
            label: 'Melaka River Sampan',
            description:
              'A small wooden sampan drifting along the historic Melaka River right past the old Chinatown bridge.',
            pitch: -12,
            yaw: 96,
            sortOrder: 3,
          },
        ],
      },
    ],
  },
  {
    name: 'Kuala Lumpur',
    state: 'Kuala Lumpur',
    description:
      'Malaysia’s vibrant capital where futuristic stainless-steel spires rise beside heritage copper domes and rainforest reserves.',
    latitude: 3.139,
    longitude: 101.6869,
    imageUrl: '/images/kuala-lumpur.svg',
    attractions: [
      {
        name: 'Petronas Twin Towers',
        description:
          '88-storey twin skyscrapers inspired by geometric Islamic motifs and joined high in the air by a double-decker Skybridge.',
        funFact:
          'The Skybridge on floors 41 and 42 sits 170 metres above street level and floats on giant bearings so both towers can sway gently.',
        panoramaUrl: null,
        sortOrder: 1,
        challenges: [
          {
            type: 'trivia',
            question: 'Which floors do the double-decker Petronas Twin Towers Skybridge connect?',
            explanation:
              'The Skybridge links floors 41 and 42 at 170 metres above street level and rests on sliding bearings so the towers can sway safely in wind.',
            points: 20,
            difficulty: 'easy',
            options: [
              { optionText: 'Floors 41 and 42', isCorrect: true },
              { optionText: 'Floors 10 and 11', isCorrect: false },
              { optionText: 'Floors 87 and 88', isCorrect: false },
              { optionText: 'Floors 5 and 6', isCorrect: false },
            ],
          },
          {
            type: 'trivia',
            question: 'How many storeys tall is each Petronas Twin Tower?',
            explanation:
              'Each Petronas Twin Tower rises 88 storeys high, with floor plates shaped like an eight-pointed star inspired by geometric Islamic art.',
            points: 25,
            difficulty: 'medium',
            options: [
              { optionText: '88 storeys', isCorrect: true },
              { optionText: '52 storeys', isCorrect: false },
              { optionText: '108 storeys', isCorrect: false },
              { optionText: '64 storeys', isCorrect: false },
            ],
          },
        ],
        hotspots: [
          {
            label: 'Glowing Park Firefly',
            description:
              'A tiny golden firefly twinkling among the lush evening foliage of KLCC Park.',
            pitch: -6,
            yaw: -78,
            sortOrder: 1,
          },
          {
            label: 'Floating Paper Boat',
            description:
              'A folded little paper boat reflecting the glowing lights of the twin towers on Symphony Lake.',
            pitch: -15,
            yaw: -14,
            sortOrder: 2,
          },
          {
            label: 'City Night Owl',
            description:
              'A small spotted owl keeping watch over the shimmering fountains below Kuala Lumpur’s skyline.',
            pitch: 3,
            yaw: 84,
            sortOrder: 3,
          },
        ],
      },
      {
        name: 'Merdeka Square & Sultan Abdul Samad Building',
        description:
          'Historic green padang and 95-metre flagpole facing an 1897 brick landmark with copper domes and a 41-metre clock tower.',
        funFact:
          'The Federation of Malaya’s flag was first raised on Merdeka Square (then the Selangor Club Padang) at the stroke of midnight on 31 August 1957. Malaysia itself was formed later, on 16 September 1963.',
        panoramaUrl: null,
        sortOrder: 2,
        challenges: [
          {
            type: 'history',
            question: 'On what historic date was the Federation of Malaya’s flag first raised at Merdeka Square to mark independence?',
            explanation:
              'At midnight on 31 August 1957, the Malayan flag was raised on Merdeka Square (then Selangor Club Padang) to mark independence.',
            points: 20,
            difficulty: 'easy',
            options: [
              { optionText: '31 August 1957', isCorrect: true },
              { optionText: '16 September 1963', isCorrect: false },
              { optionText: '1 January 1948', isCorrect: false },
              { optionText: '9 July 1971', isCorrect: false },
            ],
          },
          {
            type: 'trivia',
            question: 'What crowns the 1897 Sultan Abdul Samad Building overlooking the green padang?',
            explanation:
              'Completed in 1897, the brick landmark is crowned with gleaming copper domes and a central 41-metre clock tower.',
            points: 30,
            difficulty: 'medium',
            options: [
              { optionText: 'Copper domes and a 41-metre clock tower', isCorrect: true },
              { optionText: 'Glass pyramids and solar sails', isCorrect: false },
              { optionText: 'Wooden pagodas and paper lanterns', isCorrect: false },
              { optionText: 'Stone gargoyles and iron drawbridges', isCorrect: false },
            ],
          },
        ],
        hotspots: [
          {
            label: 'Traditional Wau Kite',
            description:
              'A brightly patterned Malaysian kite riding the breezy golden-hour updraft above the padang.',
            pitch: 20,
            yaw: -42,
            sortOrder: 1,
          },
          {
            label: 'Historic Cricket Ball',
            description:
              'A classic red leather cricket ball remembering the square’s early years as the Selangor Club field.',
            pitch: -16,
            yaw: 2,
            sortOrder: 2,
          },
          {
            label: 'Brass Pocket Watch',
            description:
              'A gleaming keepsake watch marking midnight on 31 August 1957 when independence dawned.',
            pitch: -13,
            yaw: 88,
            sortOrder: 3,
          },
        ],
      },
      {
        name: 'Batu Caves',
        description:
          'Towering limestone hills housing sacred caverns, reached by 272 vivid rainbow-painted steps beside lush greenery.',
        funFact:
          'The famous 272 steps leading to the main Temple Cave were originally built of wood in 1920 before being rebuilt in concrete.',
        panoramaUrl: null,
        sortOrder: 3,
        challenges: [
          {
            type: 'trivia',
            question: 'How many steps lead up to the main Temple Cave at Batu Caves?',
            explanation:
              'Visitors climb 272 rainbow-painted concrete steps to reach the limestone cavern; the original staircase was built of wood in 1920.',
            points: 20,
            difficulty: 'easy',
            options: [
              { optionText: '272 steps', isCorrect: true },
              { optionText: '48 steps', isCorrect: false },
              { optionText: '1,000 steps', isCorrect: false },
              { optionText: '12 steps', isCorrect: false },
            ],
          },
          {
            type: 'culture',
            question: 'Which playful wild animal is often seen in the trees beside the Batu Caves steps?',
            explanation:
              'Long-tailed macaques live along the limestone hillside and are frequently spotted watching visitors climb the colourful staircase.',
            points: 25,
            difficulty: 'medium',
            options: [
              { optionText: 'Long-tailed macaque monkeys', isCorrect: true },
              { optionText: 'Polar bears', isCorrect: false },
              { optionText: 'Kangaroos', isCorrect: false },
              { optionText: 'Puffins', isCorrect: false },
            ],
          },
        ],
        hotspots: [
          {
            label: 'Courtyard Pigeon',
            description:
              'One of the lively courtyard pigeons strutting happily at the foot of the limestone cliffs.',
            pitch: -16,
            yaw: -12,
            sortOrder: 1,
          },
          {
            label: 'Cheeky Macaque',
            description:
              'A playful long-tailed macaque watching climbers tackle all 272 rainbow steps from the treetops.',
            pitch: 8,
            yaw: 86,
            sortOrder: 2,
          },
          {
            label: 'Dropped Mango Snack',
            description:
              'A sweet tropical mango left beside the park bench — better grab it before a cheeky macaque does!',
            pitch: -15,
            yaw: -94,
            sortOrder: 3,
          },
        ],
      },
    ],
  },
  {
    name: 'Langkawi',
    state: 'Kedah',
    description:
      'A lush archipelago off Kedah known for dramatic limestone cliffs, emerald mangrove rivers, white beaches, and sweeping mountain views.',
    latitude: 6.35,
    longitude: 99.8,
    imageUrl: '/images/langkawi.svg',
    requiredStamps: 1,
    attractions: [
      {
        name: 'Langkawi Sky Bridge',
        description:
          'A curved pedestrian cable-stayed bridge near the top of Gunung Mat Cincang, reached via the Langkawi SkyCab cable car.',
        funFact:
          'Completed in 2005, the bridge is 125 metres long, sits about 660 metres above sea level, and hangs from a single 82-metre pylon.',
        panoramaUrl: null,
        sortOrder: 1,
        challenges: [
          {
            type: 'trivia',
            question: 'How long is the curved Langkawi Sky Bridge?',
            explanation:
              'Completed in 2005 near the top of Gunung Mat Cincang, the curved pedestrian walkway stretches 125 metres across the mountain gap.',
            points: 20,
            difficulty: 'easy',
            options: [
              { optionText: '125 metres', isCorrect: true },
              { optionText: '50 metres', isCorrect: false },
              { optionText: '300 metres', isCorrect: false },
              { optionText: '500 metres', isCorrect: false },
            ],
          },
          {
            type: 'trivia',
            question: 'How many main pylons support the Langkawi Sky Bridge?',
            explanation:
              'The entire curved deck is suspended from just one tilted 82-metre pylon anchored to the mountainside.',
            points: 25,
            difficulty: 'medium',
            options: [
              { optionText: '1 single pylon', isCorrect: true },
              { optionText: '2 twin pylons', isCorrect: false },
              { optionText: '3 steel pylons', isCorrect: false },
              { optionText: '4 corner pylons', isCorrect: false },
            ],
          },
        ],
        hotspots: [
          {
            label: 'Brass Binoculars',
            description:
              'Handy for scanning the rainforest canopy and distant islands across the Andaman Sea.',
            pitch: 10,
            yaw: -80,
            sortOrder: 1,
          },
          {
            label: 'Dropped Sun Hat',
            description:
              'The mountain breeze at 660 metres above sea level easily lifts loose hats off the deck!',
            pitch: -15,
            yaw: -8,
            sortOrder: 2,
          },
          {
            label: 'Mountain Swallow',
            description:
              'A swift bird riding the warm air currents rising along the Gunung Mat Cincang ridge.',
            pitch: 16,
            yaw: 86,
            sortOrder: 3,
          },
        ],
      },
      {
        name: 'Pantai Cenang',
        description:
          'A lively two-kilometre stretch of soft sand on Langkawi’s southwest coast facing the calm Andaman Sea.',
        funFact:
          'Facing west toward the Andaman Sea, Pantai Cenang is one of Langkawi’s most popular spots for watching colourful sunsets.',
        panoramaUrl: null,
        sortOrder: 2,
        challenges: [
          {
            type: 'trivia',
            question: 'Which body of water borders Pantai Cenang?',
            explanation:
              'Pantai Cenang sits on Langkawi’s west-facing southwest coast overlooking the calm Andaman Sea, ideal for evening sunsets.',
            points: 20,
            difficulty: 'easy',
            options: [
              { optionText: 'Andaman Sea', isCorrect: true },
              { optionText: 'South China Sea', isCorrect: false },
              { optionText: 'Java Sea', isCorrect: false },
              { optionText: 'Sulu Sea', isCorrect: false },
            ],
          },
          {
            type: 'trivia',
            question: 'About how long is the main sandy stretch of Pantai Cenang?',
            explanation:
              'The broad, flat main beach runs for roughly 2 kilometres, lined with palm trees, cafés, and gentle shoreline waves.',
            points: 20,
            difficulty: 'easy',
            options: [
              { optionText: 'About 2 kilometres', isCorrect: true },
              { optionText: 'About 200 metres', isCorrect: false },
              { optionText: 'About 20 kilometres', isCorrect: false },
              { optionText: 'About 50 kilometres', isCorrect: false },
            ],
          },
        ],
        hotspots: [
          {
            label: 'Spiral Seashell',
            description:
              'Washed onto the soft white sand by gentle afternoon waves from the Andaman Sea.',
            pitch: -16,
            yaw: -84,
            sortOrder: 1,
          },
          {
            label: 'Red Starfish',
            description:
              'Resting quietly along the shallow tide line before drifting back out to sea.',
            pitch: -16,
            yaw: 0,
            sortOrder: 2,
          },
          {
            label: 'Coconut Drink',
            description:
              'A chilled young coconut waiting on the beach table — a classic coastal refresher in Malaysia.',
            pitch: -12,
            yaw: 82,
            sortOrder: 3,
          },
        ],
      },
      {
        name: 'Kilim Geoforest Park',
        description:
          'A winding mangrove river reserve framed by towering limestone cliffs in northeast Langkawi.',
        funFact:
          'Part of Langkawi UNESCO Global Geopark — Southeast Asia’s first, designated in 2007 — it is famous for mangrove roots and soaring eagles.',
        panoramaUrl: null,
        sortOrder: 3,
        challenges: [
          {
            type: 'history',
            question:
              'In what year did Langkawi become Southeast Asia’s first UNESCO Global Geopark?',
            explanation:
              'Langkawi received UNESCO Global Geopark status in 2007, protecting ancient limestone formations and coastal mangrove ecosystems.',
            points: 25,
            difficulty: 'medium',
            options: [
              { optionText: '2007', isCorrect: true },
              { optionText: '1995', isCorrect: false },
              { optionText: '2001', isCorrect: false },
              { optionText: '2018', isCorrect: false },
            ],
          },
          {
            type: 'culture',
            question:
              'Which birds of prey are famously spotted soaring above Kilim Geoforest Park?',
            explanation:
              'Eagles circle above Kilim’s mangrove rivers and limestone cliffs; Langkawi itself is famously associated with the reddish-brown eagle.',
            points: 20,
            difficulty: 'easy',
            options: [
              { optionText: 'Eagles', isCorrect: true },
              { optionText: 'Penguins', isCorrect: false },
              { optionText: 'Ostriches', isCorrect: false },
              { optionText: 'Flamingos', isCorrect: false },
            ],
          },
        ],
        hotspots: [
          {
            label: 'Floating Mangrove Seed',
            description:
              'Mangrove propagules sprout right on the tree before dropping into the tidal river to drift to a new mudflat.',
            pitch: -14,
            yaw: -74,
            sortOrder: 1,
          },
          {
            label: 'Crab on Root',
            description:
              'Small mud crabs climb up tangled mangrove prop roots when the river tide rises.',
            pitch: -15,
            yaw: 6,
            sortOrder: 2,
          },
          {
            label: 'Wooden Paddle',
            description:
              'Tucked beside the tour boat jetty for gliding quietly through narrow limestone channels.',
            pitch: -12,
            yaw: 88,
            sortOrder: 3,
          },
        ],
      },
    ],
  },
  {
    name: 'Ipoh',
    state: 'Perak',
    description:
      'Perak’s charming limestone-ringed capital, famed for heritage shophouses, white coffee, historic ruins, and tranquil cave temples.',
    latitude: 4.5975,
    longitude: 101.0901,
    imageUrl: '/images/ipoh.svg',
    requiredStamps: 1,
    attractions: [
      {
        name: 'Ipoh Old Town & Concubine Lane',
        description:
          'A lively heritage quarter of restored shophouses, cafés, and narrow lanes along the Kinta River.',
        funFact:
          'Ipoh prospered from tin mining in the Kinta Valley, and its famous white coffee uses beans roasted with palm oil margarine.',
        panoramaUrl: null,
        sortOrder: 1,
        challenges: [
          {
            type: 'history',
            question:
              'Which natural mineral helped Ipoh boom into a wealthy town in the 19th and 20th centuries?',
            explanation:
              'Rich tin deposits in the Kinta Valley fueled Ipoh’s rapid growth, funding grand civic buildings and shophouses across Old Town.',
            points: 20,
            difficulty: 'easy',
            options: [
              { optionText: 'Tin', isCorrect: true },
              { optionText: 'Gold', isCorrect: false },
              { optionText: 'Diamonds', isCorrect: false },
              { optionText: 'Copper', isCorrect: false },
            ],
          },
          {
            type: 'culture',
            question:
              'Which famous Ipoh drink is roasted with palm oil margarine for a smooth taste?',
            explanation:
              'Ipoh white coffee is lightly roasted in palm oil margarine, producing a milder, aromatic brew traditionally served with condensed milk.',
            points: 20,
            difficulty: 'easy',
            options: [
              { optionText: 'Ipoh white coffee', isCorrect: true },
              { optionText: 'Matcha latte', isCorrect: false },
              { optionText: 'Iced Milo', isCorrect: false },
              { optionText: 'Teh halia', isCorrect: false },
            ],
          },
        ],
        hotspots: [
          {
            label: 'White Coffee Cup',
            description:
              'Served thick and aromatic in a classic porcelain kopitiam cup with saucer.',
            pitch: -13,
            yaw: -76,
            sortOrder: 1,
          },
          {
            label: 'Tin Ingot',
            description:
              'A small replica bar honouring the Kinta Valley tin-mining heritage that built Old Town.',
            pitch: -15,
            yaw: 2,
            sortOrder: 2,
          },
          {
            label: 'Paper Parasol',
            description:
              'Colourful umbrellas shade visitors strolling down the bustling narrow lane.',
            pitch: -8,
            yaw: 84,
            sortOrder: 3,
          },
        ],
      },
      {
        name: "Kellie's Castle",
        description:
          'An atmospheric unfinished red-brick mansion on a quiet hill near Batu Gajah, blending Moorish and Indo-Saracenic arches.',
        funFact:
          'Begun by Scottish planter William Kellie Smith, construction stopped after his death in 1926 — leaving behind a shaft for Malaya’s first planned lift.',
        panoramaUrl: null,
        sortOrder: 2,
        challenges: [
          {
            type: 'history',
            question: "Who started building Kellie's Castle near Batu Gajah?",
            explanation:
              'Scottish rubber planter William Kellie Smith began the red-brick mansion as a family home, but work halted after his death in 1926.',
            points: 20,
            difficulty: 'easy',
            options: [
              { optionText: 'William Kellie Smith', isCorrect: true },
              { optionText: 'Francis Light', isCorrect: false },
              { optionText: 'Stamford Raffles', isCorrect: false },
              { optionText: 'Hugh Low', isCorrect: false },
            ],
          },
          {
            type: 'history',
            question:
              "What modern feature did Kellie's Castle famously plan to include for the first time in Malaya?",
            explanation:
              'Blueprints included a brick shaft for what would have been Malaya’s first elevator (lift), though it was never installed.',
            points: 25,
            difficulty: 'medium',
            options: [
              { optionText: 'An elevator (lift)', isCorrect: true },
              { optionText: 'An indoor skating rink', isCorrect: false },
              { optionText: 'A submarine dock', isCorrect: false },
              { optionText: 'A cable car', isCorrect: false },
            ],
          },
        ],
        hotspots: [
          {
            label: "Mason's Trowel",
            description:
              'A bricklayer’s tool left near the red-brick archway when work suddenly paused in 1926.',
            pitch: -14,
            yaw: -78,
            sortOrder: 1,
          },
          {
            label: 'Old Brass Key',
            description:
              'Legends talk of secret corridors and hidden cellars tucked beneath the castle floor.',
            pitch: -14,
            yaw: 10,
            sortOrder: 2,
          },
          {
            label: 'Rubber Sap Cup',
            description:
              'William Kellie Smith made his fortune running rubber estates around Batu Gajah.',
            pitch: -15,
            yaw: 86,
            sortOrder: 3,
          },
        ],
      },
      {
        name: 'Kek Lok Tong Cave Temple',
        description:
          'A serene limestone cavern temple in Gunung Rapat that opens onto tranquil lakeside gardens and sheer karst cliffs.',
        funFact:
          'Set inside a vast natural limestone cave with stalactites and stalagmites, the passage opens out to a landscaped garden with reflecting ponds.',
        panoramaUrl: null,
        sortOrder: 3,
        challenges: [
          {
            type: 'trivia',
            question: 'What natural rock makes up the huge cavern of Kek Lok Tong?',
            explanation:
              'Kek Lok Tong is carved by nature inside the Gunung Rapat limestone hills, filled with stalactites and stalagmites.',
            points: 20,
            difficulty: 'easy',
            options: [
              { optionText: 'Limestone', isCorrect: true },
              { optionText: 'Granite', isCorrect: false },
              { optionText: 'Sandstone', isCorrect: false },
              { optionText: 'Basalt', isCorrect: false },
            ],
          },
          {
            type: 'trivia',
            question: 'What opens out behind the main cave chamber at Kek Lok Tong?',
            explanation:
              'Walking through the cool cave tunnel reveals a serene landscaped garden with calm reflecting ponds ringed by sheer cliffs.',
            points: 20,
            difficulty: 'easy',
            options: [
              { optionText: 'A lakeside garden', isCorrect: true },
              { optionText: 'A sandy ocean beach', isCorrect: false },
              { optionText: 'A volcanic crater', isCorrect: false },
              { optionText: 'A snowfield', isCorrect: false },
            ],
          },
        ],
        hotspots: [
          {
            label: 'Garden Butterfly',
            description:
              'Fluttering among the quiet flowering trees at the outer edge of the cave park.',
            pitch: 10,
            yaw: -82,
            sortOrder: 1,
          },
          {
            label: 'Smooth River Pebble',
            description:
              'Resting along the stone border of the calm reflecting pond outside the cave mouth.',
            pitch: -16,
            yaw: -10,
            sortOrder: 2,
          },
          {
            label: 'Red Hibiscus',
            description:
              'Bunga Raya, Malaysia’s national flower, blooming beside the peaceful cliffside garden path.',
            pitch: -12,
            yaw: 84,
            sortOrder: 3,
          },
        ],
      },
    ],
  },
  {
    name: 'Cameron Highlands',
    state: 'Pahang',
    description:
      'Malaysia’s cool mountain hill station blanketed in rolling tea terraces, misty cloud forests, and bright greenhouse strawberry farms.',
    latitude: 4.4716,
    longitude: 101.3766,
    imageUrl: '/images/cameron-highlands.svg',
    requiredStamps: 2,
    attractions: [
      {
        name: 'Tea Plantation',
        description:
          'Endless emerald hills combed with neat rows of highland tea bushes swaying under crisp mountain skies.',
        funFact:
          'Commercial tea planting here began in the 1920s — including BOH Tea, founded in 1929 — thriving in the cool air of Camellia sinensis terraces.',
        panoramaUrl: null,
        sortOrder: 1,
        challenges: [
          {
            type: 'history',
            question:
              'In which decade were the first commercial tea plantations established in Cameron Highlands?',
            explanation:
              'Commercial tea estates started in the 1920s — including BOH Tea, founded in 1929 — taking advantage of cool highland temperatures.',
            points: 20,
            difficulty: 'easy',
            options: [
              { optionText: '1920s', isCorrect: true },
              { optionText: '1780s', isCorrect: false },
              { optionText: '1850s', isCorrect: false },
              { optionText: '1980s', isCorrect: false },
            ],
          },
          {
            type: 'trivia',
            question:
              'From which plant are Cameron Highlands tea leaves harvested?',
            explanation:
              'The neat green terraces are planted with Camellia sinensis, the same evergreen shrub used to make black, green, and oolong tea.',
            points: 25,
            difficulty: 'medium',
            options: [
              { optionText: 'Camellia sinensis', isCorrect: true },
              { optionText: 'Hibiscus rosa-sinensis', isCorrect: false },
              { optionText: 'Hevea brasiliensis', isCorrect: false },
              { optionText: 'Rafflesia', isCorrect: false },
            ],
          },
        ],
        hotspots: [
          {
            label: 'Woven Tea Basket',
            description:
              'Pluckers gather tender top shoots and buds into baskets carried along the steep rows.',
            pitch: -14,
            yaw: -78,
            sortOrder: 1,
          },
          {
            label: 'Porcelain Teacup',
            description:
              'A warm cup of highland black tea overlooking the misty emerald valley.',
            pitch: -12,
            yaw: 6,
            sortOrder: 2,
          },
          {
            label: 'Copper Teapot',
            description:
              'Freshly steeped tea keeps visitors cosy during cool highland mornings.',
            pitch: -13,
            yaw: 84,
            sortOrder: 3,
          },
        ],
      },
      {
        name: 'Mossy Forest',
        description:
          'An enchanting cloud forest near Gunung Brinchang where twisted trees are carpeted in velvety moss and cool mountain mist.',
        funFact:
          'Sitting around 2,000 metres above sea level, this misty forest shelters ferns, wild orchids, and pitcher plants along a protective wooden boardwalk.',
        panoramaUrl: null,
        sortOrder: 2,
        challenges: [
          {
            type: 'trivia',
            question:
              'Why is the Mossy Forest near Gunung Brinchang called a cloud forest?',
            explanation:
              'Sitting roughly 2,000 metres above sea level, low-lying clouds and mist drift through the trees almost constantly, keeping the moss lush.',
            points: 20,
            difficulty: 'easy',
            options: [
              { optionText: 'It is almost constantly wrapped in mist and clouds', isCorrect: true },
              { optionText: 'It floats in the sky', isCorrect: false },
              { optionText: 'It never receives rain', isCorrect: false },
              { optionText: 'It is covered in snow all year', isCorrect: false },
            ],
          },
          {
            type: 'trivia',
            question:
              'Which carnivorous plant is known to grow in the Mossy Forest?',
            explanation:
              'Cool-climate pitcher plants (Nepenthes) thrive in the damp misty forest and trap tiny insects inside their cup-shaped leaves.',
            points: 20,
            difficulty: 'easy',
            options: [
              { optionText: 'Pitcher plant', isCorrect: true },
              { optionText: 'Coconut palm', isCorrect: false },
              { optionText: 'Cactus', isCorrect: false },
              { optionText: 'Banana tree', isCorrect: false },
            ],
          },
        ],
        hotspots: [
          {
            label: 'Pitcher Plant',
            description:
              'A cool-climate Nepenthes plant that traps tiny insects inside its liquid-filled cup.',
            pitch: -13,
            yaw: -76,
            sortOrder: 1,
          },
          {
            label: 'Small Mountain Orchid',
            description:
              'A delicate highland bloom clinging to a damp, moss-draped tree trunk.',
            pitch: -11,
            yaw: -2,
            sortOrder: 2,
          },
          {
            label: 'Trail Compass',
            description:
              'Always handy when thick mountain clouds drift across the wooden boardwalk!',
            pitch: -15,
            yaw: 86,
            sortOrder: 3,
          },
        ],
      },
      {
        name: 'Strawberry Farm',
        description:
          'Bright hillside greenhouses lined with neat raised beds of sweet red strawberries growing in cool mountain air.',
        funFact:
          'Because strawberries thrive in cool weather, farms shelter their raised troughs under clear roofs so berries ripen all year round.',
        panoramaUrl: null,
        sortOrder: 3,
        challenges: [
          {
            type: 'trivia',
            question:
              'Why can strawberries grow year-round in Cameron Highlands?',
            explanation:
              'High elevation keeps Cameron Highlands cool all year, giving strawberries the milder temperatures they need instead of lowland tropical heat.',
            points: 20,
            difficulty: 'easy',
            options: [
              { optionText: 'The cool highland climate', isCorrect: true },
              { optionText: 'Saltwater breezes', isCorrect: false },
              { optionText: 'Desert sand', isCorrect: false },
              { optionText: 'Volcanic lava', isCorrect: false },
            ],
          },
          {
            type: 'culture',
            question:
              'How do most Cameron Highlands farms protect strawberry plants from heavy rain?',
            explanation:
              'Growers keep raised strawberry troughs beneath clear sheltered greenhouse roofs so heavy highland rain does not bruise or soak the fruit.',
            points: 20,
            difficulty: 'easy',
            options: [
              { optionText: 'Inside sheltered greenhouses', isCorrect: true },
              { optionText: 'In underwater tanks', isCorrect: false },
              { optionText: 'Inside deep caves', isCorrect: false },
              { optionText: 'On floating rafts', isCorrect: false },
            ],
          },
        ],
        hotspots: [
          {
            label: 'Ripe Red Strawberry',
            description:
              'Ready to be snipped straight from a raised trough inside the sunny greenhouse.',
            pitch: -14,
            yaw: -80,
            sortOrder: 1,
          },
          {
            label: 'Watering Can',
            description:
              'Helps keep rows of leafy strawberry plants fresh between mountain mists.',
            pitch: -15,
            yaw: 4,
            sortOrder: 2,
          },
          {
            label: 'Wooden Berry Crate',
            description:
              'Stacked on the farmstand counter waiting for freshly picked baskets of berries.',
            pitch: -12,
            yaw: 86,
            sortOrder: 3,
          },
        ],
      },
    ],
  },
  {
    name: 'Kuala Terengganu',
    state: 'Terengganu',
    description:
      'An East Coast riverfront city celebrated for gleaming riverside architecture, colourful batik and songket markets, and crystal-clear island reefs.',
    latitude: 5.3296,
    longitude: 103.137,
    imageUrl: '/images/kuala-terengganu.svg',
    requiredStamps: 3,
    attractions: [
      {
        name: 'Crystal Mosque',
        description:
          'A shimmering steel, glass, and crystal mosque on Wan Man Island overlooking the calm Terengganu River.',
        funFact:
          'Opened in 2008 inside the Islamic Heritage Park on Wan Man Island, its reflective panels mirror the changing East Coast sky and river water.',
        panoramaUrl: null,
        sortOrder: 1,
        challenges: [
          {
            type: 'trivia',
            question: 'On which river island in Kuala Terengganu does the Crystal Mosque stand?',
            explanation:
              'Opened in 2008 at the Islamic Heritage Park on Wan Man Island, the mosque overlooks the wide Terengganu River.',
            points: 20,
            difficulty: 'easy',
            options: [
              { optionText: 'Wan Man Island', isCorrect: true },
              { optionText: 'Langkawi Island', isCorrect: false },
              { optionText: 'Penang Island', isCorrect: false },
              { optionText: 'Pangkor Island', isCorrect: false },
            ],
          },
          {
            type: 'trivia',
            question: 'What materials give the Crystal Mosque its shimmering reflective appearance?',
            explanation:
              'Built from steel frames, reflective glass panels, and crystal elements, the mosque reflects daylight and surrounding river views.',
            points: 25,
            difficulty: 'medium',
            options: [
              { optionText: 'Steel, glass, and crystal', isCorrect: true },
              { optionText: 'Mudbrick and thatch', isCorrect: false },
              { optionText: 'Carved ice blocks', isCorrect: false },
              { optionText: 'Painted bamboo poles', isCorrect: false },
            ],
          },
        ],
        hotspots: [
          {
            label: 'Wooden River Boat',
            description:
              'A small coastal boat moored gently along the Terengganu River outside the heritage park.',
            pitch: -14,
            yaw: -82,
            sortOrder: 1,
          },
          {
            label: 'Woven Songket Ribbon',
            description:
              'A scrap of gold-threaded Terengganu songket cloth resting on the riverside park bench.',
            pitch: -16,
            yaw: -6,
            sortOrder: 2,
          },
          {
            label: 'River Egret',
            description:
              'A graceful white egret wading calmly among the green reeds along the riverbank.',
            pitch: -13,
            yaw: 86,
            sortOrder: 3,
          },
        ],
      },
      {
        name: 'Pasar Payang',
        description:
          'Kuala Terengganu’s lively central market by the river, brimming with hand-drawn batik, brassware, woven songket, and savoury snacks.',
        funFact:
          'Pasar Payang is widely said to take its name from the perahu payang, a traditional Terengganu fishing boat that once landed its catch near the market.',
        panoramaUrl: null,
        sortOrder: 2,
        challenges: [
          {
            type: 'culture',
            question: 'Which hand-decorated Malaysian textile is Pasar Payang especially famous for selling?',
            explanation:
              'Traditional Terengganu batik is drawn with hot wax and dyed in vibrant coastal colours, making it a prized craft sold at Pasar Payang.',
            points: 20,
            difficulty: 'easy',
            options: [
              { optionText: 'Terengganu batik', isCorrect: true },
              { optionText: 'Scottish tartan', isCorrect: false },
              { optionText: 'Irish tweed', isCorrect: false },
              { optionText: 'Flemish lace', isCorrect: false },
            ],
          },
          {
            type: 'culture',
            question: 'What savoury East Coast fish snack is widely sold around Kuala Terengganu and Pasar Payang?',
            explanation:
              'Keropok lekor is a chewy fish snack made from ground fish and sago flour, often sliced and fried crispy.',
            points: 20,
            difficulty: 'easy',
            options: [
              { optionText: 'Keropok lekor', isCorrect: true },
              { optionText: 'Cheese fondue', isCorrect: false },
              { optionText: 'Apple strudel', isCorrect: false },
              { optionText: 'Corn tortilla', isCorrect: false },
            ],
          },
        ],
        hotspots: [
          {
            label: 'Folded Batik Cloth',
            description:
              'Bright hand-stamped floral batik stacked neatly beside a market fabric stall.',
            pitch: -13,
            yaw: -78,
            sortOrder: 1,
          },
          {
            label: 'Brass Kettle',
            description:
              'Terengganu craftspeople have long been admired for gleaming hand-cast brassware.',
            pitch: -15,
            yaw: 4,
            sortOrder: 2,
          },
          {
            label: 'Basket of Keropok',
            description:
              'Freshly cooked keropok lekor ready to enjoy warm with tangy chilli dipping sauce.',
            pitch: -12,
            yaw: 84,
            sortOrder: 3,
          },
        ],
      },
      {
        name: 'Redang Island',
        description:
          'A turquoise marine park island off Terengganu famed for powdery white beaches, vibrant coral gardens, and nesting sea turtles.',
        funFact:
          'Surrounded by the South China Sea inside a protected marine park, Redang Island is a key nesting sanctuary for green sea turtles.',
        panoramaUrl: null,
        sortOrder: 3,
        challenges: [
          {
            type: 'trivia',
            question: 'Which sea surrounds Redang Island off the coast of Terengganu?',
            explanation:
              'Redang Island sits in the South China Sea northeast of Kuala Terengganu, protected inside the Terengganu marine park.',
            points: 20,
            difficulty: 'easy',
            options: [
              { optionText: 'South China Sea', isCorrect: true },
              { optionText: 'Mediterranean Sea', isCorrect: false },
              { optionText: 'Red Sea', isCorrect: false },
              { optionText: 'Baltic Sea', isCorrect: false },
            ],
          },
          {
            type: 'trivia',
            question: 'Which endangered marine reptile nests on protected beaches around Redang Island?',
            explanation:
              'Redang’s quiet sandy coves are important nesting beaches for green sea turtles monitored by local conservationists.',
            points: 25,
            difficulty: 'medium',
            options: [
              { optionText: 'Green sea turtle', isCorrect: true },
              { optionText: 'Alligator', isCorrect: false },
              { optionText: 'Walrus', isCorrect: false },
              { optionText: 'Emperor penguin', isCorrect: false },
            ],
          },
        ],
        hotspots: [
          {
            label: 'Green Sea Turtle',
            description:
              'Gliding gracefully over the shallow sandy seagrass near the reef edge.',
            pitch: -15,
            yaw: -80,
            sortOrder: 1,
          },
          {
            label: 'Coral Branch',
            description:
              'A small washed-up piece of bleached reef coral resting gently in the soft sand.',
            pitch: -16,
            yaw: 6,
            sortOrder: 2,
          },
          {
            label: 'Snorkel Mask',
            description:
              'Left beside the beach lounger after exploring Redang’s crystal-clear coral gardens.',
            pitch: -12,
            yaw: 84,
            sortOrder: 3,
          },
        ],
      },
    ],
  },
  {
    name: 'Kota Kinabalu',
    state: 'Sabah',
    description:
      'Sabah’s breezy Borneo capital framed by Malaysia’s tallest mountain peak, vibrant coral islands, and lively Sunday street markets.',
    latitude: 5.9804,
    longitude: 116.0735,
    imageUrl: '/images/kota-kinabalu.svg',
    requiredStamps: 4,
    attractions: [
      {
        name: 'Mount Kinabalu',
        description:
          'A towering granite massif rising above Kinabalu Park’s mossy cloud forests and misty valleys in Sabah.',
        funFact:
          'At 4,095 metres above sea level, Mount Kinabalu is Malaysia’s highest peak. In 2000, Kinabalu Park and Sarawak’s Gunung Mulu National Park became Malaysia’s first two UNESCO World Heritage Sites.',
        panoramaUrl: null,
        sortOrder: 1,
        challenges: [
          {
            type: 'trivia',
            question: 'How tall is Mount Kinabalu, Malaysia’s highest peak?',
            explanation:
              'Rising 4,095 metres above sea level in Sabah, Mount Kinabalu is the tallest peak in Malaysia and one of Southeast Asia’s highest.',
            points: 20,
            difficulty: 'easy',
            options: [
              { optionText: '4,095 metres', isCorrect: true },
              { optionText: '833 metres', isCorrect: false },
              { optionText: '1,250 metres', isCorrect: false },
              { optionText: '8,848 metres', isCorrect: false },
            ],
          },
          {
            type: 'history',
            question: 'In what year did Kinabalu Park become one of Malaysia’s first two UNESCO World Heritage Sites?',
            explanation:
              'Kinabalu Park was inscribed in 2000, alongside Gunung Mulu National Park in Sarawak, for its extraordinary plant and wildlife diversity.',
            points: 25,
            difficulty: 'medium',
            options: [
              { optionText: '2000', isCorrect: true },
              { optionText: '1970', isCorrect: false },
              { optionText: '1988', isCorrect: false },
              { optionText: '2019', isCorrect: false },
            ],
          },
        ],
        hotspots: [
          {
            label: 'Red Rhododendron',
            description:
              'A bright highland wildflower blooming in the cool mist along the Kinabalu Park trail.',
            pitch: -14,
            yaw: -78,
            sortOrder: 1,
          },
          {
            label: 'Wooden Trail Sign',
            description:
              'Guides hikers safely through the mountain forest toward the granite summit ridge.',
            pitch: -15,
            yaw: 2,
            sortOrder: 2,
          },
          {
            label: 'Mountain Hawk',
            description:
              'Soaring high above the cloud forest canopy on cool Sabah updrafts.',
            pitch: 12,
            yaw: 84,
            sortOrder: 3,
          },
        ],
      },
      {
        name: 'Tunku Abdul Rahman Park',
        description:
          'A sparkling cluster of five coral-fringed islands just a short boat ride off Kota Kinabalu’s waterfront.',
        funFact:
          'Named after Malaysia’s first Prime Minister, the marine park protects five islands: Gaya, Sapi, Manukan, Mamutik, and Sulug.',
        panoramaUrl: null,
        sortOrder: 2,
        challenges: [
          {
            type: 'trivia',
            question: 'How many islands make up Tunku Abdul Rahman Marine Park off Kota Kinabalu?',
            explanation:
              'The marine park covers five tropical islands — Gaya, Sapi, Manukan, Mamutik, and Sulug — all reachable within minutes by boat.',
            points: 20,
            difficulty: 'easy',
            options: [
              { optionText: '5 islands', isCorrect: true },
              { optionText: '2 islands', isCorrect: false },
              { optionText: '12 islands', isCorrect: false },
              { optionText: '20 islands', isCorrect: false },
            ],
          },
          {
            type: 'trivia',
            question: 'Which of these is one of the islands inside Tunku Abdul Rahman Park?',
            explanation:
              'Sapi Island is one of the five protected islands inside the park, loved for shallow coral snorkelling and white sandy coves.',
            points: 20,
            difficulty: 'easy',
            options: [
              { optionText: 'Sapi Island', isCorrect: true },
              { optionText: 'Langkawi Island', isCorrect: false },
              { optionText: 'Redang Island', isCorrect: false },
              { optionText: 'Tioman Island', isCorrect: false },
            ],
          },
        ],
        hotspots: [
          {
            label: 'Clownfish',
            description:
              'A bright striped reef fish darting playfully beside the wooden island jetty.',
            pitch: -15,
            yaw: -80,
            sortOrder: 1,
          },
          {
            label: 'Beach Flip-Flop',
            description:
              'Resting by the sunny tide line after a quick splash in the turquoise cove.',
            pitch: -16,
            yaw: 0,
            sortOrder: 2,
          },
          {
            label: 'Floating Buoy',
            description:
              'Marks the calm, safe swimming and snorkelling zone away from tour boats.',
            pitch: -13,
            yaw: 82,
            sortOrder: 3,
          },
        ],
      },
      {
        name: 'Gaya Street Sunday Market',
        description:
          'A cheerful weekly morning market filling tree-lined Gaya Street with Sabahan crafts, local coffee, flowers, and snacks.',
        funFact:
          'Every Sunday morning, Gaya Street closes to traffic and welcomes dozens of stalls selling local beadwork, woven hats, plants, and treats.',
        panoramaUrl: null,
        sortOrder: 3,
        challenges: [
          {
            type: 'culture',
            question: 'On which day of the week does the famous Gaya Street morning market take place?',
            explanation:
              'Every Sunday morning, Gaya Street closes to cars and turns into a bustling open-air market right in the heart of Kota Kinabalu.',
            points: 20,
            difficulty: 'easy',
            options: [
              { optionText: 'Sunday', isCorrect: true },
              { optionText: 'Tuesday', isCorrect: false },
              { optionText: 'Wednesday', isCorrect: false },
              { optionText: 'Friday', isCorrect: false },
            ],
          },
          {
            type: 'culture',
            question: 'Which Borneo handicrafts are commonly found at Gaya Street Sunday Market?',
            explanation:
              'Local Sabahan artisans bring colourful beadwork, woven bamboo baskets, traditional hats, and hand-crafted keepsakes to the stalls.',
            points: 20,
            difficulty: 'easy',
            options: [
              { optionText: 'Beadwork and woven baskets', isCorrect: true },
              { optionText: 'Alpine skis', isCorrect: false },
              { optionText: 'Porcelain snow globes', isCorrect: false },
              { optionText: 'Woollen kilts', isCorrect: false },
            ],
          },
        ],
        hotspots: [
          {
            label: 'Beaded Keychain',
            description:
              'Tiny colourful glass beads strung into traditional Sabahan diamond patterns.',
            pitch: -14,
            yaw: -76,
            sortOrder: 1,
          },
          {
            label: 'Potted Orchid',
            description:
              'Sabah is home to hundreds of wild orchid species celebrated by local growers.',
            pitch: -14,
            yaw: 6,
            sortOrder: 2,
          },
          {
            label: 'Woven Bamboo Hat',
            description:
              'Hand-woven wide sun hat keeping market visitors cool under the morning sun.',
            pitch: -12,
            yaw: 84,
            sortOrder: 3,
          },
        ],
      },
    ],
  },
  {
    name: 'Kuching',
    state: 'Sarawak',
    description:
      'Sarawak’s riverside capital on Borneo, known as the City of Cats, blending scenic waterfront bridges, rich indigenous cultures, and rainforest wildlife.',
    latitude: 1.5533,
    longitude: 110.3592,
    imageUrl: '/images/kuching.svg',
    requiredStamps: 4,
    attractions: [
      {
        name: 'Kuching Waterfront',
        description:
          'A breezy riverside promenade along the Sarawak River linking wooden river taxis with the curved golden Darul Hana Bridge.',
        funFact:
          'The S-shaped Darul Hana pedestrian bridge opened in 2017, connecting historic south Kuching with the villages across the Sarawak River.',
        panoramaUrl: null,
        sortOrder: 1,
        challenges: [
          {
            type: 'trivia',
            question: 'Which river runs alongside the Kuching Waterfront promenade?',
            explanation:
              'The Kuching Waterfront stretches along the south bank of the Sarawak River, crossed by traditional river taxis and the Darul Hana Bridge.',
            points: 20,
            difficulty: 'easy',
            options: [
              { optionText: 'Sarawak River', isCorrect: true },
              { optionText: 'Klang River', isCorrect: false },
              { optionText: 'Melaka River', isCorrect: false },
              { optionText: 'Perak River', isCorrect: false },
            ],
          },
          {
            type: 'culture',
            question: 'What fun nickname is Kuching famously known by across Malaysia?',
            explanation:
              'Kuching sounds like the Malay word for cat (kucing), so the city celebrates its nickname with cat statues and its own Cat Museum.',
            points: 20,
            difficulty: 'easy',
            options: [
              { optionText: 'City of Cats', isCorrect: true },
              { optionText: 'City of Penguins', isCorrect: false },
              { optionText: 'City of Windmills', isCorrect: false },
              { optionText: 'City of Ice', isCorrect: false },
            ],
          },
        ],
        hotspots: [
          {
            label: 'River Taxi Boat',
            description:
              'A traditional wooden perahu tambang ferrying neighbours across the Sarawak River.',
            pitch: -14,
            yaw: -80,
            sortOrder: 1,
          },
          {
            label: 'Brass Cat Figurine',
            description:
              'A cheerful miniature souvenir nodding to Kuching’s famous nickname, the City of Cats.',
            pitch: -15,
            yaw: -2,
            sortOrder: 2,
          },
          {
            label: 'Peppercorn Bunch',
            description:
              'Sarawak is world-famous for fragrant black and white peppercorns grown across the state.',
            pitch: -12,
            yaw: 86,
            sortOrder: 3,
          },
        ],
      },
      {
        name: 'Sarawak Cultural Village',
        description:
          'A tranquil living museum nestled below Mount Santubong showcasing seven traditional houses of Sarawak’s diverse communities.',
        funFact:
          'Set at the foot of Mount Santubong, the village displays authentic dwellings from the Iban, Bidayuh, Orang Ulu, Melanau, Malay, Penan, and Chinese communities.',
        panoramaUrl: null,
        sortOrder: 2,
        challenges: [
          {
            type: 'trivia',
            question: 'Which scenic mountain rises right behind the Sarawak Cultural Village?',
            explanation:
              'The living museum sits at the green forested base of Mount Santubong, a dramatic peak overlooking the Damai coast.',
            points: 20,
            difficulty: 'easy',
            options: [
              { optionText: 'Mount Santubong', isCorrect: true },
              { optionText: 'Mount Kinabalu', isCorrect: false },
              { optionText: 'Gunung Brinchang', isCorrect: false },
              { optionText: 'Gunung Mat Cincang', isCorrect: false },
            ],
          },
          {
            type: 'culture',
            question: 'Which traditional plucked boat-lute instrument comes from Sarawak’s Orang Ulu communities?',
            explanation:
              'The carved wooden sape produces gentle, rippling melodies played at cultural performances and festivals throughout Sarawak.',
            points: 25,
            difficulty: 'medium',
            options: [
              { optionText: 'The sape', isCorrect: true },
              { optionText: 'The bagpipes', isCorrect: false },
              { optionText: 'The accordion', isCorrect: false },
              { optionText: 'The trumpet', isCorrect: false },
            ],
          },
        ],
        hotspots: [
          {
            label: 'Woven Pua Cloth',
            description:
              'Intricately patterned ceremonial textile woven by master Iban artisans.',
            pitch: -13,
            yaw: -76,
            sortOrder: 1,
          },
          {
            label: 'Wooden Sape Lute',
            description:
              'A hand-carved boat-shaped instrument resting against the bamboo veranda railing.',
            pitch: -15,
            yaw: 4,
            sortOrder: 2,
          },
          {
            label: 'Rattan Basket',
            description:
              'Lightweight woven basket used for carrying forest harvests and crafts.',
            pitch: -12,
            yaw: 84,
            sortOrder: 3,
          },
        ],
      },
      {
        name: 'Semenggoh Wildlife Centre',
        description:
          'A protected rainforest sanctuary south of Kuching where rescued Bornean orangutans live freely among towering canopy trees.',
        funFact:
          'Established in 1975, Semenggoh rehabilitates orphaned or rescued Bornean orangutans so they can forage and roam safely in a semi-wild reserve.',
        panoramaUrl: null,
        sortOrder: 3,
        challenges: [
          {
            type: 'trivia',
            question: 'Which endangered great ape is cared for and rehabilitated at Semenggoh Wildlife Centre?',
            explanation:
              'Founded in 1975, Semenggoh helps rescued and orphaned Bornean orangutans learn to climb, forage, and live freely in the rainforest.',
            points: 20,
            difficulty: 'easy',
            options: [
              { optionText: 'Bornean orangutan', isCorrect: true },
              { optionText: 'Mountain gorilla', isCorrect: false },
              { optionText: 'Snow leopard', isCorrect: false },
              { optionText: 'Giant panda', isCorrect: false },
            ],
          },
          {
            type: 'culture',
            question: 'How should visitors behave when observing semi-wild orangutans at Semenggoh?',
            explanation:
              'Staying quiet and keeping a safe distance respects the orangutans’ natural behaviour and keeps both visitors and animals safe.',
            points: 20,
            difficulty: 'easy',
            options: [
              { optionText: 'Stay quiet and keep a safe distance', isCorrect: true },
              { optionText: 'Shout and run toward them', isCorrect: false },
              { optionText: 'Hand them packaged snacks', isCorrect: false },
              { optionText: 'Play loud music from phones', isCorrect: false },
            ],
          },
        ],
        hotspots: [
          {
            label: 'Wild Banana Bunch',
            description:
              'Fresh tropical fruit placed on the distant wooden feeding platform for visiting orangutans.',
            pitch: -14,
            yaw: -78,
            sortOrder: 1,
          },
          {
            label: 'Hornbill Feather',
            description:
              'A striking black-and-white feather drifting down from the canopy — Sarawak is the Land of the Hornbills!',
            pitch: -13,
            yaw: 4,
            sortOrder: 2,
          },
          {
            label: 'Forest Binoculars',
            description:
              'Ideal for spotting orangutans peacefully from a respectful viewing distance.',
            pitch: -12,
            yaw: 84,
            sortOrder: 3,
          },
        ],
      },
    ],
  },
];

const BADGE_SEEDS: BadgeSeedItem[] = [
  {
    name: 'First Clue',
    description: 'Solve your very first attraction challenge correctly.',
    icon: 'compass',
    ruleType: 'correct_answers',
    ruleValue: 1,
  },
  {
    name: 'Trivia Trailblazer',
    description: 'Solve 5 different attraction challenges across Malaysia.',
    icon: 'sparkles',
    ruleType: 'correct_answers',
    ruleValue: 5,
  },
  {
    name: 'Century Explorer',
    description: 'Collect 100 explorer points on your travel log.',
    icon: 'flame',
    ruleType: 'points',
    ruleValue: 100,
  },
  {
    name: 'Heritage Scholar',
    description: 'Reach 300 explorer points across Malaysian landmarks.',
    icon: 'award',
    ruleType: 'points',
    ruleValue: 300,
  },
  {
    name: 'First Ink Stamp',
    description: 'Complete every challenge in one destination to stamp your passport.',
    icon: 'stamp',
    ruleType: 'stamps',
    ruleValue: 1,
  },
  {
    name: 'Jalan-Jalan Trio',
    description: 'Earn passport stamps in 3 different destinations.',
    icon: 'compass',
    ruleType: 'stamps',
    ruleValue: 3,
  },
  {
    name: 'Grand Malaysia Stamper',
    description: 'Earn official passport stamps in all 9 WanderQuest destinations across Malaysia.',
    icon: 'trophy',
    ruleType: 'stamps',
    ruleValue: 9,
  },
  {
    name: 'Mata Helang',
    description: 'Complete 3 hidden-object hunts with eagle-eyed focus.',
    icon: 'eye',
    ruleType: 'hunts_completed',
    ruleValue: 3,
  },
];

export const DEFAULT_FREE_COVER_NAME = 'Classic Teal';

const SHOP_ITEM_SEEDS: Array<{
  name: string;
  category: 'hat' | 'outfit' | 'sticker' | 'cover';
  price: number;
  icon: string;
  description: string;
  isActive: boolean;
}> = [
  // Hats (3)
  {
    name: 'Straw Sun Hat',
    category: 'hat',
    price: 15,
    icon: 'straw-sun-hat',
    description: 'Breezy woven sun hat with a green ribbon for sunny Langkawi beaches.',
    isActive: true,
  },
  {
    name: 'Songkok',
    category: 'hat',
    price: 25,
    icon: 'songkok-cap',
    description: 'Smart velvet-black songkok trimmed with a golden heritage band.',
    isActive: true,
  },
  {
    name: 'Explorer Cap',
    category: 'hat',
    price: 20,
    icon: 'explorer-cap',
    description: 'Sturdy teal trail cap built for spotting birds in the Malaysian rainforest.',
    isActive: true,
  },
  // Outfits (3)
  {
    name: 'Batik Shirt',
    category: 'outfit',
    price: 30,
    icon: 'batik-shirt',
    description: 'Teal hand-stamped batik shirt decorated with bright marigold and hibiscus dots.',
    isActive: true,
  },
  {
    name: 'Rainforest Raincoat',
    category: 'outfit',
    price: 35,
    icon: 'rainforest-raincoat',
    description: 'Cheerful sunny-yellow hooded poncho ready for misty highland showers.',
    isActive: true,
  },
  {
    name: 'Hawker Apron',
    category: 'outfit',
    price: 25,
    icon: 'hawker-apron',
    description: 'Classic kopitiam striped apron with a handy front pocket for recipe notes.',
    isActive: true,
  },
  // Stickers (3)
  {
    name: 'Durian',
    category: 'sticker',
    price: 10,
    icon: 'durian-sticker',
    description: 'Spiky King of Fruits passport sticker with creamy golden flesh.',
    isActive: true,
  },
  {
    name: 'Hibiscus',
    category: 'sticker',
    price: 12,
    icon: 'hibiscus-sticker',
    description: 'Bright red Bunga Raya sticker — Malaysia’s iconic national flower.',
    isActive: true,
  },
  {
    name: 'Roti Canai',
    category: 'sticker',
    price: 10,
    icon: 'roti-canai-sticker',
    description: 'Flaky golden flatbread paired with a tiny bowl of tangy curry dhal.',
    isActive: true,
  },
  // Passport covers (3)
  {
    name: 'Classic Teal',
    category: 'cover',
    price: 0,
    icon: 'classic-teal-cover',
    description: 'The timeless WanderQuest MY teal passport cover — free for every explorer!',
    isActive: true,
  },
  {
    name: 'Twin Towers',
    category: 'cover',
    price: 40,
    icon: 'twin-towers-cover',
    description: 'Midnight-sky navy cover embossed with Kuala Lumpur’s gleaming twin spires.',
    isActive: true,
  },
  {
    name: 'Melaka Red',
    category: 'cover',
    price: 35,
    icon: 'melaka-red-cover',
    description: 'Rich terracotta-red cover inspired by Dutch Square’s historic buildings.',
    isActive: true,
  },
];

let seedPromise: Promise<void> | null = null;

// Bump when seeded content changes so existing databases receive the update.
const SEED_VERSION = '2026-12-25.visit-info-1';

async function runSeed(): Promise<void> {
  await prepareDatabase();
  await runAtomic(async (tx) => {
    // 1. Roles ('user', 'admin')
    await tx
      .insert(roles)
      .values([{ name: 'user' }, { name: 'admin' }])
      .onConflictDoNothing({ target: roles.name });

    const roleRows = await tx.select().from(roles);
    const userRole = roleRows.find((r) => r.name === 'user');
    const adminRole = roleRows.find((r) => r.name === 'admin');
    if (!userRole || !adminRole) {
      throw new Error('Failed to initialize default roles.');
    }

    // 2. Seeded accounts ('admin' and 'explorer')
    await ensureSeededAccounts(tx, userRole.id, adminRole.id);

    // Fast path: content for this SEED_VERSION was already written. On D1 every
    // query is an HTTPS round trip, so skipping ~450 idempotent queries keeps
    // server start-up quick after the first run.
    const [seedMeta] = await tx
      .select({ value: appMeta.value })
      .from(appMeta)
      .where(eq(appMeta.key, 'seed_version'))
      .limit(1);
    if (seedMeta?.value === SEED_VERSION) {
      return;
    }
    console.info(
      `[seed] Writing WanderQuest content (version ${SEED_VERSION})` +
        (getDbDriver() === 'd1' ? ' to Cloudflare D1. First run can take 1-2 minutes...' : '...')
    );

    await runContentSeed(tx);

    await tx
      .insert(appMeta)
      .values({ key: 'seed_version', value: SEED_VERSION })
      .onConflictDoUpdate({ target: appMeta.key, set: { value: SEED_VERSION } });
    console.info('[seed] Done.');
  });
}

async function ensureSeededAccounts(tx: Tx, userRoleId: number, adminRoleId: number) {
    await ensureSeededAccount(tx, {
      username: SEEDED_ADMIN_USERNAME,
      email: 'admin@wanderquest.my',
      displayName: 'Kancil Warden',
      roleId: adminRoleId,
      envKey: 'SEED_ADMIN_PASSWORD',
    });

    await ensureSeededAccount(tx, {
      username: SEEDED_EXPLORER_USERNAME,
      email: 'explorer@wanderquest.my',
      displayName: 'Aina Explorer',
      roleId: userRoleId,
      envKey: 'SEED_EXPLORER_PASSWORD',
    });
}

async function runContentSeed(tx: Tx): Promise<void> {
    // 3. Seeded Malaysian destinations, 3 attractions each, and attraction challenges + options
    for (const destSeed of DESTINATION_SEEDS) {
      await tx
        .insert(destinations)
        .values({
          name: destSeed.name,
          state: destSeed.state,
          description: destSeed.description,
          latitude: destSeed.latitude,
          longitude: destSeed.longitude,
          imageUrl: destSeed.imageUrl,
          requiredStamps: destSeed.requiredStamps ?? 0,
        })
        .onConflictDoNothing({ target: destinations.name });

      const [destRow] = await tx
        .select()
        .from(destinations)
        .where(eq(destinations.name, destSeed.name))
        .limit(1);

      if (!destRow) continue;

      const [{ count }] = await tx
        .select({ count: sql<number>`count(*)` })
        .from(attractions)
        .where(eq(attractions.destinationId, destRow.id));

      if (count === 0) {
        await tx.insert(attractions).values(
          destSeed.attractions.map((attr) => ({
            destinationId: destRow.id,
            name: attr.name,
            description: attr.description,
            funFact: attr.funFact,
            panoramaUrl: attr.panoramaUrl,
            sortOrder: attr.sortOrder,
            ...visitInfoFor(attr.name),
          }))
        );
      } else {
        for (const attr of destSeed.attractions) {
          // Existing databases: fill in "Plan your visit" info only where it is
          // still empty, so an admin's own edits are never overwritten.
          const info = visitInfoFor(attr.name);
          if (info.openingHours) {
            await tx
              .update(attractions)
              .set(info)
              .where(
                and(
                  eq(attractions.destinationId, destRow.id),
                  eq(attractions.name, attr.name),
                  isNull(attractions.openingHours)
                )
              );
          }
          if (attr.panoramaUrl) {
            await tx
              .update(attractions)
              .set({ panoramaUrl: attr.panoramaUrl })
              .where(
                and(
                  eq(attractions.destinationId, destRow.id),
                  eq(attractions.name, attr.name),
                  isNull(attractions.panoramaUrl)
                )
              );
          }
        }
      }

      // Seed challenges & options idempotently for each attraction
      // Transition unused KL Tower row to Batu Caves in-place so Kuala Lumpur stays at 3 attractions
      if (destSeed.name === 'Kuala Lumpur') {
        const [klTowerRow] = await tx
          .select({ id: attractions.id })
          .from(attractions)
          .where(
            and(
              eq(attractions.destinationId, destRow.id),
              eq(attractions.name, 'KL Tower (Menara KL)')
            )
          )
          .limit(1);
        const batuSeed = destSeed.attractions.find((a) => a.name === 'Batu Caves');
        if (klTowerRow && batuSeed) {
          await tx
            .update(attractions)
            .set({
              name: batuSeed.name,
              description: batuSeed.description,
              funFact: batuSeed.funFact,
              panoramaUrl: batuSeed.panoramaUrl,
              ...visitInfoFor(batuSeed.name),
            })
            .where(eq(attractions.id, klTowerRow.id));

          // Replace only its two seeded challenges cleanly (keeping attraction ID intact)
          await tx.delete(challenges).where(eq(challenges.attractionId, klTowerRow.id));
        }
      }

      const attrRows = await tx
        .select({ id: attractions.id, name: attractions.name })
        .from(attractions)
        .where(eq(attractions.destinationId, destRow.id));

      for (const attrSeed of destSeed.attractions) {
        const attrRow = attrRows.find((a) => a.name === attrSeed.name);
        if (!attrRow) continue;

        const [{ challengeCount }] = await tx
          .select({ challengeCount: sql<number>`count(*)` })
          .from(challenges)
          .where(eq(challenges.attractionId, attrRow.id));

        if (challengeCount === 0) {
          for (const chSeed of attrSeed.challenges) {
            const [insertedChallenge] = await tx
              .insert(challenges)
              .values({
                attractionId: attrRow.id,
                type: chSeed.type,
                question: chSeed.question,
                explanation: chSeed.explanation,
                imageUrl: null,
                points: chSeed.points,
                difficulty: chSeed.difficulty,
                isAiGenerated: false,
              })
              .returning({ id: challenges.id });

            if (insertedChallenge && chSeed.options.length > 0) {
              await tx.insert(challengeOptions).values(
                chSeed.options.map((opt) => ({
                  challengeId: insertedChallenge.id,
                  optionText: opt.optionText,
                  isCorrect: opt.isCorrect,
                }))
              );
            }
          }
        } else {
          // Backfill missing explanations on existing seeded challenges without overwriting admin edits
          for (const chSeed of attrSeed.challenges) {
            await tx
              .update(challenges)
              .set({ explanation: chSeed.explanation })
              .where(
                and(
                  eq(challenges.attractionId, attrRow.id),
                  eq(challenges.question, chSeed.question),
                  eq(challenges.isAiGenerated, false),
                  isNull(challenges.explanation)
                )
              );
          }
        }

        // Seed 3 hidden panorama hotspots idempotently per attraction
        const [{ hotspotCount }] = await tx
          .select({ hotspotCount: sql<number>`count(*)` })
          .from(hotspots)
          .where(eq(hotspots.attractionId, attrRow.id));

        if (hotspotCount === 0 && attrSeed.hotspots.length > 0) {
          await tx.insert(hotspots).values(
            attrSeed.hotspots.map((hs) => ({
              attractionId: attrRow.id,
              label: hs.label,
              description: hs.description,
              pitch: hs.pitch,
              yaw: hs.yaw,
              sortOrder: hs.sortOrder,
            }))
          );
        } else if (
          attrSeed.hotspots.length > 0 &&
          (destSeed.name === 'George Town' ||
            destSeed.name === 'Melaka City' ||
            destSeed.name === 'Kuala Lumpur')
        ) {
          // Keep the original 3 cities' scene objects synced in-place; leave new destinations freely editable by admins
          for (const hs of attrSeed.hotspots) {
            await tx
              .update(hotspots)
              .set({
                label: hs.label,
                description: hs.description,
                pitch: hs.pitch,
                yaw: hs.yaw,
              })
              .where(
                and(
                  eq(hotspots.attractionId, attrRow.id),
                  eq(hotspots.sortOrder, hs.sortOrder)
                )
              );
          }
        }
      }
    }

    // 3b. Correct facts in rows created by older seed versions
    await applyContentCorrections(tx);

    // 4. Seed badges (points, stamps, correct_answers, hunts_completed rules)
    await tx
      .insert(badges)
      .values(
        BADGE_SEEDS.map((b) => ({
          name: b.name,
          description: b.description,
          icon: b.icon,
          ruleType: b.ruleType,
          ruleValue: b.ruleValue,
        }))
      )
      .onConflictDoNothing({ target: badges.name });

    // 5. Seed 12 Kedai Kancil shop items (idempotent, preserves admin edits)
    await tx
      .insert(shopItems)
      .values(
        SHOP_ITEM_SEEDS.map((item) => ({
          name: item.name,
          category: item.category,
          price: item.price,
          icon: item.icon,
          description: item.description,
          isActive: item.isActive,
        }))
      )
      .onConflictDoNothing({ target: shopItems.name });

    // 6. Grant the free Classic Teal passport cover to every existing user
    const [classicCover] = await tx
      .select({ id: shopItems.id })
      .from(shopItems)
      .where(eq(shopItems.name, DEFAULT_FREE_COVER_NAME))
      .limit(1);

    if (classicCover) {
      const allUsers = await tx.select({ id: users.id }).from(users);
      const coverItemRows = await tx
        .select({ id: shopItems.id })
        .from(shopItems)
        .where(eq(shopItems.category, 'cover'));
      const coverIds = new Set(coverItemRows.map((c) => c.id));

      for (const u of allUsers) {
        const ownedCoverRows = await tx
          .select({ itemId: userItems.itemId, equipped: userItems.equipped })
          .from(userItems)
          .where(eq(userItems.userId, u.id));
        const hasAnyEquippedCover = ownedCoverRows.some(
          (row) => row.equipped && coverIds.has(row.itemId)
        );
        const alreadyOwnsClassic = ownedCoverRows.some(
          (row) => row.itemId === classicCover.id
        );
        if (!alreadyOwnsClassic) {
          await tx
            .insert(userItems)
            .values({
              userId: u.id,
              itemId: classicCover.id,
              equipped: !hasAnyEquippedCover,
            })
            .onConflictDoNothing();
        }
      }
    }
}

// Fixes for facts in earlier seed versions. Each update only runs when the row
// still holds the exact old text, so any admin edits are left untouched.
const CONTENT_CORRECTIONS: Array<{
  table: 'attractions.funFact' | 'challenges.question' | 'challenges.explanation';
  from: string;
  to: string;
}> = [
  {
    table: 'attractions.funFact',
    from: 'Malaysia’s independence flag was first raised on Merdeka Square at the stroke of midnight on 31 August 1957.',
    to: 'The Federation of Malaya’s flag was first raised on Merdeka Square (then the Selangor Club Padang) at the stroke of midnight on 31 August 1957. Malaysia itself was formed later, on 16 September 1963.',
  },
  {
    table: 'challenges.question',
    from: 'On what historic date was Malaysia’s independence flag first raised at Merdeka Square?',
    to: 'On what historic date was the Federation of Malaya’s flag first raised at Merdeka Square to mark independence?',
  },
  {
    table: 'attractions.funFact',
    from: 'At 4,095 metres above sea level, Mount Kinabalu is Malaysia’s highest peak, and Kinabalu Park became Malaysia’s first UNESCO World Heritage Site in 2000.',
    to: 'At 4,095 metres above sea level, Mount Kinabalu is Malaysia’s highest peak. In 2000, Kinabalu Park and Sarawak’s Gunung Mulu National Park became Malaysia’s first two UNESCO World Heritage Sites.',
  },
  {
    table: 'challenges.question',
    from: 'In what year was Kinabalu Park named Malaysia’s first UNESCO World Heritage Site?',
    to: 'In what year did Kinabalu Park become one of Malaysia’s first two UNESCO World Heritage Sites?',
  },
  {
    table: 'challenges.explanation',
    from: 'Kinabalu Park was inscribed as Malaysia’s very first UNESCO World Heritage Site in 2000 for its extraordinary plant and wildlife diversity.',
    to: 'Kinabalu Park was inscribed in 2000, alongside Gunung Mulu National Park in Sarawak, for its extraordinary plant and wildlife diversity.',
  },
  {
    table: 'attractions.funFact',
    from: 'Pasar Payang takes its name from the traditional Terengganu fishing boat (perahu payang) that once unloaded daily catches right beside the market.',
    to: 'Pasar Payang is widely said to take its name from the perahu payang, a traditional Terengganu fishing boat that once landed its catch near the market.',
  },
];

async function applyContentCorrections(
  tx: Tx
): Promise<void> {
  for (const fix of CONTENT_CORRECTIONS) {
    if (fix.table === 'attractions.funFact') {
      await tx.update(attractions).set({ funFact: fix.to }).where(eq(attractions.funFact, fix.from));
    } else if (fix.table === 'challenges.question') {
      await tx
        .update(challenges)
        .set({ question: fix.to })
        .where(and(eq(challenges.question, fix.from), eq(challenges.isAiGenerated, false)));
    } else {
      await tx
        .update(challenges)
        .set({ explanation: fix.to })
        .where(and(eq(challenges.explanation, fix.from), eq(challenges.isAiGenerated, false)));
    }
  }

  // "Grand Malaysia Stamper" originally said "all 3 cities"; there are now 9 destinations.
  await tx
    .update(badges)
    .set({
      description: 'Earn official passport stamps in all 9 WanderQuest destinations across Malaysia.',
      ruleValue: 9,
    })
    .where(
      and(
        eq(badges.name, 'Grand Malaysia Stamper'),
        eq(badges.description, 'Earn official passport stamps in all 3 Malaysian heritage cities.')
      )
    );
}

export async function ensureDatabaseSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = runSeed().catch((err) => {
      seedPromise = null;
      console.error('Database seed error:', err);
      throw new Error('Database initialization failed.');
    });
  }
  return seedPromise;
}
