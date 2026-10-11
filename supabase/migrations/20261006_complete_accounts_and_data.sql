-- ==============================================================================
-- TENPO COMPLETE DATABASE MIGRATION: PROFILES, TASKS, SUBJECTS, SESSIONS, RANK & SETTINGS
-- Compatible with Supabase Postgres & Row-Level Security (RLS)
-- Paste into Supabase SQL Editor and click "Run".
-- ==============================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. PROFILES TABLE (User account profile, avatar, preferences)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT,
    display_name TEXT NOT NULL DEFAULT 'Tenpo Scholar',
    avatar_url TEXT DEFAULT '',
    daily_goal_minutes INTEGER NOT NULL DEFAULT 60,
    theme_preset TEXT NOT NULL DEFAULT 'velvet-twilight',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. SUBJECTS TABLE (Courses, books, project domains)
CREATE TABLE IF NOT EXISTS public.subjects (
    id TEXT PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    color TEXT NOT NULL DEFAULT '#DFB6B2',
    goal_hours NUMERIC NOT NULL DEFAULT 50,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. TOPICS TABLE (Syllabus checklist items within subjects)
CREATE TABLE IF NOT EXISTS public.topics (
    id TEXT PRIMARY KEY,
    subject_id TEXT NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    completed BOOLEAN NOT NULL DEFAULT FALSE,
    note TEXT DEFAULT '',
    estimated_hours NUMERIC DEFAULT 5
);

-- 5. TASKS / TO-DOS TABLE (Actionable pomodoro items with day commitments)
CREATE TABLE IF NOT EXISTS public.tasks (
    id TEXT PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    subject_id TEXT REFERENCES public.subjects(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    estimated_pomodoros INTEGER NOT NULL DEFAULT 2,
    completed_pomodoros INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'todo', -- 'todo', 'in_progress', 'completed'
    is_committed BOOLEAN NOT NULL DEFAULT FALSE,
    planned_date DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. SESSIONS TABLE (Logged focus intervals and break history)
CREATE TABLE IF NOT EXISTS public.sessions (
    id TEXT PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    subject_id TEXT REFERENCES public.subjects(id) ON DELETE SET NULL,
    task_id TEXT REFERENCES public.tasks(id) ON DELETE SET NULL,
    mode TEXT NOT NULL DEFAULT 'pomodoro', -- 'pomodoro', 'flow', 'short_break', 'long_break'
    duration_sec INTEGER NOT NULL DEFAULT 0,
    started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    completed BOOLEAN NOT NULL DEFAULT TRUE
);

-- 7. RANK STATE TABLE (Valorant-style RP, division, streak, protection shield)
CREATE TABLE IF NOT EXISTS public.rank_state (
    user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    rp INTEGER NOT NULL DEFAULT 0,
    tier TEXT NOT NULL DEFAULT 'Iron',
    division INTEGER NOT NULL DEFAULT 4,
    streak_current INTEGER NOT NULL DEFAULT 0,
    streak_longest INTEGER NOT NULL DEFAULT 0,
    last_active_date DATE,
    shield_until DATE,
    rest_tokens INTEGER NOT NULL DEFAULT 1,
    history JSONB DEFAULT '[]'::JSONB,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. USER SETTINGS TABLE (UI themes, dimmer tint, fonts, audio chimes)
CREATE TABLE IF NOT EXISTS public.user_settings (
    user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    theme_preset_id TEXT NOT NULL DEFAULT 'velvet-twilight',
    overlay_opacity NUMERIC NOT NULL DEFAULT 0.15,
    font TEXT NOT NULL DEFAULT 'Satoshi',
    chime_sound TEXT NOT NULL DEFAULT 'singing_bowl',
    zen_mode BOOLEAN NOT NULL DEFAULT TRUE,
    auto_start_breaks BOOLEAN NOT NULL DEFAULT FALSE,
    auto_start_pomodoros BOOLEAN NOT NULL DEFAULT FALSE,
    master_volume NUMERIC NOT NULL DEFAULT 0.70,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. AI USAGE TABLE (Daily cost-control cap tracker)
CREATE TABLE IF NOT EXISTS public.ai_usage (
    user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    date DATE NOT NULL DEFAULT CURRENT_DATE,
    calls_today INTEGER NOT NULL DEFAULT 0,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ==============================================================================
-- INDEXES FOR MAXIMUM QUERY PERFORMANCE
-- ==============================================================================
CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles(email);
CREATE INDEX IF NOT EXISTS idx_subjects_user_id ON public.subjects(user_id);
CREATE INDEX IF NOT EXISTS idx_topics_subject_id ON public.topics(subject_id);
CREATE INDEX IF NOT EXISTS idx_tasks_user_id ON public.tasks(user_id);
CREATE INDEX IF NOT EXISTS idx_tasks_planned_date ON public.tasks(planned_date);
CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON public.sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_started_at ON public.sessions(started_at);

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- Following strict Supabase best practices:
-- 1. Explicit TO authenticated
-- 2. (select auth.uid()) = user_id
-- 3. WITH CHECK constraints on INSERT and UPDATE
-- ==============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.topics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rank_state ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_usage ENABLE ROW LEVEL SECURITY;

-- PROFILES POLICIES
CREATE POLICY "Users can view their own profile"
    ON public.profiles FOR SELECT
    TO authenticated
    USING ((SELECT auth.uid()) = id);

CREATE POLICY "Users can insert their own profile"
    ON public.profiles FOR INSERT
    TO authenticated
    WITH CHECK ((SELECT auth.uid()) = id);

CREATE POLICY "Users can update their own profile"
    ON public.profiles FOR UPDATE
    TO authenticated
    USING ((SELECT auth.uid()) = id)
    WITH CHECK ((SELECT auth.uid()) = id);

-- SUBJECTS POLICIES
CREATE POLICY "Users can view their own subjects"
    ON public.subjects FOR SELECT
    TO authenticated
    USING ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can insert their own subjects"
    ON public.subjects FOR INSERT
    TO authenticated
    WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can update their own subjects"
    ON public.subjects FOR UPDATE
    TO authenticated
    USING ((SELECT auth.uid()) = user_id)
    WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can delete their own subjects"
    ON public.subjects FOR DELETE
    TO authenticated
    USING ((SELECT auth.uid()) = user_id);

-- TOPICS POLICIES (Scoped through parent subject)
CREATE POLICY "Users can view topics of their subjects"
    ON public.topics FOR SELECT
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.subjects
            WHERE subjects.id = topics.subject_id
            AND subjects.user_id = (SELECT auth.uid())
        )
    );

CREATE POLICY "Users can insert topics to their subjects"
    ON public.topics FOR INSERT
    TO authenticated
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.subjects
            WHERE subjects.id = topics.subject_id
            AND subjects.user_id = (SELECT auth.uid())
        )
    );

CREATE POLICY "Users can update topics of their subjects"
    ON public.topics FOR UPDATE
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.subjects
            WHERE subjects.id = topics.subject_id
            AND subjects.user_id = (SELECT auth.uid())
        )
    );

