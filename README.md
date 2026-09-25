# ⏳ Tenpo — Aesthetic Focus & Competitive Study Sanctuary

Tenpo is an end-to-end study-focus web application featuring a timestamp-delta Pomodoro/Flow timer, a procedural Web Audio ambient sound mixer, subject & topic tracking, a Valorant-style consistency ranking system, optional cloud sync via Supabase, and a Google Gemini AI syllabus roadmapping assistant.

---

## 🚀 Key Features

- **Local-First, Cloud-Optional**: 100% usable with zero signup. State is persisted locally via Zustand. Signing in transparently syncs your subjects, sessions, and ranks in the background.
- **Drift-Free Precision Timer Engine**: Built on timestamp deltas (`Date.now()`) with `visibilitychange` background tab correction. Presets include Deep Work (50/10), Classic (25/5), Ultradian (90/20), and Animedoro (40/20).
- **100% Procedural Synthesized Soundscapes**: Zero external audio files or copyright licensing issues. Synthesizes brown noise, rain, fireplace pops, coffee murmur, and night forest directly with the Web Audio API.
- **Picture-in-Picture Mini Player**: Native Document PiP API with HTML5 Canvas/video stream fallback.
- **Valorant-Style Rank System**: Pure, deterministic ranking from Seed 1 up to Radiant, factoring in daily goals, extra credit, streaks (up to 2.0x), demotion shields, and weekly rest tokens.
- **AI Goal-Planning Assistant**: Powered by Google Gemini 2.0 with strict JSON schema enforcement and a server-side 5-call/day cost-control rate limit.
- **Data Portability**: Full JSON backup export/import and CSV session history download.

---

## 📁 Project Structure

```
Tenpo/
├── .env.local.example                  # Environment variables template
├── README.md                           # Documentation & architecture guide
├── package.json                        # Dependencies and scripts
├── tsconfig.json                       # TypeScript compiler paths and strict options
├── next.config.mjs                     # Next.js image domain configuration
├── postcss.config.mjs                  # PostCSS plugins
├── tailwind.config.ts                  # Glassmorphism, animations, and color themes
├── supabase/
│   └── migrations/
│       └── 20260925_init_tenpo.sql     # Complete database schema & RLS policies
├── lib/
│   ├── backgrounds.ts                  # Background presets & video loops
│   ├── audio.ts                        # Web Audio API procedural synthesis engine
│   ├── music.ts                        # Curated free lofi streams & embed parsers
│   ├── timer.ts                        # Delta timing logic, presets & title formatter
│   ├── rank.ts                         # Pure Valorant-style rank calculations
│   ├── supabaseClient.ts               # Browser-safe client with anon key
│   ├── supabaseServer.ts               # Server-only client with service_role key
│   └── sync.ts                         # Local-first background sync coordinator
├── store/
│   ├── timerStore.ts                   # Timer state, modes, and session history
│   ├── subjectStore.ts                 # Subjects & topic checklists (derived progress)
│   ├── taskStore.ts                    # To-Do drawer tasks with pomodoro tracking
│   ├── brainDumpStore.ts               # Instant capture (Ctrl/Cmd+J) review-later store
│   ├── soundStore.ts                   # Ambient mixer levels and music player
│   ├── rankStore.ts                    # Competitive RP, streaks, and audit logs
│   ├── settingsStore.ts                # Themes, Google Fonts, and dark overlay slider
│   └── authStore.ts                    # Supabase authentication and non-blocking sync
├── components/
│   ├── ui/
│   │   ├── GlassCard.tsx               # Reusable glassmorphic surface
│   │   ├── Button.tsx                  # Accessible styled buttons
│   │   ├── Modal.tsx                   # Accessible modal dialog with focus trap
│   │   └── Drawer.tsx                  # Sliding drawer containers
│   ├── BackgroundLayer.tsx             # Fullscreen scenery & dark tint overlay
│   ├── TimerDisplay.tsx                # Giant readout, session dots & extend button
│   ├── TimerControls.tsx               # Glass controls & Picture-in-Picture
│   ├── BottomNav.tsx                   # Floating glass dock with rank badge & shortcuts
│   ├── ZenOverlay.tsx                  # 4-second mouse inactivity fade
│   ├── drawers/
│   │   ├── TodoDrawer.tsx              # Tasks & subjects with topic checklists
│   │   ├── SoundMixerDrawer.tsx        # Synthesized sound sliders & music player
│   │   ├── BrainDumpDrawer.tsx         # Quick thought capture & task conversion
│   │   └── SettingsDrawer.tsx          # Appearance, themes, fonts & chime test
│   └── modals/
│       ├── RankModal.tsx               # Valorant rank badge, RP bar & 30-day SVG chart
│       ├── StatsModal.tsx              # 90-day GitHub consistency heatmap & CSV export
│       ├── AuthModal.tsx               # Cloud sync login & Google OAuth
│       └── GoalPlanModal.tsx           # Gemini AI syllabus roadmap generation
└── app/
    ├── layout.tsx                      # Root layout with Google Fonts & SEO tags
    ├── page.tsx                        # Main application orchestrator
    ├── globals.css                     # Tailwind directives and theme variables
    └── api/
        └── plan-goal/
            └── route.ts                # Server Route Handler for Gemini AI with 5/day cap
```

