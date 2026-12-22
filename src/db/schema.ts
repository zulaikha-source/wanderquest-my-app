import {
  boolean,
  doublePrecision,
  index,
  integer,
  pgTable,
  primaryKey,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

export const roles = pgTable('roles', {
  id: serial('id').primaryKey(),
  name: text('name').notNull().unique(),
});

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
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
  lastActiveDate: timestamp('last_active_date', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  lastLogin: timestamp('last_login', { withTimezone: true }),
});

export const sessions = pgTable('sessions', {
  id: text('id').primaryKey(),
  userId: integer('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  lastActivityAt: timestamp('last_activity_at', { withTimezone: true }).notNull().defaultNow(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const destinations = pgTable('destinations', {
  id: serial('id').primaryKey(),
  name: text('name').notNull().unique(),
  state: text('state').notNull(),
  description: text('description').notNull(),
  latitude: doublePrecision('latitude').notNull(),
  longitude: doublePrecision('longitude').notNull(),
  imageUrl: text('image_url').notNull(),
  requiredStamps: integer('required_stamps').notNull().default(0),
});

export const attractions = pgTable('attractions', {
  id: serial('id').primaryKey(),
  destinationId: integer('destination_id')
    .notNull()
    .references(() => destinations.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  description: text('description').notNull(),
  funFact: text('fun_fact').notNull(),
  panoramaUrl: text('panorama_url'),
  sortOrder: integer('sort_order').notNull().default(1),
});

export const challenges = pgTable('challenges', {
  id: serial('id').primaryKey(),
  attractionId: integer('attraction_id')
    .notNull()
    .references(() => attractions.id, { onDelete: 'cascade' }),
  type: text('type').notNull(),
  question: text('question').notNull(),
  imageUrl: text('image_url'),
  points: integer('points').notNull().default(25),
  difficulty: text('difficulty').notNull().default('easy'),
  isAiGenerated: boolean('is_ai_generated').notNull().default(false),
  explanation: text('explanation'),
  generatedForUserId: integer('generated_for_user_id').references(() => users.id, {
    onDelete: 'cascade',
  }),
});

export const challengeOptions = pgTable('challenge_options', {
  id: serial('id').primaryKey(),
  challengeId: integer('challenge_id')
    .notNull()
    .references(() => challenges.id, { onDelete: 'cascade' }),
  optionText: text('option_text').notNull(),
  isCorrect: boolean('is_correct').notNull().default(false),
});

export const attempts = pgTable('attempts', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  challengeId: integer('challenge_id')
    .notNull()
    .references(() => challenges.id, { onDelete: 'cascade' }),
  optionId: integer('option_id').references(() => challengeOptions.id, {
    onDelete: 'cascade',
  }),
  isCorrect: boolean('is_correct').notNull(),
  pointsAwarded: integer('points_awarded').notNull().default(0),
  attemptedAt: timestamp('attempted_at', { withTimezone: true }).notNull().defaultNow(),
});

export const passportStamps = pgTable(
  'passport_stamps',
  {
    userId: integer('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    destinationId: integer('destination_id')
      .notNull()
      .references(() => destinations.id, { onDelete: 'cascade' }),
    stampedAt: timestamp('stamped_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.destinationId] })]
);

export const badges = pgTable('badges', {
  id: serial('id').primaryKey(),
  name: text('name').notNull().unique(),
  description: text('description').notNull(),
  icon: text('icon').notNull(),
  ruleType: text('rule_type').notNull(),
  ruleValue: integer('rule_value').notNull(),
});

export const userBadges = pgTable(
  'user_badges',
  {
    userId: integer('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    badgeId: integer('badge_id')
      .notNull()
      .references(() => badges.id, { onDelete: 'cascade' }),
    earnedAt: timestamp('earned_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.badgeId] })]
);

export const hotspots = pgTable('hotspots', {
  id: serial('id').primaryKey(),
  attractionId: integer('attraction_id')
    .notNull()
    .references(() => attractions.id, { onDelete: 'cascade' }),
  label: text('label').notNull(),
  description: text('description').notNull(),
  pitch: doublePrecision('pitch').notNull(),
  yaw: doublePrecision('yaw').notNull(),
  sortOrder: integer('sort_order').notNull().default(1),
});

export const userHotspotFinds = pgTable(
  'user_hotspot_finds',
  {
    userId: integer('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    hotspotId: integer('hotspot_id')
      .notNull()
      .references(() => hotspots.id, { onDelete: 'cascade' }),
    foundAt: timestamp('found_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.hotspotId] })]
);

export const hotspotHuntCompletions = pgTable(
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
    firstCompletedAt: timestamp('first_completed_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    lastCompletedAt: timestamp('last_completed_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.attractionId] })]
);

export const makanMatchRuns = pgTable('makan_match_runs', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  startedAt: timestamp('started_at', { withTimezone: true }).notNull().defaultNow(),
  submittedAt: timestamp('submitted_at', { withTimezone: true }),
  score: integer('score'),
  correctCount: integer('correct_count'),
  timeRemainingSec: integer('time_remaining_sec'),
});

export const storyChapters = pgTable(
  'story_chapters',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    destinationId: integer('destination_id')
      .notNull()
      .references(() => destinations.id, { onDelete: 'cascade' }),
    chapterNumber: integer('chapter_number').notNull(),
    title: text('title').notNull(),
    body: text('body').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('story_chapters_user_dest_idx').on(table.userId, table.destinationId),
  ]
);

export const postcards = pgTable(
  'postcards',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    destinationId: integer('destination_id')
      .notNull()
      .references(() => destinations.id, { onDelete: 'cascade' }),
    caption: text('caption').notNull(),
    imageDataUrl: text('image_data_url').notNull(),
    createdDateKey: text('created_date_key').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('postcards_user_date_idx').on(table.userId, table.createdDateKey),
  ]
);

export const shopItems = pgTable('shop_items', {
  id: serial('id').primaryKey(),
  name: text('name').notNull().unique(),
  category: text('category').notNull(),
  price: integer('price').notNull().default(0),
  icon: text('icon').notNull(),
  description: text('description').notNull(),
  isActive: boolean('is_active').notNull().default(true),
});

export const userItems = pgTable(
  'user_items',
  {
    userId: integer('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    itemId: integer('item_id')
      .notNull()
      .references(() => shopItems.id, { onDelete: 'cascade' }),
    equipped: boolean('equipped').notNull().default(false),
    boughtAt: timestamp('bought_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.itemId] })]
);
