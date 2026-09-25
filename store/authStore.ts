// ==============================================================================
// TENPO AUTH & CLOUD SYNC STORE (Zustand)
// Local-first, cloud-optional. Zero sign-in gate.
// ==============================================================================

import { create } from 'zustand';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';
import { pullRemoteData, pushToRemote } from '../lib/sync';
import { useSubjectStore } from './subjectStore';
import { useTimerStore } from './timerStore';
import { useRankStore } from './rankStore';

interface AuthUser {
  id: string;
  email: string | null;
}

interface AuthStoreState {
  user: AuthUser | null;
  isLoading: boolean;
  isSyncing: boolean;
  lastSyncedAt: string | null;
  authModalOpen: boolean;

  setAuthModalOpen: (open: boolean) => void;
  initAuth: () => Promise<void>;
  signInWithEmail: (email: string, pass: string) => Promise<{ error?: string }>;
  signUpWithEmail: (email: string, pass: string) => Promise<{ error?: string }>;
  signInWithGoogle: () => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
  syncNow: () => Promise<void>;
}

export const useAuthStore = create<AuthStoreState>((set, get) => ({
  user: null,
  isLoading: true,
  isSyncing: false,
  lastSyncedAt: null,
  authModalOpen: false,

  setAuthModalOpen: (authModalOpen) => set({ authModalOpen }),

  initAuth: async () => {
    if (!supabase || !isSupabaseConfigured) {
      set({ isLoading: false });
      return;
    }

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (session?.user) {
        set({
          user: { id: session.user.id, email: session.user.email || null },
          isLoading: false,
        });
        // Initial merge sync
        get().syncNow();
      } else {
        set({ user: null, isLoading: false });
      }

      // Listen for auth state transitions
      supabase.auth.onAuthStateChange(async (_event, session) => {
        if (session?.user) {
          set({
            user: { id: session.user.id, email: session.user.email || null },
          });
          get().syncNow();
        } else {
          set({ user: null });
        }
      });
    } catch (err) {
      console.warn('[Auth] Init error:', err);
      set({ isLoading: false });
    }
  },

  signInWithEmail: async (email, password) => {
    if (!supabase) return { error: 'Supabase is not configured yet.' };
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) return { error: error.message };
      set({ authModalOpen: false });
      return {};
    } catch (err: any) {
      return { error: err.message || 'Authentication failed' };
    }
  },

  signUpWithEmail: async (email, password) => {
    if (!supabase) return { error: 'Supabase is not configured yet.' };
    try {
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) return { error: error.message };
      set({ authModalOpen: false });
      return {};
    } catch (err: any) {
      return { error: err.message || 'Signup failed' };
    }
  },

  signInWithGoogle: async () => {
    if (!supabase) return { error: 'Supabase is not configured yet.' };
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: typeof window !== 'undefined' ? `${window.location.origin}` : undefined,
        },
      });
      if (error) return { error: error.message };
      return {};
    } catch (err: any) {
      return { error: err.message || 'OAuth initiation failed' };
    }
  },

  signOut: async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    set({ user: null, lastSyncedAt: null });
  },

  syncNow: async () => {
    const { user } = get();
    if (!user || !supabase) return;

    set({ isSyncing: true });

    try {
      // 1. Pull remote updates
      const remote = await pullRemoteData(user.id);
      if (remote) {
        if (remote.subjects && remote.subjects.length > 0) {
          useSubjectStore.getState().setSubjects(remote.subjects);
        }
        if (remote.topics && remote.topics.length > 0) {
          useSubjectStore.getState().setTopics(remote.topics);
        }
        if (remote.sessions && remote.sessions.length > 0) {
          useTimerStore.getState().setSessions(remote.sessions);
        }
        if (remote.rankState) {
          useRankStore.getState().setRankState(remote.rankState);
        }
      }

      // 2. Push unified local data
      const subjectState = useSubjectStore.getState();
      const timerState = useTimerStore.getState();
      const rankState = useRankStore.getState();

      await pushToRemote({
        userId: user.id,
        subjects: subjectState.subjects,
        topics: subjectState.topics,
        sessions: timerState.sessions,
        rankState: {
          totalRp: rankState.totalRp,
          currentStreak: rankState.currentStreak,
          longestStreak: rankState.longestStreak,
          lastActiveDate: rankState.lastActiveDate,
          shieldUntil: rankState.shieldUntil,
          restTokens: rankState.restTokens,
          history: rankState.history,
          logs: rankState.logs,
        },
      });

      set({
        isSyncing: false,
        lastSyncedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      });
    } catch (err) {
      console.warn('[Sync] Sync failed non-blockingly:', err);
      set({ isSyncing: false });
    }
  },
}));
