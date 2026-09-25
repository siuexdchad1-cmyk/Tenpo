Build "Tenpo" end-to-end: a study-focus web app with Pomodoro/Flow timer, ambient sound mixer, subject/topic tracking, a Valorant-style consistency rank system, optional cloud accounts, and an AI goal-planning assistant. This must be a real, running, deployable product — not a prototype. Work in phases, output the full folder structure first, then complete working code file by file (no "TODO" or "implement later" placeholders), then setup/deploy instructions.

## STACK
- Next.js 14+ (App Router), TypeScript, Tailwind CSS, lucide-react
- Zustand + persist middleware for client state (localStorage-first)
- Supabase (Postgres + Auth) for optional cloud accounts and sync
- Google Gemini API (@google/generative-ai) for the goal-planning feature, called only from server-side Route Handlers
- Deploy target: Vercel

## CORE PRINCIPLE: LOCAL-FIRST, CLOUD-OPTIONAL
The app must be fully usable with zero signup: timer, sounds, subjects, tasks, and rank all work from localStorage alone. Signing in additionally syncs that same data to Supabase in the background (debounced, e.g. every 30s or on session-complete) so a user never loses data or waits on network to interact with the UI. Never block the UI on a network call.

---

## PHASE 1 — TIMER + UI SHELL (Flocus-style, from a prior spec)
- Full-screen background with dark-overlay slider, gradient/image/video presets, and a custom image/YouTube URL input, configured in `lib/backgrounds.ts`.
- Center layout: editable "Current Focus" task title -> mode tabs (FOCUS / SHORT BREAK / LONG BREAK) -> session dots -> huge timer readout -> Play/Pause, Skip, Reset, PiP glass buttons.
- Bottom icons: To-Do drawer, Sound mixer, Brain Dump, and (bottom-right) streak flame, rank badge, Stats, Settings, Fullscreen, plus an Account/Sign-in icon.
- Zen mode: fade all UI except timer/background after 4s of mouse inactivity.
- Timer engine (`lib/timer.ts`): timestamp-delta based (Date.now()), not naive setInterval decrement, corrected on visibilitychange so background tabs stay accurate. Presets: Classic 25/5/15, Deep Work 50/10/20, Ultradian 90/20/30, Animedoro 40/20/30 (default: Deep Work). Modes: Pomodoro, Flow (count-up), Custom countdown. Keyboard shortcuts (Space, Esc, Ctrl/Cmd+J). Update document.title live. "+5 min" extend button. Only count sessions >=5 min (partial time still logged).
- PiP: Document Picture-in-Picture API with canvas/video-stream fallback.
- End-of-session chimes SYNTHESIZED via Web Audio API (singing bowl, wooden block, gentle bell, silent flash) — no audio files.

## PHASE 2 — SUBJECTS, TASKS, BRAIN DUMP
- Color-coded subjects with topic checklists and hour goals (`subjectStore`). Progress bars are DERIVED from session logs, never stored redundantly.
- To-Do drawer: tasks tagged to a subject, pomodoro estimate, auto-increments on session completion.
- Brain Dump drawer (Ctrl/Cmd+J): capture-and-close instantly to a "Review Later" list.

## PHASE 3 — AMBIENT SOUND MIXER
- `lib/audio.ts`: single shared AudioContext. Synthesize (do not load files, to stay copyright-free): brown/white noise, filtered-noise rain, brown-noise+pops fireplace, band-passed modulated-noise coffee-shop murmur, wind-noise+oscillator-chirps night forest. Master volume, per-track volume, Mute All, resume AudioContext on first user gesture (autoplay policy). Loop seamlessly across phase changes.
- Collapsible music panel: curated copyright-free tracks in `lib/music.ts` with attribution field; support pasting a YouTube/Spotify embed URL as an alternative source.

## PHASE 4 — RANK SYSTEM
`lib/rank.ts` as a PURE function (no store access inside it, fully unit-testable): tiers Seed->Sprout->Bronze->Silver->Gold->Platinum->Diamond->Ascendant->Radiant, 3 divisions each except top, 100 RP per division.
- +5 RP any day with >=10 min studied; +15 RP for hitting the daily goal (default 60 min, adjustable); +5 RP per extra 30 min beyond goal, capped +20/day.
- Streak multipliers: 3-day x1.1, 7-day x1.25, 14-day x1.5, 30-day x2.
- Missed day: -15 RP, with one free "rest day" token per week; a fully missed week caps penalty at -50 RP total. 2-day demotion shield after ranking up. Floor at Seed 1.
- Computed lazily on app open (compare lastActiveDate vs today). Rank screen: badge, RP bar, streak, 30-day RP history line chart, gain/loss log with reasons.

