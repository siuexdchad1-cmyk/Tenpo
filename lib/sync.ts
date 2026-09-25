// ==============================================================================
// TENPO LOCAL-FIRST BACKGROUND SYNC ENGINE
// Transparent cloud backup: zero blocking, zero UI freezes, debounced push.
// ==============================================================================

import { supabase } from './supabaseClient';
import { Subject, Topic, SessionLog } from './types';
import { RankStateData } from './rank';

let debounceTimeout: NodeJS.Timeout | null = null;

export interface RemoteSyncPayload {
  userId: string;
  subjects: Subject[];
  topics: Topic[];
  sessions: SessionLog[];
  rankState: RankStateData;
}

/**
 * Pull remote data for an authenticated user and merge with local state.
 * Policy: Remote records merge with local records (remote wins on ID conflicts for v1).
 */
export async function pullRemoteData(userId: string): Promise<{
  subjects?: Subject[];
  topics?: Topic[];
  sessions?: SessionLog[];
  rankState?: Partial<RankStateData>;
} | null> {
  if (!supabase || !userId) return null;

  try {
    const [subRes, topRes, sessRes, rankRes] = await Promise.all([
      supabase.from('subjects').select('*').eq('user_id', userId),
      supabase.from('topics').select('*'),
      supabase.from('sessions').select('*').eq('user_id', userId).order('started_at', { ascending: false }).limit(200),
      supabase.from('rank_state').select('*').eq('user_id', userId).maybeSingle(),
    ]);

    const subjects: Subject[] = (subRes.data || []).map((s: any) => ({
      id: s.id,
      name: s.name,
      color: s.color,
      goalHours: Number(s.goal_hours || 50),
      createdAt: s.created_at,
    }));

    const topics: Topic[] = (topRes.data || []).map((t: any) => ({
      id: t.id,
      subjectId: t.subject_id,
      name: t.name,
      completed: t.completed,
      note: t.note || '',
      estimatedHours: Number(t.estimated_hours || 5),
    }));

    const sessions: SessionLog[] = (sessRes.data || []).map((sess: any) => ({
      id: sess.id,
      subjectId: sess.subject_id,
      taskId: sess.task_id,
      mode: sess.mode,
      durationSec: sess.duration_sec,
      startedAt: sess.started_at,
      completed: sess.completed,
    }));

    const rankState: Partial<RankStateData> | undefined = rankRes.data
      ? {
          totalRp: rankRes.data.rp,
          currentStreak: rankRes.data.streak_current,
          longestStreak: rankRes.data.streak_longest,
          lastActiveDate: rankRes.data.last_active_date,
          shieldUntil: rankRes.data.shield_until,
          restTokens: rankRes.data.rest_tokens ?? 1,
          history: rankRes.data.history || [],
        }
      : undefined;

    return { subjects, topics, sessions, rankState };
  } catch (err) {
    console.warn('[Sync] Non-blocking pull error:', err);
    return null;
  }
}

/**
 * Push local state to Supabase in the background.
 * Uses upserts for subjects, topics, sessions, and rank_state.
 */
export async function pushToRemote(payload: RemoteSyncPayload): Promise<void> {
  if (!supabase || !payload.userId) return;

  try {
    const { userId, subjects, topics, sessions, rankState } = payload;

    // 1. Sync Subjects
    if (subjects.length > 0) {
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

    // 2. Sync Topics
    if (topics.length > 0) {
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

    // 3. Sync Sessions
    if (sessions.length > 0) {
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

    // 4. Sync Rank State
    await supabase.from('rank_state').upsert(
      {
        user_id: userId,
        rp: rankState.totalRp,
        streak_current: rankState.currentStreak,
        streak_longest: rankState.longestStreak,
        last_active_date: rankState.lastActiveDate,
        shield_until: rankState.shieldUntil,
        rest_tokens: rankState.restTokens,
        history: rankState.history,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id' }
    );
  } catch (err) {
    console.warn('[Sync] Non-blocking push error:', err);
  }
}

/**
 * Debounced background push scheduler (runs after 5 seconds of inactivity).
 */
export function scheduleDebouncedSync(payload: RemoteSyncPayload): void {
  if (debounceTimeout) clearTimeout(debounceTimeout);
  debounceTimeout = setTimeout(() => {
    pushToRemote(payload);
  }, 5000);
}
