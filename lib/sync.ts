// ==============================================================================
// TENPO LOCAL-FIRST BACKGROUND SYNC ENGINE
// Transparent cloud backup: zero blocking, zero UI freezes, debounced push.
// Fully synchronizes profiles, tasks, subjects, sessions, rank, and settings.
// ==============================================================================

import { supabase } from './supabaseClient';
import { Subject, Topic, SessionLog, TaskItem } from './types';
import { RankStateData } from './rank';

let debounceTimeout: NodeJS.Timeout | null = null;

export interface UserSettingsSync {
  themePresetId: string;
  overlayOpacity: number;
  font: string;
  chimeSound: string;
  zenMode: boolean;
  autoStartBreaks: boolean;
  autoStartPomodoros: boolean;
  masterVolume: number;
}

export interface UserProfileSync {
  displayName: string;
  avatarUrl?: string;
  dailyGoalMinutes: number;
}

export interface RemoteSyncPayload {
  userId: string;
  profile?: UserProfileSync;
  subjects: Subject[];
  topics: Topic[];
  tasks: TaskItem[];
  sessions: SessionLog[];
  rankState: RankStateData;
  settings?: UserSettingsSync;
}

/**
 * Pull remote data for an authenticated user and merge with local state.
 * Gracefully ignores tables if not yet created or offline.
 */
export async function pullRemoteData(userId: string): Promise<{
  profile?: UserProfileSync;
  subjects?: Subject[];
  topics?: Topic[];
  tasks?: TaskItem[];
  sessions?: SessionLog[];
  rankState?: Partial<RankStateData>;
  settings?: UserSettingsSync;
} | null> {
  if (!supabase || !userId) return null;

  try {
    const [subRes, topRes, taskRes, sessRes, rankRes, profRes, setRes] = await Promise.allSettled([
      supabase.from('subjects').select('*').eq('user_id', userId),
      supabase.from('topics').select('*'),
      supabase.from('tasks').select('*').eq('user_id', userId),
      supabase.from('sessions').select('*').eq('user_id', userId).order('started_at', { ascending: false }).limit(200),
      supabase.from('rank_state').select('*').eq('user_id', userId).maybeSingle(),
      supabase.from('profiles').select('*').eq('id', userId).maybeSingle(),
      supabase.from('user_settings').select('*').eq('user_id', userId).maybeSingle(),
    ]);

    // 1. Subjects
    const subjects: Subject[] | undefined =
      subRes.status === 'fulfilled' && subRes.value.data
        ? subRes.value.data.map((s: any) => ({
            id: s.id,
            name: s.name,
            color: s.color || '#DFB6B2',
            goalHours: Number(s.goal_hours || 50),
            createdAt: s.created_at,
          }))
        : undefined;

    // 2. Topics
    const topics: Topic[] | undefined =
      topRes.status === 'fulfilled' && topRes.value.data
        ? topRes.value.data.map((t: any) => ({
            id: t.id,
            subjectId: t.subject_id,
            name: t.name,
            completed: Boolean(t.completed),
            note: t.note || '',
            estimatedHours: Number(t.estimated_hours || 5),
          }))
        : undefined;

    // 3. Tasks
    const tasks: TaskItem[] | undefined =
      taskRes.status === 'fulfilled' && taskRes.value.data
        ? taskRes.value.data.map((t: any) => ({
            id: t.id,
            title: t.title,
            subjectId: t.subject_id,
            estimatedPomodoros: Number(t.estimated_pomodoros || 2),
            completedPomodoros: Number(t.completed_pomodoros || 0),
            status: t.status || 'todo',
            isCommitted: Boolean(t.is_committed),
            plannedDate: t.planned_date || undefined,
            createdAt: t.created_at || new Date().toISOString(),
          }))
        : undefined;

    // 4. Sessions
    const sessions: SessionLog[] | undefined =
      sessRes.status === 'fulfilled' && sessRes.value.data
        ? sessRes.value.data.map((sess: any) => ({
            id: sess.id,
            subjectId: sess.subject_id,
            taskId: sess.task_id,
            mode: sess.mode,
            durationSec: Number(sess.duration_sec || 0),
            startedAt: sess.started_at,
            completed: Boolean(sess.completed),
          }))
        : undefined;

    // 5. Rank State
    const rankState: Partial<RankStateData> | undefined =
      rankRes.status === 'fulfilled' && rankRes.value.data
        ? {
            totalRp: Number(rankRes.value.data.rp || 0),
            currentStreak: Number(rankRes.value.data.streak_current || 0),
            longestStreak: Number(rankRes.value.data.streak_longest || 0),
            lastActiveDate: rankRes.value.data.last_active_date,
            history: rankRes.value.data.history || [],
          }
        : undefined;

    // 6. Profile
    const profile: UserProfileSync | undefined =
      profRes.status === 'fulfilled' && profRes.value.data
        ? {
            displayName: profRes.value.data.display_name || 'Tenpo Scholar',
            avatarUrl: profRes.value.data.avatar_url || '',
            dailyGoalMinutes: Number(profRes.value.data.daily_goal_minutes || 60),
          }
        : undefined;

    // 7. Settings
    const settings: UserSettingsSync | undefined =
      setRes.status === 'fulfilled' && setRes.value.data
        ? {
            themePresetId: setRes.value.data.theme_preset_id || 'velvet-twilight',
            overlayOpacity: Number(setRes.value.data.overlay_opacity ?? 0.15),
            font: setRes.value.data.font || 'Satoshi',
            chimeSound: setRes.value.data.chime_sound || 'singing_bowl',
            zenMode: Boolean(setRes.value.data.zen_mode),
            autoStartBreaks: Boolean(setRes.value.data.auto_start_breaks),
            autoStartPomodoros: Boolean(setRes.value.data.auto_start_pomodoros),
            masterVolume: Number(setRes.value.data.master_volume ?? 0.7),
          }
        : undefined;

    return { profile, subjects, topics, tasks, sessions, rankState, settings };
  } catch (err) {
    console.warn('[Sync] Non-blocking pull error:', err);
    return null;
  }
}