## PHASE 5 — SUPABASE ACCOUNTS + SYNC (make this genuinely optional)
- Supabase Auth: email/password + Google OAuth. App works fully signed-out; a persistent "Sign in to sync across devices" affordance, never a gate.
- Schema (write as SQL migration file):
  - `subjects(id, user_id, name, color, goal_hours, created_at)`
  - `topics(id, subject_id, name, completed, note)`
  - `sessions(id, user_id, subject_id, task_id, mode, duration_sec, started_at, completed)`
  - `rank_state(user_id primary key, rp, tier, division, streak_current, streak_longest, last_active_date, shield_until)`
  - `ai_usage(user_id primary key, date, calls_today)`
- Enable Row Level Security on every table with a `user_id = auth.uid()` policy — write these policies explicitly in the migration, do not leave RLS off.
- Sync layer (`lib/sync.ts`): on sign-in, pull remote data and merge with local (remote wins on conflict for now, note this as a v1 simplification); after that, push local mutations to Supabase in the background, debounced. Never block interaction on sync completing.
- Use the Supabase `anon` public key client-side and the `service_role` key ONLY in server-side code (never bundle it client-side) — call this distinction out explicitly in the generated code comments.

## PHASE 6 — AI GOAL-PLANNING ASSISTANT (Gemini, server-side only)
- `app/api/plan-goal/route.ts`: POST endpoint. Input: `{ goalText, userId }`. Uses `@google/generative-ai` with `GEMINI_API_KEY` read from a server-only environment variable — never expose this key to the client bundle.
- Model: `gemini-2.0-flash` (cheap/fast; note in a comment that the exact current Flash model name should be double-checked against Google AI Studio's model list at build time, since naming changes).
- Use `responseMimeType: "application/json"` with an explicit `responseSchema` forcing output shape `{ subject: string, topics: [{ name: string, estimatedHours: number }] }` (4-10 topics) — no manual string parsing of loose text.
- BEFORE calling Gemini: check and increment a per-user daily counter in the `ai_usage` table; reject with a friendly "come back tomorrow" response past a configurable free-tier cap (default 5/day). This cap must exist before anything else in this phase — it is the primary cost-control mechanism.
- Client-side: a simple "What's your goal?" input in a modal that calls this route, then writes the returned plan into `subjectStore`/`topics` (and Supabase if signed in) as a ready-made subject + topic checklist the user can immediately start studying against.
- Do not build a multi-turn chat agent. One request, one structured JSON response, done.

## PHASE 7 — STATS & DATA PORTABILITY
- Stats modal: Today/Week/All-time tabs, subject breakdown bar, 90-day GitHub-style consistency grid, JSON export/import, CSV session export.

## PHASE 8 — THEMES, FONTS, SETTINGS
- Dark (default) / warm sepia / paper-white UI themes; font picker via next/font/google (Outfit, Inter, Space Grotesk, JetBrains Mono, Lexend, Playfair Display, Poppins); persist all appearance settings.

## QUALITY BAR
- TypeScript throughout, accessible (aria labels, focus states), Tailwind glassmorphism (backdrop-blur, border-white/10, rounded-2xl).
- Suggested structure: app/ (pages + api routes), components/, lib/ (rank.ts, timer.ts, audio.ts, backgrounds.ts, music.ts, sync.ts, supabase.ts), store/.
- No ads, no forced onboarding, no paywall in this v1 — the AI daily cap is the only usage limit.

## OUTPUT ORDER
1. Full folder structure.
2. `.env.local.example` listing every required env var (SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY, GEMINI_API_KEY) with one-line comments on where each is used and which are server-only.
3. Supabase SQL migration file (tables + RLS policies) ready to paste into the Supabase SQL editor.
4. Complete code, file by file, in dependency order (lib/ first, then store/, then components/, then app/ pages and API routes).
5. A README covering: local dev setup, how to create the Supabase project and run the migration, where to get the Gemini API key, how to deploy to Vercel, and how the rank formula and AI rate limit work.

Start with the folder structure now.