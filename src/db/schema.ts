import { sql } from 'drizzle-orm';
import {
  index,
  integer,
  primaryKey,
  real,
  sqliteTable,
  text,
  uniqueIndex,
} from 'drizzle-orm/sqlite-core';

/*
 * WanderQuest MY database schema (Drizzle ORM, SQLite dialect).
 * Runs on Cloudflare D1 in the cloud and on a local SQLite file for development.
 *
 * SQLite has no native boolean or timestamp types, so Drizzle maps:
 *   boolean   -> INTEGER 0/1        (integer(..., { mode: 'boolean' }))
 *   timestamp -> INTEGER epoch ms   (integer(..., { mode: 'timestamp_ms' }))
 */

const id = () => integer('id').primaryKey({ autoIncrement: true });
const bool = (name: string) => integer(name, { mode: 'boolean' });
const timestamp = (name: string) => integer(name, { mode: 'timestamp_ms' });
const createdNow = (name: string) =>
  timestamp(name)
    .notNull()
    .$defaultFn(() => new Date());

export const roles = sqliteTable('roles', {
  id: id(),
  name: text('name').notNull().unique(),
});

export const users = sqliteTable('users', {
  id: id(),
  username: text('username').notNull().unique(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  displayName: text('display_name').notNull(),
  roleId: integer('role_id')
    .notNull()
    .references(() => roles.id, { onDelete: 'cascade' }),
  xp: integer('xp').notNull().default(0),
  level: integer('level').notNull().default(1),
  totalPoints: integer('total_points').notNull().default(0),
  coins: integer('coins').notNull().default(0),
  streakDays: integer('streak_days').notNull().default(0),
  comboStreak: integer('combo_streak').notNull().default(0),
  lastCorrectDate: text('last_correct_date'),
  lastDailyBonusDate: text('last_daily_bonus_date'),
  makanMatchBestScore: integer('makan_match_best_score').notNull().default(0),
  lastActiveDate: timestamp('last_active_date'),
  createdAt: createdNow('created_at'),
  lastLogin: timestamp('last_login'),
});

export const sessions = sqliteTable('sessions', {
  id: text('id').primaryKey(),
  userId: integer('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  lastActivityAt: createdNow('last_activity_at'),
  expiresAt: timestamp('expires_at').notNull(),
  createdAt: createdNow('created_at'),
});

export const destinations = sqliteTable('destinations', {
  id: id(),
  name: text('name').notNull().unique(),
  state: text('state').notNull(),
  description: text('description').notNull(),
  latitude: real('latitude').notNull(),
  longitude: real('longitude').notNull(),
  imageUrl: text('image_url').notNull(),
  requiredStamps: integer('required_stamps').notNull().default(0),
});

export const attractions = sqliteTable('attractions', {
  id: id(),
  destinationId: integer('destination_id')
    .notNull()
    .references(() => destinations.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  description: text('description').notNull(),
  funFact: text('fun_fact').notNull(),
  panoramaUrl: text('panorama_url'),
  sortOrder: integer('sort_order').notNull().default(1),
  // Real-world "Plan your visit" info (nullable: admin-created stops may not have it yet)
  openingHours: text('opening_hours'),
  entryFee: text('entry_fee'),
  gettingThere: text('getting_there'),
  bestTime: text('best_time'),
  officialUrl: text('official_url'),
  visitInfoCheckedAt: text('visit_info_checked_at'),
});

export const challenges = sqliteTable('challenges', {
  id: id(),
  attractionId: integer('attraction_id')
    .notNull()
    .references(() => attractions.id, { onDelete: 'cascade' }),
  type: text('type').notNull(),
  question: text('question').notNull(),
  imageUrl: text('image_url'),
  points: integer('points').notNull().default(25),
  difficulty: text('difficulty').notNull().default('easy'),
  isAiGenerated: bool('is_ai_generated').notNull().default(false),
  explanation: text('explanation'),
  generatedForUserId: integer('generated_for_user_id').references(() => users.id, {
    onDelete: 'cascade',
  }),
});

export const challengeOptions = sqliteTable('challenge_options', {
  id: id(),
  challengeId: integer('challenge_id')
    .notNull()
    .references(() => challenges.id, { onDelete: 'cascade' }),
  optionText: text('option_text').notNull(),
  isCorrect: bool('is_correct').notNull().default(false),
});

export const attempts = sqliteTable(
'attempts',
{
  id: id(),
  userId: integer('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  challengeId: integer('challenge_id')
    .notNull()
    .references(() => challenges.id, { onDelete: 'cascade' }),
  optionId: integer('option_id').references(() => challengeOptions.id, {
    onDelete: 'cascade',
  }),
  isCorrect: bool('is_correct').notNull(),
  pointsAwarded: integer('points_awarded').notNull().default(0),
  attemptedAt: createdNow('attempted_at'),
},
(table) => [
  // A player can hold at most ONE correct attempt per challenge. This is what
  // guarantees points are awarded only once, even without database transactions.
  uniqueIndex('attempts_one_correct_per_user_idx')
    .on(table.userId, table.challengeId)
    .where(sql`${table.isCorrect} = 1`),
  index('attempts_user_idx').on(table.userId),
]);

export const passportStamps = sqliteTable(
  'passport_stamps',
  {
    userId: integer('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    destinationId: integer('destination_id')
      .notNull()
      .references(() => destinations.id, { onDelete: 'cascade' }),
    stampedAt: createdNow('stamped_at'),
  },
  (table) => [primaryKey({ columns: [table.userId, table.destinationId] })]
);

export const badges = sqliteTable('badges', {
  id: id(),
  name: text('name').notNull().unique(),
  description: text('description').notNull(),
  icon: text('icon').notNull(),
  ruleType: text('rule_type').notNull(),
  ruleValue: integer('rule_value').notNull(),
});

export const userBadges = sqliteTable(
  'user_badges',
  {
    userId: integer('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    badgeId: integer('badge_id')
      .notNull()
      .references(() => badges.id, { onDelete: 'cascade' }),
    earnedAt: createdNow('earned_at'),
  },
  (table) => [primaryKey({ columns: [table.userId, table.badgeId] })]
);

export const hotspots = sqliteTable('hotspots', {
  id: id(),
  attractionId: integer('attraction_id')
    .notNull()
    .references(() => attractions.id, { onDelete: 'cascade' }),
  label: text('label').notNull(),
  description: text('description').notNull(),
  pitch: real('pitch').notNull(),
  yaw: real('yaw').notNull(),
  sortOrder: integer('sort_order').notNull().default(1),
});

export const userHotspotFinds = sqliteTable(
  'user_hotspot_finds',
  {
    userId: integer('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    hotspotId: integer('hotspot_id')
      .notNull()
      .references(() => hotspots.id, { onDelete: 'cascade' }),
    foundAt: createdNow('found_at'),
  },
  (table) => [primaryKey({ columns: [table.userId, table.hotspotId] })]
);

export const hotspotHuntCompletions = sqliteTable(
  'hotspot_hunt_completions',
  {
    userId: integer('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    attractionId: integer('attraction_id')
      .notNull()
      .references(() => attractions.id, { onDelete: 'cascade' }),
    bestTimeSec: integer('best_time_sec').notNull(),
    bestStars: integer('best_stars').notNull(),
    bestDecoysClicked: integer('best_decoys_clicked').notNull().default(0),
    completedCount: integer('completed_count').notNull().default(1),
    firstCompletedAt: createdNow('first_completed_at'),
    lastCompletedAt: createdNow('last_completed_at'),
  },
  (table) => [primaryKey({ columns: [table.userId, table.attractionId] })]
);

export const makanMatchRuns = sqliteTable('makan_match_runs', {
  id: id(),
  userId: integer('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  startedAt: createdNow('started_at'),
  submittedAt: timestamp('submitted_at'),
  score: integer('score'),
  correctCount: integer('correct_count'),
  timeRemainingSec: integer('time_remaining_sec'),
});

export const storyChapters = sqliteTable(
  'story_chapters',
  {
    id: id(),
    userId: integer('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    destinationId: integer('destination_id')
      .notNull()
      .references(() => destinations.id, { onDelete: 'cascade' }),
    chapterNumber: integer('chapter_number').notNull(),
    title: text('title').notNull(),
    body: text('body').notNull(),
    createdAt: createdNow('created_at'),
  },
  (table) => [
    uniqueIndex('story_chapters_user_dest_idx').on(table.userId, table.destinationId),
  ]
);

export const postcards = sqliteTable(
  'postcards',
  {
    id: id(),
    userId: integer('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    destinationId: integer('destination_id')
      .notNull()
      .references(() => destinations.id, { onDelete: 'cascade' }),
    caption: text('caption').notNull(),
    imageDataUrl: text('image_data_url').notNull(),
    createdDateKey: text('created_date_key').notNull(),
    createdAt: createdNow('created_at'),
  },
  (table) => [
    index('postcards_user_date_idx').on(table.userId, table.createdDateKey),
  ]
);

export const shopItems = sqliteTable('shop_items', {
  id: id(),
  name: text('name').notNull().unique(),
  category: text('category').notNull(),
  price: integer('price').notNull().default(0),
  icon: text('icon').notNull(),
  description: text('description').notNull(),
  isActive: bool('is_active').notNull().default(true),
});

export const userItems = sqliteTable(
  'user_items',
  {
    userId: integer('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    itemId: integer('item_id')
      .notNull()
      .references(() => shopItems.id, { onDelete: 'cascade' }),
    equipped: bool('equipped').notNull().default(false),
    boughtAt: createdNow('bought_at'),
  },
  (table) => [primaryKey({ columns: [table.userId, table.itemId] })]
);

// Small key/value table used by the seeder to remember which seed version
// has already been applied, so startup does not re-run hundreds of queries.
export const appMeta = sqliteTable('app_meta', {
  key: text('key').primaryKey(),
  value: text('value').notNull(),
});
