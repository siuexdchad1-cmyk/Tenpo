-- ==============================================================================
-- TENPO DATABASE MIGRATION: TABLES & ROW-LEVEL SECURITY (RLS) POLICIES
-- Paste this entire script into your Supabase SQL Editor and click Run.
-- ==============================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. SUBJECTS TABLE
CREATE TABLE IF NOT EXISTS public.subjects (
    id TEXT PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    color TEXT NOT NULL DEFAULT '#6366f1',
    goal_hours NUMERIC NOT NULL DEFAULT 50,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. TOPICS TABLE (Checklist items within a subject)
CREATE TABLE IF NOT EXISTS public.topics (
    id TEXT PRIMARY KEY,
    subject_id TEXT NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    completed BOOLEAN NOT NULL DEFAULT FALSE,
    note TEXT DEFAULT '',
    estimated_hours NUMERIC DEFAULT 5
);

-- 4. SESSIONS TABLE (Completed and logged study blocks)
CREATE TABLE IF NOT EXISTS public.sessions (
    id TEXT PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    subject_id TEXT REFERENCES public.subjects(id) ON DELETE SET NULL,
    task_id TEXT,
    mode TEXT NOT NULL DEFAULT 'pomodoro', -- 'pomodoro', 'short_break', 'long_break', 'flow'
    duration_sec INTEGER NOT NULL DEFAULT 0,
    started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    completed BOOLEAN NOT NULL DEFAULT TRUE
);

-- 5. RANK STATE TABLE (Valorant-style RP, tier, streak, shield)
CREATE TABLE IF NOT EXISTS public.rank_state (
    user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    rp INTEGER NOT NULL DEFAULT 0,
    tier TEXT NOT NULL DEFAULT 'Seed', -- 'Seed', 'Sprout', 'Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond', 'Ascendant', 'Radiant'
    division INTEGER NOT NULL DEFAULT 1, -- 1, 2, 3
    streak_current INTEGER NOT NULL DEFAULT 0,
    streak_longest INTEGER NOT NULL DEFAULT 0,
    last_active_date DATE,
    shield_until DATE,
    rest_tokens INTEGER NOT NULL DEFAULT 1,
    history JSONB DEFAULT '[]'::JSONB,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. AI USAGE TABLE (Daily cost-control cap tracker)
CREATE TABLE IF NOT EXISTS public.ai_usage (
    user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    date DATE NOT NULL DEFAULT CURRENT_DATE,
    calls_today INTEGER NOT NULL DEFAULT 0,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ==============================================================================
-- INDEXES FOR PERFORMANCE
-- ==============================================================================
CREATE INDEX IF NOT EXISTS idx_subjects_user_id ON public.subjects(user_id);
CREATE INDEX IF NOT EXISTS idx_topics_subject_id ON public.topics(subject_id);
CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON public.sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_started_at ON public.sessions(started_at);
CREATE INDEX IF NOT EXISTS idx_sessions_subject_id ON public.sessions(subject_id);

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS)
-- Strictly enforce that users can only read/write their own records.
-- ==============================================================================

-- Enable RLS on all tables
ALTER TABLE public.subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.topics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rank_state ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_usage ENABLE ROW LEVEL SECURITY;

-- SUBJECTS POLICIES
CREATE POLICY "Users can view their own subjects"
    ON public.subjects FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own subjects"
    ON public.subjects FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own subjects"
    ON public.subjects FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own subjects"
    ON public.subjects FOR DELETE
    USING (auth.uid() = user_id);

-- TOPICS POLICIES (Scoped through parent subject ownership)
CREATE POLICY "Users can view topics of their subjects"
    ON public.topics FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.subjects
            WHERE subjects.id = topics.subject_id
            AND subjects.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can insert topics to their subjects"
    ON public.topics FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.subjects
            WHERE subjects.id = topics.subject_id
            AND subjects.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can update topics of their subjects"
    ON public.topics FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM public.subjects
            WHERE subjects.id = topics.subject_id
            AND subjects.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can delete topics of their subjects"
    ON public.topics FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM public.subjects
            WHERE subjects.id = topics.subject_id
            AND subjects.user_id = auth.uid()
        )
    );

-- SESSIONS POLICIES
CREATE POLICY "Users can view their own sessions"
    ON public.sessions FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own sessions"
    ON public.sessions FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own sessions"
    ON public.sessions FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own sessions"
    ON public.sessions FOR DELETE
    USING (auth.uid() = user_id);

-- RANK STATE POLICIES
CREATE POLICY "Users can view their own rank state"
    ON public.rank_state FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own rank state"
    ON public.rank_state FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own rank state"
    ON public.rank_state FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- AI USAGE POLICIES
-- Authenticated users can view their daily usage count
CREATE POLICY "Users can view their own AI usage"
    ON public.ai_usage FOR SELECT
    USING (auth.uid() = user_id);

-- Server-side functions / Service role bypasses RLS to safely increment usage
