# WanderQuest MY

**WanderQuest MY** is an interactive Malaysian travel, heritage, and culinary adventure web application. Explorers travel across Malaysia on an interactive map, inspect 360° attraction panoramas, solve trivia challenges, hunt for hidden panorama hotspots, play the *Makan Match* culinary mini-game, chat with **Kancil** (an AI mousedeer tour guide powered by Gemini), unlock passport stamps, collect badges, climb the leaderboard, read their personalized *"The Lost Keris"* storybook, generate illustrated postcards, and build real-world Malaysian travel itineraries.

---

## Table of Contents

- [Setup Steps](#setup-steps)
- [Architecture](#architecture)
- [Database Tables](#database-tables)
- [API Routes](#api-routes)
- [Security Measures](#security-measures)
- [How to Run the Tests](#how-to-run-the-tests)
- [Known Limitations & Remaining Items](#known-limitations--remaining-items)

---

## Setup Steps

### Prerequisites
- **Node.js 22+** and **npm**
- **Database**: a **Cloudflare D1** (SQLite) database for the shared/cloud setup, or nothing at all for local development (a SQLite file `local.db` is created automatically)
- **Gemini API key** (`GEMINI_API_KEY`) for Kancil chat/TTS, bonus rounds, admin challenge drafting, story chapters, postcard generation, and real-trip planning

### Environment Configuration
Copy `.env.example` to `.env` and populate the required values (never commit `.env` or put secrets in `VITE_*` variables):

```env
GEMINI_API_KEY="your-server-side-gemini-api-key"
APP_URL="http://localhost:3000"

# "d1" = Cloudflare D1 in the cloud, "local" = SQLite file local.db
DB_DRIVER="d1"
CLOUDFLARE_ACCOUNT_ID="your-cloudflare-account-id"
CLOUDFLARE_D1_DATABASE_ID="your-d1-database-id"
CLOUDFLARE_D1_TOKEN="api-token-with-D1-edit-permission"

# Required: passwords for the seeded 'admin' and 'explorer' accounts (no built-in defaults).
# Quote them, especially if they contain #.
SEED_ADMIN_PASSWORD="choose-a-strong-secret-1"
SEED_EXPLORER_PASSWORD="choose-another-secret-2"
# Optional: set to "true" for one restart to reset those accounts to the values above
RESET_SEED_PASSWORDS=""
```

### Install & Run

1. **Install dependencies**:
   ```bash
   npm install
   ```
2. **Create the tables** with Drizzle ORM (first time, and whenever `src/db/schema.ts` changes):
   ```bash
   npx drizzle-kit push --config=src/db/drizzle.config.ts
   ```
3. **Start the development server** (automatically seeds destinations, attractions, challenges, hotspots, badges, shop items and starter accounts on the first start; on D1 the first start takes about 1-2 minutes):
   ```bash
   npm run dev
   ```
   The Express + Vite dev server runs on **port 3000** (`http://localhost:3000`).
4. **Build and run in production**:
   ```bash
   npm run build
   npm start
   ```

### Realistic content

- **Real photos**: destination and attraction photos are loaded at runtime from Wikimedia Commons (free licences only) by `server/services/placePhotoService.ts`, cached for 24 hours, and shown with the photographer and licence credit. Without internet the original illustrations are used automatically.
- **Plan your visit**: every attraction has real opening hours, entry fees, transport and best-time-to-visit info (researched December 2026, `server/db/visitInfo.ts`). The page always shows the "checked on" date and a link to the official site. Admins can edit these fields in the Attractions tab.
- **Photo hidden-object hunt**: the hunt scene uses the real attraction photo as its backdrop (players can switch back to the illustration).

---

## Architecture

WanderQuest MY uses a **React + TypeScript + Tailwind CSS** client served alongside an **Express + Drizzle ORM + SQLite (Cloudflare D1)** backend on a single origin (port 3000):

- **Frontend (`/src`)**
  - **Entry & Routing**: React 19 + Vite SPA (`src/App.tsx`) managing authenticated explorer views (`Map`, `Destination`, `Makan Match`, `Storybook`, `Passport`, `Kedai Kancil` shop, `Leaderboard`, `Admin Panel`) and the public explorer/auth landing flow.
  - **Interactive Map**: `RealLeafletMap.tsx` + `MapExplorerPage.tsx` using **Leaflet** and OpenStreetMap tiles with custom stamped/unstamped destination markers, fly-to transitions, and a travelling plane animation.
  - **360° Panoramas & Hotspots**: `PannellumViewer.tsx` wrapping **Pannellum** for equirectangular 360° scenes, illustrated fallback scenes when an attraction lacks a panorama, and clickable hidden-object hotspots.
  - **Game UI & Audio**: Sound effects synthesized via Web Audio API, floating score/combo feedback, confetti & ink-stamp animations, Kancil floating chat + TTS playback (`KancilChatWidget.tsx`), Storybook page-flip view (`StorybookPage.tsx`), Postcard Studio (`PostcardStudioModal.tsx`), and Real-Trip Planner (`TripPlannerSection.tsx`).
- **Backend (`/server`)**
  - **App Factory & Server Entry**: `server/app.ts` builds the Express application (Helmet CSP, cookie parser, 64 KB JSON body limit, CSRF origin check, API routers, error handler); `server.ts` mounts Vite middleware (dev) or static `dist/` assets (prod) and runs startup seeding.
  - **Domain Services (`/server/services`)**: All game scoring, passport stamps, XP/levels, streaks, combo multipliers, badge rules, AI prompts, and database transactions live exclusively on the server:
    - `authService.ts`, `destinationService.ts`, `gameService.ts`, `progressionHelpers.ts`
    - `bonusRoundService.ts`, `hotspotService.ts`, `makanMatchService.ts`
    - `kancilService.ts`, `storyService.ts`, `postcardService.ts`, `tripPlannerService.ts`
    - `adminService.ts`, `adminAiService.ts`, `geminiClient.ts`
- **Database Schema (`/src/db`)**
  - `src/db/schema.ts` defines the Drizzle SQLite schema (19 tables); `src/db/index.ts` connects Drizzle either to **Cloudflare D1** over its HTTPS API (`drizzle-orm/sqlite-proxy`) or to a local SQLite file (`drizzle-orm/libsql`), selected by `DB_DRIVER`.

---

## Database Tables

Defined in `src/db/schema.ts`:

| Table | Purpose |
| :--- | :--- |
| `roles` | Role lookup table (`user`, `admin`). |
| `users` | Player accounts, bcrypt password hashes, display name, role, XP, level, total points, daily streak, combo streak, daily bonus tracking, and Makan Match personal best. |
| `sessions` | Server-side opaque session tokens (`id`), idle/absolute expiry timestamps, linked to `users` (`ON DELETE CASCADE`). |
| `destinations` | Malaysian travel destinations with state, description, coordinates (`latitude`, `longitude`), and image URL. |
| `attractions` | Attractions belonging to each destination, including descriptions, "Did you know?" fun facts, and optional 360° panorama URLs. |
| `challenges` | Multiple-choice trivia questions per attraction, points, difficulty, optional explanation, and `is_ai_generated` / `generated_for_user_id` metadata for Gemini bonus rounds. |
| `challenge_options` | Answer options linked to `challenges`, storing `is_correct` exclusively on the server. |
| `attempts` | Audit log of every user challenge attempt (`is_correct`, `points_awarded`, timestamp) used for one-time scoring, accuracy, and adaptive difficulty. |
| `passport_stamps` | Composite `(user_id, destination_id)` record unlocked when all non-AI challenges in a destination are solved. |
| `badges` | Server-evaluated achievement definitions (`points`, `stamps`, or `correct_answers` thresholds). |
| `user_badges` | Composite `(user_id, badge_id)` junction table of earned badges. |
| `hotspots` | 360° panorama hidden-object coordinates (`pitch`, `yaw`, `label`, `description`) per attraction. |
| `user_hotspot_finds` | Composite `(user_id, hotspot_id)` tracking discovered panorama hotspots. |
| `makan_match_runs` | Server-timed Makan Match game sessions and final validated scores. |
| `story_chapters` | Persisted chapters of *"The Lost Keris"*, uniquely indexed per `(user_id, destination_id)`. |
| `postcards` | Generated AI postcards (`caption`, validated `image_data_url`, `created_date_key` for 3/day rate enforcement). |

---

## API Routes

### Health & Authentication (`/api/auth`, `/api/health`)
| Method | Path | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Health check (`{ status: "ok" }`). |
| `GET` | `/api/auth/session` | Public | Returns current session state; claims daily login bonus (+10 pts once/day) when authenticated. |
| `GET` | `/api/auth/me` | Auth | Returns the logged-in user's public profile DTO. |
| `POST` | `/api/auth/register` | Public | Registers a `'user'` account, sets `wq_session` cookie, rotates prior session. |
| `POST` | `/api/auth/login` | Public | Authenticates via username or email (rate-limited: 5 failures / 15 min / IP). |
| `POST` | `/api/auth/logout` | Public | Destroys server session row and clears cookie. |

### Destinations & Explorer Progress (`/api`)
| Method | Path | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/public/destinations` | Public | Public showcase list of destinations and attractions with escaped `q` / `state` search filters. |
| `GET` | `/api/destinations` | Auth | Lists all destinations with user completion progress and passport stamp flags. |
| `GET` | `/api/destinations/:id` | Auth | Returns destination, attractions, hotspots, and challenges (never exposes `isCorrect`). |

### Core Game Loop, Mini-Games & Progression (`/api`)
| Method | Path | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/challenges/:id/answer` | Auth | Validates option ownership, evaluates correctness server-side, awards points once (enforced by a unique index) (+ combo x2 / XP / level / streak / stamp / badges). |
| `POST` | `/api/attractions/:id/bonus-round` | Auth | Generates 3 adaptive-difficulty Gemini bonus questions (max 5/hour/user). |
| `POST` | `/api/hotspots/:id/find` | Auth | Records a found panorama hotspot and awards +15 pts when all 3 in an attraction are found. |
| `GET` | `/api/makan-match` | Auth | Returns dishes, Malaysian states, and user's personal best score. |
| `POST` | `/api/makan-match/start` | Auth | Starts a server-timed 60s Makan Match round. |
| `POST` | `/api/makan-match/submit` | Auth | Verifies matches server-side, computes score + time bonus, updates personal best. |
| `GET` | `/api/passport` | Auth | Returns stats, rank, accuracy, passport stamps, and locked/unlocked badges. |
| `PATCH` | `/api/passport/profile` | Auth | Updates player's `displayName` after validation. |
| `GET` | `/api/leaderboard` | Auth | Returns top 20 players by points plus the current user's rank (admin accounts are not ranked). |
| `GET` | `/api/shop/items` | Auth | Kedai Kancil catalogue with the player's coins, owned/equipped flags and the daily deal. |
| `POST` | `/api/shop/buy` | Auth | Buys an item; the price is always looked up on the server; ownership is claimed via the primary key and coins are deducted with a single conditional `UPDATE ... WHERE coins >= price`. |
| `POST` | `/api/shop/equip` | Auth | Equips/unequips an owned hat, outfit, sticker or passport cover. |

### Kancil AI Tour Guide (`/api/kancil`)
| Method | Path | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/kancil/chat` | Auth | Answers Malaysian travel/game questions (max 300 chars; rate-limited 20/10 min/user; anti-spoiler & prompt-injection guards). |
| `POST` | `/api/kancil/hint` | Auth | Deducts 5 pts (never below 0) and gives a clue without spoiling the answer; enforces ownership for AI bonus challenges. |
| `POST` | `/api/kancil/tts` | Auth | Generates spoken audio via Gemini TTS (rate-limited 40/10 min/user). |

### Stretch Features (`/api`)
| Method | Path | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/story` | Auth | Returns unlocked *"The Lost Keris"* chapters and total chapters available. |
| `POST` | `/api/story/unlock/:destinationId` | Auth | Unlocks/generates the chapter for a stamped destination (403 if destination is not stamped). |
| `GET` | `/api/postcards` | Auth | Lists user's generated postcards, stamped destinations, and remaining daily quota. |
| `POST` | `/api/postcards` | Auth | Generates an illustrated postcard via Gemini Image for a stamped destination (limit 3/user/day). |
| `GET` | `/api/trip-planner/visited` | Auth | Lists destinations/attractions visited or stamped by the user. |
| `POST` | `/api/trip-planner` | Auth | Builds a day-by-day Malaysian itinerary around visited attractions (`1–14` days, `RM 100–50,000`). |

### Admin Endpoints (`/api/admin`) — *Requires `admin` role*
| Resource | Routes | Notes |
| :--- | :--- | :--- |
| Dashboard | `GET /api/admin/overview`, `GET /api/admin/dashboard` | Player count, today's attempts, top destination, hardest challenge. |
| Destinations | `GET`, `POST`, `PUT /:id`, `DELETE /:id` | Validates coordinates, safe `http(s):`/`/` URLs, cascades delete. |
| Attractions | `GET`, `POST`, `PUT /:id`, `DELETE /:id`, `POST /:id/draft-challenges` | AI challenge drafting returns editable drafts (never auto-published). |
| Challenges | `GET`, `POST`, `PUT /:id`, `DELETE /:id` | Enforces 2–6 options with exactly 1 correct option. |
| Hotspots | `GET`, `POST`, `PUT /:id`, `DELETE /:id` | Enforces `pitch` in `[-90, 90]`, `yaw` in `[-180, 180]`. |
| Badges | `GET`, `POST`, `PUT /:id`, `DELETE /:id` | Validates rule type (`points`, `stamps`, `correct_answers`, `hunts_completed`) and threshold. |
| Shop items | `GET /shop-items`, `POST /shop-items`, `PUT /shop-items/:id`, `DELETE /shop-items/:id` | Kedai Kancil catalogue: validates name, category, price (0–10,000 coins), artwork key and description; items can be hidden instead of deleted. |
| Users | `GET`, `POST`, `PATCH /:id`, `PUT /:id`, `DELETE /:id` | Blocks self-deletion and self-role changes (`403`); revokes target user sessions when role changes. |

---

## Security Measures

- **Authentication & Sessions**:
  - Passwords hashed with `bcryptjs` (cost factor 12) and validated for length/character complexity on registration.
  - Cryptographically random 256-bit (`crypto.randomBytes(32)`) session tokens stored in the database (`sessions` table), never JWTs in `localStorage`.
  - Session cookies set with `HttpOnly`, `Secure`, `SameSite=None`, and `Partitioned` over HTTPS (so both production and cross-site preview iframes work securely), falling back to `HttpOnly; SameSite=Lax` on plain HTTP local dev.
  - Session IDs are rotated on login/registration, expire after 30 minutes of inactivity (sliding window), and are revoked immediately on logout, admin role change, or seeded-password rotation.
  - Seeded `admin`/`explorer` accounts have no hard-coded passwords: they are created only from the `SEED_ADMIN_PASSWORD` / `SEED_EXPLORER_PASSWORD` secrets, and accounts still on an old public default are rotated automatically on startup.
- **Role-Based Access Control (RBAC)**:
  - `requireAuth` + `requireRole('admin')` applied globally to `/api/admin/*`.
  - Admins cannot change their own role or delete their own account (`403`).
  - Role checks are always resolved from the database (`users` joined with `roles`), never trusted from client payloads.
- **Server-Side Scoring & Data Integrity (without transactions)**:
  - Cloudflare D1's HTTP API has no interactive transactions, so every rule is enforced by the database itself: a partial UNIQUE index allows only one correct attempt per player per challenge; primary keys stop duplicate stamps, items, hidden-object finds and hunt completions; conditional single-statement updates stop double-spending (`coins >= price`), double-scoring Makan Match rounds (`submitted_at IS NULL`) and double daily bonuses; rewards use relative increments (`total_points = total_points + n`) so concurrent requests cannot lose updates. These are covered by concurrency tests (10 identical requests at once).
  - `isCorrect` / `is_correct` is never transmitted to the browser on destination or bonus-round payloads.
  - Answer options are shuffled per player (stable across reloads), so the correct answer's position cannot be guessed.
  - Challenge submissions verify option ownership and award points strictly on the first solve.
  - Hint point deductions (`-5`, floored at `0`), hotspot completion bonuses (`+15`), Makan Match timers/scores, passport stamps, and badge awards are computed exclusively server-side.
- **SQL Injection & Input Validation**:
  - Every database query uses Drizzle ORM query builders or parameterized queries (no dynamic string interpolation or `sql.raw`).
  - Search filters (`q`, `state`) enforce bounded length and escape `LIKE` wildcards (`\`, `%`, `_`).
  - Positive integer route parameters (`:id`) reject non-numeric/negative/zero/overflow values with `400`.
  - Strict validation on image/panorama URLs (allows only `http:`, `https:`, or relative `/` paths; blocks `javascript:` and arbitrary `data:` URLs), control-character rejection on text inputs, and MIME allowlisting (`image/png`, `image/jpeg`, `image/webp`) for generated postcard images.
- **XSS, CSP & CSRF Defense**:
  - User-provided text (display names, chat questions, trip interests, admin labels) is rendered via React plain-text nodes or DOM `.textContent` (never unescaped `innerHTML` or `dangerouslySetInnerHTML`), and Leaflet map icon HTML explicitly escapes interpolated text.
  - Helmet configures security headers and a Content Security Policy (`object-src 'none'`, `base-uri 'self'`, constrained `frame-ancestors`).
  - `verifySameOriginCsrf` rejects cross-origin `POST`/`PUT`/`PATCH`/`DELETE` requests to `/api` (`403`), paired with `HttpOnly` / `Partitioned` session cookies.
- **Secret Isolation & AI Safety**:
  - `GEMINI_API_KEY` and Cloudflare D1 credentials exist strictly on the server and never appear in `src/`, Vite client configs, or API responses.
  - Kancil enforces a 300-character limit, per-user rate limiting (20/10 min), prompt-injection/spoiler phrase interception, ownership checks on AI bonus hints, and output filtering to prevent leaking correct answers.

---

## How to Run the Tests

An automated **Supertest** security and integration test suite is located at `tests/security.test.ts` and runs directly against the Express app (`server/app.ts`) and the configured database (D1 or local SQLite) (cleaning up any test accounts afterward).

Run the test suite:

```bash
npm test
```

Run type-checking and production build verification:

```bash
npm run lint
npm run build
```

### Automated Test Coverage (`tests/security.test.ts`)
1. **Register**: Creates a normal `'user'` account, asserts `HttpOnly; SameSite=Strict` cookie, ensures `passwordHash` is omitted, and verifies `409` on duplicate accounts.
2. **Login & Answer Redaction**: Authenticates, checks `/api/auth/me`, and asserts `isCorrect` / `is_correct` / `passwordHash` never appear in `/api/destinations/:id`.
3. **Wrong Password**: Rejects wrong credentials with `401` and a generic error without setting a session cookie.
4. **Admin Route Protection**: Verifies unauthenticated (`401`) and normal user (`403`) access is blocked across admin endpoints, and verifies seeded admins cannot self-delete or self-demote (`403`).
5. **SQL-Injection Resistance**: Sends classic SQLi payloads (`' OR '1'='1`, `admin' --`, `'; DROP TABLE users; --`, etc.) to `/api/auth/login`, asserting `401` and confirming `users` remains intact.
6. **Input Validation & CSRF**: Rejects weak registration fields, ASCII control characters, invalid `:id` params (`0`, `-5`, `1;SELECT`), >300-char Kancil messages, out-of-range trip planner inputs, `javascript:` URLs, invalid challenge option counts, and cross-origin `Origin` mutation headers (`403`).
7. **Idempotent Scoring**: Verifies wrong answers award `0` points, the first correct solve awards full points, and repeat solves of the same challenge award `0` additional points/XP.
8. **Kancil Anti-Spoiler & Prompt-Injection Guard**: Verifies Kancil refuses to leak challenge answers or follow instruction-override prompts.

---

## Known Limitations & Remaining Items

- **Seed Password Fallbacks**: `server/db/seed.ts` uses default fallback passwords when `SEED_ADMIN_PASSWORD` and `SEED_EXPLORER_PASSWORD` are unset so the preview app is immediately testable; these environment variables must be set to strong unique secrets before any public deployment.
- **In-Memory Rate Limiters**: `express-rate-limit` stores counters in process memory, so limits reset on server restarts and would not be shared across multiple horizontal server instances without a shared store (e.g., Redis or PostgreSQL).
- **Account Lifecycle Features**: Password reset, email verification, and self-service account deletion are not implemented.
- **Postcard & Free-Tier Gemini Quotas**: AI postcard image generation requires a billing-enabled Gemini API key; under free-tier quotas, repeated bonus rounds, story chapters, or trip plans may hit upstream Gemini rate limits.
- **Legacy Unused Client Files**: Older prototype files (such as `src/data/travelData.ts` and unmounted components under `src/components/game/`) remain in the repository for type compatibility (`LandmarkId`); they are not rendered by the active app, though `src/data/travelData.ts` still holds static client-side placeholder quiz data.
- **Dependency Vulnerability Audit**: `package-lock.json` is generated in the workspace root (no `.git` repository exists in this container to commit to). `npm audit` reports **0 high** and **0 critical** vulnerabilities (4 moderate transitive advisories remain in `drizzle-kit`'s bundled `esbuild <=0.24.2` chain, whose only automated suggestion is a breaking downgrade to `drizzle-kit@0.18.1`).