CREATE POLICY "Users can delete topics of their subjects"
    ON public.topics FOR DELETE
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.subjects
            WHERE subjects.id = topics.subject_id
            AND subjects.user_id = (SELECT auth.uid())
        )
    );

-- TASKS POLICIES
CREATE POLICY "Users can view their own tasks"
    ON public.tasks FOR SELECT
    TO authenticated
    USING ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can insert their own tasks"
    ON public.tasks FOR INSERT
    TO authenticated
    WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can update their own tasks"
    ON public.tasks FOR UPDATE
    TO authenticated
    USING ((SELECT auth.uid()) = user_id)
    WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can delete their own tasks"
    ON public.tasks FOR DELETE
    TO authenticated
    USING ((SELECT auth.uid()) = user_id);

-- SESSIONS POLICIES
CREATE POLICY "Users can view their own sessions"
    ON public.sessions FOR SELECT
    TO authenticated
    USING ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can insert their own sessions"
    ON public.sessions FOR INSERT
    TO authenticated
    WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can update their own sessions"
    ON public.sessions FOR UPDATE
    TO authenticated
    USING ((SELECT auth.uid()) = user_id)
    WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can delete their own sessions"
    ON public.sessions FOR DELETE
    TO authenticated
    USING ((SELECT auth.uid()) = user_id);

-- RANK STATE POLICIES
CREATE POLICY "Users can view their own rank state"
    ON public.rank_state FOR SELECT
    TO authenticated
    USING ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can insert their own rank state"
    ON public.rank_state FOR INSERT
    TO authenticated
    WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can update their own rank state"
    ON public.rank_state FOR UPDATE
    TO authenticated
    USING ((SELECT auth.uid()) = user_id)
    WITH CHECK ((SELECT auth.uid()) = user_id);

-- USER SETTINGS POLICIES
CREATE POLICY "Users can view their own settings"
    ON public.user_settings FOR SELECT
    TO authenticated
    USING ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can insert their own settings"
    ON public.user_settings FOR INSERT
    TO authenticated
    WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can update their own settings"
    ON public.user_settings FOR UPDATE
    TO authenticated
    USING ((SELECT auth.uid()) = user_id)
    WITH CHECK ((SELECT auth.uid()) = user_id);

-- AI USAGE POLICIES
CREATE POLICY "Users can view their own AI usage"
    ON public.ai_usage FOR SELECT
    TO authenticated
    USING ((SELECT auth.uid()) = user_id);

-- ==============================================================================
-- AUTOMATIC USER INITIALIZATION TRIGGER
-- When a user registers through Supabase Auth, automatically initialize their
-- profile, initial rank state, and default user settings.
-- ==============================================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
    INSERT INTO public.profiles (id, email, display_name)
    VALUES (
        new.id,
        new.email,
        COALESCE(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1), 'Tenpo Scholar')
    )
    ON CONFLICT (id) DO NOTHING;

    INSERT INTO public.rank_state (user_id, rp, tier, division, streak_current, streak_longest)
    VALUES (new.id, 0, 'Iron', 4, 0, 0)
    ON CONFLICT (user_id) DO NOTHING;

    INSERT INTO public.user_settings (user_id, theme_preset_id, overlay_opacity)
    VALUES (new.id, 'velvet-twilight', 0.15)
    ON CONFLICT (user_id) DO NOTHING;

    RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger execution
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