/**
 * Push local state to Supabase in the background.
 * Uses upserts for profiles, subjects, topics, tasks, sessions, rank_state, and user_settings.
 */
export async function pushToRemote(payload: RemoteSyncPayload): Promise<void> {
  if (!supabase || !payload.userId) return;

  try {
    const { userId, profile, subjects, topics, tasks, sessions, rankState, settings } = payload;

    // 1. Profile
    if (profile) {
      await supabase.from('profiles').upsert(
        {
          id: userId,
          display_name: profile.displayName,
          avatar_url: profile.avatarUrl || '',
          daily_goal_minutes: profile.dailyGoalMinutes,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'id' }
      );
    }

    // 2. Subjects
    if (subjects && subjects.length > 0) {
      const dbSubjects = subjects.map((s) => ({
        id: s.id,
        user_id: userId,
        name: s.name,
        color: s.color,
        goal_hours: s.goalHours,
        created_at: s.createdAt,
      }));
      await supabase.from('subjects').upsert(dbSubjects, { onConflict: 'id' });
    }

    // 3. Topics
    if (topics && topics.length > 0) {
      const dbTopics = topics.map((t) => ({
        id: t.id,
        subject_id: t.subjectId,
        name: t.name,
        completed: t.completed,
        note: t.note || '',
        estimated_hours: t.estimatedHours || 5,
      }));
      await supabase.from('topics').upsert(dbTopics, { onConflict: 'id' });
    }

    // 4. Tasks / To-dos
    if (tasks && tasks.length > 0) {
      const dbTasks = tasks.map((t) => ({
        id: t.id,
        user_id: userId,
        subject_id: t.subjectId || null,
        title: t.title,
        estimated_pomodoros: t.estimatedPomodoros,
        completed_pomodoros: t.completedPomodoros,
        status: t.status,
        is_committed: Boolean(t.isCommitted),
        planned_date: t.plannedDate || null,
        created_at: t.createdAt,
      }));
      await supabase.from('tasks').upsert(dbTasks, { onConflict: 'id' });
    }

    // 5. Sessions
    if (sessions && sessions.length > 0) {
      const dbSessions = sessions.slice(0, 100).map((sess) => ({
        id: sess.id,
        user_id: userId,
        subject_id: sess.subjectId || null,
        task_id: sess.taskId || null,
        mode: sess.mode,
        duration_sec: sess.durationSec,
        started_at: sess.startedAt,
        completed: sess.completed,
      }));
      await supabase.from('sessions').upsert(dbSessions, { onConflict: 'id' });
    }

    // 6. Rank State
    if (rankState) {
      await supabase.from('rank_state').upsert(
        {
          user_id: userId,
          rp: rankState.totalRp,
          streak_current: rankState.currentStreak,
          streak_longest: rankState.longestStreak,
          last_active_date: rankState.lastActiveDate,
          history: rankState.history,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id' }
      );
    }

    // 7. User Settings
    if (settings) {
      await supabase.from('user_settings').upsert(
        {
          user_id: userId,
          theme_preset_id: settings.themePresetId,
          overlay_opacity: settings.overlayOpacity,
          font: settings.font,
          chime_sound: settings.chimeSound,
          zen_mode: settings.zenMode,
          auto_start_breaks: settings.autoStartBreaks,
          auto_start_pomodoros: settings.autoStartPomodoros,
          master_volume: settings.masterVolume,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id' }
      );
    }
  } catch (err) {
    console.warn('[Sync] Non-blocking push error:', err);
  }
}

/**
 * Debounced background push scheduler (runs after 4 seconds of quiet).
 */
export function scheduleDebouncedSync(payload: RemoteSyncPayload): void {
  if (debounceTimeout) clearTimeout(debounceTimeout);
  debounceTimeout = setTimeout(() => {
    pushToRemote(payload);
  }, 4000);
}