---

## 🛠️ Local Development Setup

1. **Clone & Install Dependencies**:
   ```bash
   npm install
   ```

2. **Configure Environment Variables**:
   Copy `.env.local.example` to `.env.local`:
   ```bash
   cp .env.local.example .env.local
   ```
   Fill in your Supabase project keys and Gemini API key (see sections below).

3. **Start Development Server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🗄️ Setting Up Supabase & Running Migrations

1. Go to [database.new](https://database.new) to create a free Supabase project.
2. In your Supabase project dashboard, navigate to the **SQL Editor**.
3. Copy the entire contents of [`supabase/migrations/20260925_init_tenpo.sql`](file:///c:/Users/Arya%20Tare/Desktop/Projects/Tenpo/supabase/migrations/20260925_init_tenpo.sql) and paste it into the SQL editor.
4. Click **Run**. This creates:
   - `subjects`, `topics`, `sessions`, `rank_state`, and `ai_usage` tables.
   - Comprehensive performance indexes.
   - Strict Row-Level Security (RLS) policies enforcing `auth.uid() = user_id`.
5. Under **Project Settings > API**:
   - Copy `Project URL` to `NEXT_PUBLIC_SUPABASE_URL`.
   - Copy `anon public` key to `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
   - Copy `service_role secret` key to `SUPABASE_SERVICE_ROLE_KEY`.

---

## 🤖 Getting Your Google Gemini API Key

1. Visit [Google AI Studio](https://aistudio.google.com/).
2. Sign in with your Google account and click **Get API key**.
3. Create a key in a new or existing Google Cloud project.
4. Add the key to `.env.local` as `GEMINI_API_KEY`.
5. *(Optional)* If you don't supply an API key initially, the application will provide an intelligent mock syllabus so you can test the UI immediately.

---

## ⚡ How the Rank Formula & AI Rate Limit Work

### Valorant-Style Rank Formula (`lib/rank.ts`)
- **Tiers**: Seed -> Sprout -> Bronze -> Silver -> Gold -> Platinum -> Diamond -> Ascendant -> Radiant.
- 3 divisions per tier (100 RP each), with Radiant as the summit (2400+ RP).
- **Daily Gains**:
  - `+5 RP`: Any day with $\ge 10$ minutes studied.
  - `+15 RP`: Reaching the daily goal (default 60 minutes).
  - `+5 RP`: For every extra 30 minutes beyond the daily goal (capped at `+20 RP/day`).
- **Streak Multipliers**:
  - 3-day streak: $\times 1.1$
  - 7-day streak: $\times 1.25$
  - 14-day streak: $\times 1.5$
  - 30-day streak: $\times 2.0$
- **Inactivity Penalties & Safety Shields**:
  - Missed day: $-15$ RP.
  - Weekly Rest Token: 1 free rest token per week absorbs a single missed day with no streak loss.
  - Max Weekly Penalty: Fully missed weeks cap total penalty at $-50$ RP max.
  - Demotion Shield: 2-day protection after promoting to a new tier.
  - Hard Floor: Cannot drop below Seed 1 (0 RP).

### AI Cost-Control Rate Limit (`app/api/plan-goal/route.ts`)
- Configured to **5 calls per user per day**.
- Enforced server-side using the `ai_usage` table (or in-memory store for guest users) **before** calling the Gemini API to prevent unexpected costs.

---

## 🚀 Deploying to Vercel

1. Push your repository to GitHub or GitLab.
2. Go to [Vercel](https://vercel.com/new) and import the repository.
3. In the **Environment Variables** configuration, add:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `GEMINI_API_KEY`
4. Click **Deploy**. Vercel will build and deploy the Next.js App Router application automatically.
