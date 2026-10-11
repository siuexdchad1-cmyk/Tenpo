// ==============================================================================
// TENPO AUTH & ACCOUNT MANAGEMENT STORE (Zustand + Persist)
// Local-first, Cloud-synchronized, Multi-Account Architecture.
// Stores all user accounts, profiles, isolated data snapshots, and cloud state.
// Supports: Email/Pass, 4-digit PIN, Instant Archetype Personas, Guest Mode,
// Social Handlers, Data Export/Import, and Timeout-Protected Supabase Sync.
// ==============================================================================

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import {
  supabase,
  isOfflineMode,
  setOfflineMode,
  withTimeout,
  pingActiveSupabase,
} from '../lib/supabaseClient';
import { pullRemoteData, pushToRemote, RemoteSyncPayload } from '../lib/sync';
import { useSubjectStore } from './subjectStore';
import { useTaskStore } from './taskStore';
import { useTimerStore } from './timerStore';
import { useRankStore } from './rankStore';
import { useSettingsStore } from './settingsStore';
import { Subject, Topic, SessionLog, TaskItem } from '../lib/types';
import { RankStateData } from '../lib/rank';

export interface UserAccount {
  id: string;
  email: string | null;
  displayName: string;
  avatar: string; // Preset icon identifier or image URL
  createdAt: string;
  lastLoginAt: string;
  isCloudSynced: boolean;
  pinProtected?: boolean;
  accountType?: 'email' | 'pin' | 'persona' | 'guest' | 'oauth';
}

export interface UserDataSnapshot {
  subjects: Subject[];
  topics: Topic[];
  tasks: TaskItem[];
  sessions: SessionLog[];
  rankState: {
    totalRp: number;
    currentStreak: number;
    longestStreak: number;
    lastActiveDate: string | null;
    history: any[];
  };
  settings: {
    selectedPresetId: string;
    overlayOpacity: number;
    font: string;
  };
}

export interface StoredAccountRecord {
  account: UserAccount;
  snapshot: UserDataSnapshot;
  passwordHash?: string; // Simple local salt-hash for offline verification
  pinHash?: string;      // Simple 4-digit pin hash
}

export type StudyPersonaId = 'scholar' | 'architect' | 'creative' | 'zen';

interface AuthStoreState {
  user: UserAccount | null;
  accounts: StoredAccountRecord[];
  isLoading: boolean;
  isSyncing: boolean;
  lastSyncedAt: string | null;
  syncError: string | null;
  authModalOpen: boolean;

  // Actions
  setAuthModalOpen: (open: boolean) => void;
  initAuth: () => Promise<void>;

  // Authentication options
  signInWithEmail: (email: string, pass: string) => Promise<{ error?: string }>;
  signUpWithEmail: (
    email: string,
    pass: string,
    displayName?: string,
    avatar?: string,
    pin?: string
  ) => Promise<{ error?: string; requiresEmailConfirmation?: boolean }>;
  signInWithPin: (pin: string, accountId?: string) => Promise<{ error?: string }>;
  setAccountPin: (pin: string) => Promise<{ error?: string }>;
  removeAccountPin: () => Promise<void>;

  // Instant archetypes & Guest
  startWithPersona: (personaId: StudyPersonaId) => Promise<void>;
  continueAsGuest: () => Promise<void>;
  continueWithSocialLocal: (
    provider: 'google' | 'github' | 'apple' | 'discord',
    handle?: string,
    customEmail?: string,
    customAvatar?: string
  ) => Promise<void>;

  // Social OAuth (Cloud)
  signInWithGoogle: () => Promise<{ error?: string; isProviderDisabled?: boolean; provider?: string; setupUrl?: string }>;
  signInWithGitHub: () => Promise<{ error?: string; isProviderDisabled?: boolean; provider?: string; setupUrl?: string }>;
  signInWithOAuth: (provider: 'google' | 'github' | 'apple' | 'discord') => Promise<{ error?: string; isProviderDisabled?: boolean; provider?: string; setupUrl?: string }>;
  sendPasswordReset: (email: string) => Promise<{ error?: string }>;

  // Multi-account & Profile
  switchAccount: (userId: string) => Promise<void>;
  updateProfile: (updates: { displayName?: string; avatar?: string }) => Promise<void>;
  deleteAccount: (userId: string) => Promise<void>;
  signOut: () => Promise<void>;

  // Data backup & sync
  syncNow: () => Promise<void>;
  exportAccountData: () => string;
  importAccountData: (jsonStr: string) => Promise<{ error?: string }>;
  getAccountSummary: () => {
    taskCount: number;
    subjectCount: number;
    sessionCount: number;
    streak: number;
    rankTier: string;
  };
}

// Simple deterministic hash for local offline account verification
function simpleHash(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return `hash_${Math.abs(hash).toString(16)}`;
}

// Capture a complete data snapshot of the current active session
function captureCurrentSnapshot(): UserDataSnapshot {
  const subjects = useSubjectStore.getState().subjects;
  const topics = useSubjectStore.getState().topics;
  const tasks = useTaskStore.getState().tasks;
  const sessions = useTimerStore.getState().sessions;
  const rank = useRankStore.getState();
  const settings = useSettingsStore.getState();

  return {
    subjects,
    topics,
    tasks,
    sessions,
    rankState: {
      totalRp: rank.totalRp,
      currentStreak: rank.currentStreak,
      longestStreak: rank.longestStreak,
      lastActiveDate: rank.lastActiveDate,
      history: rank.history,
    },
    settings: {
      selectedPresetId: settings.selectedPresetId,
      overlayOpacity: settings.overlayOpacity,
      font: settings.font,
    },
  };
}

// Restore a data snapshot into all stores
function restoreSnapshot(snapshot: UserDataSnapshot): void {
  if (snapshot.subjects) useSubjectStore.getState().setSubjects(snapshot.subjects);
  if (snapshot.topics) useSubjectStore.getState().setTopics(snapshot.topics);
  if (snapshot.tasks) useTaskStore.getState().setTasks(snapshot.tasks);
  if (snapshot.sessions) useTimerStore.getState().setSessions(snapshot.sessions);
  if (snapshot.rankState) useRankStore.getState().setRankState(snapshot.rankState);
  if (snapshot.settings) {
    useSettingsStore.getState().setSelectedPresetId(snapshot.settings.selectedPresetId);
    useSettingsStore.getState().setOverlayOpacity(snapshot.settings.overlayOpacity);
  }
}

// Preset Archetype data seeds
const PERSONA_CONFIGS: Record<StudyPersonaId, {
  name: string;
  avatar: string;
  themeId: string;
  subjects: { name: string; color: string; goal: number }[];
  tasks: string[];
}> = {
  scholar: {
    name: 'Classical Scholar',
    avatar: 'scholar',
    themeId: 'velvet-twilight',
    subjects: [
      { name: 'Classical Philosophy', color: '#DFB6B2', goal: 40 },
      { name: 'Literature & Analysis', color: '#854F6C', goal: 35 },
      { name: 'Historical Research', color: '#FBE4D8', goal: 25 },
    ],
    tasks: [
      'Read Chapter 3 & annotate primary sources',
      'Draft thesis outline for comparative critique',
    ],
  },
  architect: {
    name: 'Deep Work Architect',
    avatar: 'mountain',
    themeId: 'obsidian-nebula',
    subjects: [
      { name: 'Distributed Systems', color: '#6ee7b7', goal: 50 },
      { name: 'Algorithm Mastery', color: '#38bdf8', goal: 40 },
      { name: 'System Design', color: '#a78bfa', goal: 30 },
    ],
    tasks: [
      'Implement concurrency primitives & benchmarks',
      'Review database indexing and query plans',
    ],
  },
  creative: {
    name: 'Nocturnal Creative',
    avatar: 'moon',
    themeId: 'nordic-aurora',
    subjects: [
      { name: 'Fluid UI & Motion Design', color: '#fbcfe8', goal: 35 },
      { name: 'Creative Writing', color: '#c084fc', goal: 30 },
      { name: 'Acoustic Soundscapes', color: '#fde047', goal: 20 },
    ],
    tasks: [
      'Sketch modal micro-interaction prototypes',
      'Compose ambient soundscape palette',
    ],
  },
  zen: {
    name: 'Zen Minimalist',
    avatar: 'zen',
    themeId: 'kyoto-mist',
    subjects: [
      { name: 'Deep Mindfulness', color: '#FBE4D8', goal: 20 },
      { name: 'Focused Reading', color: '#6ee7b7', goal: 30 },
    ],
    tasks: [
      '25-minute single-task immersion sprint',
    ],
  },
};

// Helper to format Supabase user into Tenpo UserAccount with Google/GitHub profile metadata
function mapSupabaseUser(user: any): UserAccount {
  const provider = user.app_metadata?.provider || user.identities?.[0]?.provider || 'email';
  const isGoogle = provider === 'google';
  const isGitHub = provider === 'github';
  const isOAuth = isGoogle || isGitHub || (!!provider && provider !== 'email');

  const displayName =
    user.user_metadata?.full_name ||
    user.user_metadata?.name ||
    user.user_metadata?.display_name ||
    user.email?.split('@')[0] ||
    (isGoogle ? 'Google Scholar' : 'Tenpo Scholar');

  const avatar =
    user.user_metadata?.avatar_url ||
    user.user_metadata?.picture ||
    user.user_metadata?.avatar ||
    (isGoogle ? 'scholar' : isGitHub ? 'compass' : 'scholar');

  return {
    id: user.id,
    email: user.email || null,
    displayName,
    avatar,
    createdAt: user.created_at || new Date().toISOString(),
    lastLoginAt: new Date().toISOString(),
    isCloudSynced: true,
    accountType: isOAuth ? 'oauth' : 'email',
  };
}

let authStateSubscribed = false;

export const useAuthStore = create<AuthStoreState>()(
  persist(
    (set, get) => ({
      user: null,
      accounts: [],
      isLoading: true,
      isSyncing: false,
      lastSyncedAt: null,
      syncError: null,
      authModalOpen: false,

      setAuthModalOpen: (authModalOpen) => set({ authModalOpen }),

      initAuth: async () => {
        // 1. Process URL parameters if returning from OAuth flow
        if (typeof window !== 'undefined') {
          const urlParams = new URLSearchParams(window.location.search);
          const authError = urlParams.get('error_description') || urlParams.get('error');
          const code = urlParams.get('code');

          if (authError) {
            set({ syncError: `Google sign-in notice: ${authError}`, authModalOpen: true });
            const cleanUrl = new URL(window.location.href);
            cleanUrl.searchParams.delete('error');
            cleanUrl.searchParams.delete('error_description');
            cleanUrl.searchParams.delete('error_code');
            window.history.replaceState({}, document.title, cleanUrl.pathname + (cleanUrl.search || ''));
          }

          if (code && supabase && !isOfflineMode()) {
            try {
              const { data } = await supabase.auth.exchangeCodeForSession(code);
              if (data?.session?.user) {
                const cloudUser = mapSupabaseUser(data.session.user);
                const { accounts } = get();
                const existingIdx = accounts.findIndex(
                  (a) =>
                    a.account.id === cloudUser.id ||
                    (cloudUser.email && a.account.email?.toLowerCase() === cloudUser.email.toLowerCase())
                );
                let updatedAccounts: StoredAccountRecord[];
                if (existingIdx >= 0) {
                  updatedAccounts = accounts.map((a, i) =>
                    i === existingIdx ? { ...a, account: cloudUser } : a
                  );
                } else {
                  updatedAccounts = [
                    ...accounts,
                    { account: cloudUser, snapshot: captureCurrentSnapshot() },
                  ];
                }
                set({
                  user: cloudUser,
                  accounts: updatedAccounts,
                  isLoading: false,
                  authModalOpen: false,
                });
                get().syncNow();
              }
              const cleanUrl = new URL(window.location.href);
              cleanUrl.searchParams.delete('code');
              cleanUrl.searchParams.delete('state');
              window.history.replaceState({}, document.title, cleanUrl.pathname + (cleanUrl.search || ''));
            } catch (exchangeErr) {
              console.warn('[AuthStore] OAuth code exchange warning:', exchangeErr);
            }
          }
        }

        // 2. Setup persistent Supabase Auth Listener (only once)
        if (supabase && !isOfflineMode() && !authStateSubscribed) {
          authStateSubscribed = true;
          supabase.auth.onAuthStateChange(async (event, newSession) => {
            if (
              newSession?.user &&
              (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED')
            ) {
              const cloudUser = mapSupabaseUser(newSession.user);
              const { accounts } = get();
              const existingIdx = accounts.findIndex(
                (a) =>
                  a.account.id === cloudUser.id ||
                  (cloudUser.email && a.account.email?.toLowerCase() === cloudUser.email.toLowerCase())
              );
              let updatedAccounts: StoredAccountRecord[];
              if (existingIdx >= 0) {
                updatedAccounts = accounts.map((a, i) =>
                  i === existingIdx ? { ...a, account: cloudUser } : a
                );
              } else {
                updatedAccounts = [
                  ...accounts,
                  { account: cloudUser, snapshot: captureCurrentSnapshot() },
                ];
              }
              set({
                user: cloudUser,
                accounts: updatedAccounts,
                isLoading: false,
                authModalOpen: false,
              });
              get().syncNow();
            } else if (event === 'SIGNED_OUT') {
              const { user } = get();
              if (user?.isCloudSynced) {
                set({ user: null, lastSyncedAt: null });
              }
            }
          });
        }

        // 3. Check for existing active session
        if (supabase && !isOfflineMode()) {
          try {
            const isReachable = await pingActiveSupabase();
            if (isReachable) {
              const {
                data: { session },
              } = await withTimeout(supabase.auth.getSession(), 2500);

              if (session?.user) {
                const cloudUser = mapSupabaseUser(session.user);
                const { accounts } = get();
                const existingIdx = accounts.findIndex(
                  (a) =>
                    a.account.id === cloudUser.id ||
                    (cloudUser.email && a.account.email?.toLowerCase() === cloudUser.email.toLowerCase())
                );
                let updatedAccounts: StoredAccountRecord[];
                if (existingIdx >= 0) {
                  updatedAccounts = accounts.map((a, i) =>
                    i === existingIdx ? { ...a, account: cloudUser } : a
                  );
                } else {
                  updatedAccounts = [
                    ...accounts,
                    { account: cloudUser, snapshot: captureCurrentSnapshot() },
                  ];
                }
                set({ user: cloudUser, accounts: updatedAccounts, isLoading: false });
                get().syncNow();
                return;
              }
            }
          } catch (err) {
            console.warn('[AuthStore] Supabase init check bypassed (using local account):', err);
          }
        }

        // 4. Local active user check
        const { user } = get();
        set({ user: user || null, isLoading: false });
      },

      signInWithEmail: async (email, password) => {
        const cleanEmail = email.trim().toLowerCase();
        let cloudSuccess = false;
        let cloudUserId: string | null = null;
        let cloudAuthError: string | null = null;

        // Try Supabase Auth first with 3-second timeout protection
        if (supabase && !isOfflineMode()) {
          try {
            const { data, error } = await withTimeout(
              supabase.auth.signInWithPassword({
                email: cleanEmail,
                password,
              }),
              3000
            );

            if (!error && data.session?.user) {
              cloudSuccess = true;
              cloudUserId = data.session.user.id;
            } else if (error) {
              cloudAuthError = error.message;
            }
          } catch {
            // Cloud unreachable or timed out: fall back to local authentication
          }
        }

        // Check local accounts directory
        const { accounts } = get();
        const existingRecord = accounts.find(
          (a) => a.account.email?.toLowerCase() === cleanEmail
        );

        // If local record exists, verify password
        if (existingRecord) {
          if (existingRecord.passwordHash && existingRecord.passwordHash !== simpleHash(password)) {
            return { error: 'Incorrect password for this account.' };
          }

          const now = new Date().toISOString();
          const activeUser: UserAccount = {
            ...existingRecord.account,
            lastLoginAt: now,
            isCloudSynced: cloudSuccess,
          };

          restoreSnapshot(existingRecord.snapshot);

          const updatedAccounts = accounts.map((a) =>
            a.account.id === activeUser.id ? { ...a, account: activeUser } : a
          );

          set({
            user: activeUser,
            accounts: updatedAccounts,
            authModalOpen: false,
            syncError: null,
          });

          if (cloudSuccess) get().syncNow();
          return {};
        }

        // If no local record exists, but cloud auth succeeded:
        if (cloudSuccess && cloudUserId) {
          const now = new Date().toISOString();
          const activeUser: UserAccount = {
            id: cloudUserId,
            email: cleanEmail,
            displayName: cleanEmail.split('@')[0],
            avatar: 'scholar',
            createdAt: now,
            lastLoginAt: now,
            isCloudSynced: true,
            accountType: 'email',
          };

          const currentSnapshot = captureCurrentSnapshot();
          const updatedAccounts = [...accounts, {
            account: activeUser,
            snapshot: currentSnapshot,
            passwordHash: simpleHash(password),
          }];

          set({
            user: activeUser,
            accounts: updatedAccounts,
            authModalOpen: false,
            syncError: null,
          });

          get().syncNow();
          return {};
        }

        // If cloud returned explicit invalid credentials or user not found:
        if (cloudAuthError) {
          return { error: cloudAuthError };
        }

        return {
          error: 'No account found with this email on this device. Please create an account or use an Instant Persona.',
        };
      },

      signUpWithEmail: async (email, password, displayName, avatar = 'scholar', pin) => {
        const cleanEmail = email.trim().toLowerCase();
        const cleanName = displayName?.trim() || cleanEmail.split('@')[0];
        let cloudSuccess = false;
        let cloudUserId: string | null = null;
        let requiresEmailConfirmation = false;

        // Check if an account already exists locally with this email
        const { accounts } = get();
        const existingLocal = accounts.find(
          (a) => a.account.email?.toLowerCase() === cleanEmail
        );
        if (existingLocal) {
          return { error: 'An account with this email already exists on this device. Please sign in instead.' };
        }

        // Try Supabase sign up with 3.5s timeout protection
        if (supabase && !isOfflineMode()) {
          try {
            const { data, error } = await withTimeout(
              supabase.auth.signUp({
                email: cleanEmail,
                password,
                options: {
                  data: {
                    display_name: cleanName,
                    avatar,
                  },
                },
              }),
              3500
            );

            if (error) {
              if (error.message.toLowerCase().includes('already registered')) {
                return { error: 'An account with this email is already registered. Please sign in.' };
              }
              // Other errors (e.g. invalid email format)
              if (error.message.includes('valid email') || error.message.includes('Password')) {
                return { error: error.message };
              }
            } else if (data?.user) {
              cloudSuccess = true;
              cloudUserId = data.user.id;
              if (!data.session) {
                requiresEmailConfirmation = true;
              }
            }
          } catch {
            // Cloud timeout or offline: gracefully proceed with local account
          }
        }

        const now = new Date().toISOString();
        const newAccount: UserAccount = {
          id: cloudUserId || `user_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
          email: cleanEmail,
          displayName: cleanName,
          avatar,
          createdAt: now,
          lastLoginAt: now,
          isCloudSynced: cloudSuccess,
          pinProtected: Boolean(pin && pin.length >= 4),
          accountType: 'email',
        };

        const currentSnapshot = captureCurrentSnapshot();
        const newRecord: StoredAccountRecord = {
          account: newAccount,
          snapshot: currentSnapshot,
          passwordHash: simpleHash(password),
          pinHash: pin && pin.length >= 4 ? simpleHash(pin) : undefined,
        };

        const updatedAccounts = accounts.filter(
          (a) => a.account.email?.toLowerCase() !== cleanEmail
        );
        updatedAccounts.push(newRecord);

        set({
          user: newAccount,
          accounts: updatedAccounts,
          authModalOpen: false,
          syncError: null,
        });

        if (cloudSuccess && !requiresEmailConfirmation) {
          get().syncNow();
        }

        return { requiresEmailConfirmation };
      },

      signInWithPin: async (pin: string, accountId?: string) => {
        const { accounts, user } = get();
        const targetHash = simpleHash(pin);

        // Find matching record
        let record: StoredAccountRecord | undefined;
        if (accountId) {
          record = accounts.find((a) => a.account.id === accountId && a.pinHash === targetHash);
        } else if (user) {
          record = accounts.find((a) => a.account.id === user.id && a.pinHash === targetHash);
        } else {
          // Find any account on device matching PIN
          record = accounts.find((a) => a.pinHash === targetHash);
        }

        if (!record) {
          return { error: 'Incorrect PIN code.' };
        }

        restoreSnapshot(record.snapshot);

        const updatedUser: UserAccount = {
          ...record.account,
          lastLoginAt: new Date().toISOString(),
        };

        set({
          user: updatedUser,
          authModalOpen: false,
          syncError: null,
        });

        if (updatedUser.isCloudSynced) get().syncNow();
        return {};
      },

      setAccountPin: async (pin: string) => {
        const { user, accounts } = get();
        if (!user) return { error: 'Must be logged in to set PIN.' };
        if (pin.length < 4) return { error: 'PIN must be at least 4 digits.' };

        const targetHash = simpleHash(pin);
        const updatedAccounts = accounts.map((rec) => {
          if (rec.account.id === user.id) {
            return {
              ...rec,
              pinHash: targetHash,
              account: { ...rec.account, pinProtected: true },
            };
          }
          return rec;
        });

        set({
          user: { ...user, pinProtected: true },
          accounts: updatedAccounts,
        });
        return {};
      },

      removeAccountPin: async () => {
        const { user, accounts } = get();
        if (!user) return;

        const updatedAccounts = accounts.map((rec) => {
          if (rec.account.id === user.id) {
            const { pinHash, ...rest } = rec;
            return {
              ...rest,
              account: { ...rec.account, pinProtected: false },
            };
          }
          return rec;
        });

        set({
          user: { ...user, pinProtected: false },
          accounts: updatedAccounts,
        });
      },

      startWithPersona: async (personaId: StudyPersonaId) => {
        const { accounts, user } = get();
        const cfg = PERSONA_CONFIGS[personaId];

        // If an existing persona account already exists, switch to it
        const existingPersona = accounts.find(
          (a) => a.account.accountType === 'persona' && a.account.avatar === cfg.avatar
        );

        if (existingPersona) {
          await get().switchAccount(existingPersona.account.id);
          return;
        }

        // Save current session snapshot if active user
        if (user) {
          const snap = captureCurrentSnapshot();
          const savedAccounts = accounts.map((rec) =>
            rec.account.id === user.id ? { ...rec, snapshot: snap } : rec
          );
          set({ accounts: savedAccounts });
        }

        // Create new persona account
        const now = new Date().toISOString();
        const personaAccount: UserAccount = {
          id: `persona_${personaId}_${Date.now()}`,
          email: null,
          displayName: cfg.name,
          avatar: cfg.avatar,
          createdAt: now,
          lastLoginAt: now,
          isCloudSynced: false,
          accountType: 'persona',
        };

        // Create initial subjects
        const seededSubjects: Subject[] = cfg.subjects.map((s, idx) => ({
          id: `sub_${personaId}_${idx + 1}`,
          name: s.name,
          color: s.color,
          goalHours: s.goal,
          createdAt: now,
        }));

        // Create initial tasks
        const seededTasks: TaskItem[] = cfg.tasks.map((t, idx) => ({
          id: `task_${personaId}_${idx + 1}`,
          title: t,
          subjectId: seededSubjects[0]?.id,
          estimatedPomodoros: 2,
          completedPomodoros: 0,
          status: 'todo',
          isCommitted: idx === 0,
          createdAt: now,
        }));

        const personaSnapshot: UserDataSnapshot = {
          subjects: seededSubjects,
          topics: [],
          tasks: seededTasks,
          sessions: [],
          rankState: {
            totalRp: 25,
            currentStreak: 1,
            longestStreak: 1,
            lastActiveDate: new Date().toISOString().split('T')[0],
            history: [],
          },
          settings: {
            selectedPresetId: cfg.themeId,
            overlayOpacity: 0.15,
            font: 'Satoshi',
          },
        };

        restoreSnapshot(personaSnapshot);

        const updated = [...get().accounts, {
          account: personaAccount,
          snapshot: personaSnapshot,
        }];

        set({
          user: personaAccount,
          accounts: updated,
          authModalOpen: false,
          lastSyncedAt: null,
          syncError: null,
        });
      },

      continueAsGuest: async () => {
        const { accounts, user } = get();

        // Save current user snapshot if exists
        if (user) {
          const snap = captureCurrentSnapshot();
          const savedAccounts = accounts.map((rec) =>
            rec.account.id === user.id ? { ...rec, snapshot: snap } : rec
          );
          set({ accounts: savedAccounts });
        }

        const now = new Date().toISOString();
        const guestUser: UserAccount = {
          id: `guest_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
          email: null,
          displayName: 'Guest Scholar',
          avatar: 'scholar',
          createdAt: now,
          lastLoginAt: now,
          isCloudSynced: false,
          accountType: 'guest',
        };

        const currentSnapshot = captureCurrentSnapshot();
        const updated = [...get().accounts, {
          account: guestUser,
          snapshot: currentSnapshot,
        }];

        set({
          user: guestUser,
          accounts: updated,
          authModalOpen: false,
          lastSyncedAt: null,
          syncError: null,
        });
      },

      continueWithSocialLocal: async (provider, handle, customEmail, customAvatar) => {
        const { accounts, user } = get();
        if (user) {
          const snap = captureCurrentSnapshot();
          const savedAccounts = accounts.map((rec) =>
            rec.account.id === user.id ? { ...rec, snapshot: snap } : rec
          );
          set({ accounts: savedAccounts });
        }

        const cleanHandle = handle?.trim() || `${provider === 'google' ? 'Google' : provider.charAt(0).toUpperCase() + provider.slice(1)} Scholar`;
        const email =
          customEmail?.trim() ||
          (cleanHandle.includes('@')
            ? cleanHandle
            : `${cleanHandle.toLowerCase().replace(/[^a-z0-9]/g, '')}@${provider === 'google' ? 'gmail.com' : `${provider}.local`}`);
        const displayName = cleanHandle.includes('@') ? cleanHandle.split('@')[0] : cleanHandle;
        const now = new Date().toISOString();
        const socialAccount: UserAccount = {
          id: `social_${provider}_${Date.now()}`,
          email,
          displayName,
          avatar: customAvatar || (provider === 'google' ? 'scholar' : provider === 'github' ? 'compass' : 'zen'),
          createdAt: now,
          lastLoginAt: now,
          isCloudSynced: false,
          accountType: 'oauth',
        };

        const currentSnapshot = captureCurrentSnapshot();
        const updated = [...get().accounts, {
          account: socialAccount,
          snapshot: currentSnapshot,
        }];

        set({
          user: socialAccount,
          accounts: updated,
          authModalOpen: false,
        });
      },

      signInWithGoogle: async () => {
        return get().signInWithOAuth('google');
      },

      signInWithGitHub: async () => {
        return get().signInWithOAuth('github');
      },

      signInWithOAuth: async (provider) => {
        if (!supabase || isOfflineMode()) {
          return {
            error: 'Supabase cloud connection is not active. Please configure your live Supabase project in Cloud Settings, or use Instant Google Profile.',
          };
        }

        // Verify reachability first so we NEVER redirect browser into a dead DNS page
        const isReachable = await pingActiveSupabase();
        if (!isReachable) {
          return {
            error: 'Supabase cloud project is unreachable or offline. Verify the project URL in Cloud Settings, or use Instant Google Profile.',
          };
        }

        try {
          const redirectTo = typeof window !== 'undefined' ? `${window.location.origin}` : undefined;

          // Request OAuth URL without immediate window navigation so we can preflight check provider availability
          const { data, error } = await supabase.auth.signInWithOAuth({
            provider: provider as any,
            options: {
              redirectTo,
              skipBrowserRedirect: true,
            },
          });

          if (error) {
            return { error: error.message };
          }

          if (!data?.url) {
            return { error: `Failed to initialize ${provider} authentication flow.` };
          }

          // Preflight verify that the provider is enabled on the Supabase backend
          // When a provider is not enabled, Supabase returns HTTP 400 with "Unsupported provider: provider is not enabled"
          try {
            const preflight = await withTimeout(
              fetch(data.url, { method: 'GET', redirect: 'manual' }),
              3500
            );

            if (preflight.status === 400) {
              let bodyText = '';
              try {
                const json = await preflight.json();
                bodyText = json.msg || json.message || '';
              } catch {
                bodyText = await preflight.text();
              }

              if (bodyText.includes('not enabled') || preflight.headers.get('x-sb-error-code') === 'validation_failed') {
                return {
                  error: `${provider.charAt(0).toUpperCase() + provider.slice(1)} OAuth is not enabled in your Supabase project dashboard.`,
                  isProviderDisabled: true,
                  provider,
                  setupUrl: 'https://supabase.com/dashboard/project/vezhctwzmxuhntqlxbqs/auth/providers',
                };
              }
            }
          } catch (preflightErr) {
            console.warn('[AuthStore] OAuth preflight check warning:', preflightErr);
          }

          // Provider is valid: navigate to OAuth provider login
          if (typeof window !== 'undefined') {
            window.location.href = data.url;
          }
          return {};
        } catch (err: any) {
          return { error: err.message || `${provider} sign-in failed.` };
        }
      },

      sendPasswordReset: async (email) => {
        const cleanEmail = email.trim().toLowerCase();

        // 1. Try cloud reset if active
        if (supabase && !isOfflineMode()) {
          try {
            const isReachable = await pingActiveSupabase();
            if (isReachable) {
              const { error } = await withTimeout(
                supabase.auth.resetPasswordForEmail(cleanEmail, {
                  redirectTo: typeof window !== 'undefined' ? `${window.location.origin}` : undefined,
                }),
                3000
              );
              if (!error) return {};
            }
          } catch {}
        }

        // 2. Check local accounts
        const { accounts } = get();
        const local = accounts.find((a) => a.account.email?.toLowerCase() === cleanEmail);
        if (local) {
          // Reset local password to a default temporary pass 'tenpo123'
          const updated = accounts.map((a) =>
            a.account.id === local.account.id
              ? { ...a, passwordHash: simpleHash('tenpo123') }
              : a
          );
          set({ accounts: updated });
          return { error: 'Local account password reset to "tenpo123". Please log in with this password and update it.' };
        }

        return { error: 'No account found with this email address.' };
      },

      switchAccount: async (targetUserId) => {
        const { user, accounts } = get();
        const target = accounts.find((a) => a.account.id === targetUserId);
        if (!target) return;

        // 1. Save current account's snapshot before switching
        if (user) {
          const currentSnapshot = captureCurrentSnapshot();
          const updated = accounts.map((rec) =>
            rec.account.id === user.id ? { ...rec, snapshot: currentSnapshot } : rec
          );
          set({ accounts: updated });
        }

        // 2. Restore target account's snapshot
        restoreSnapshot(target.snapshot);

        // 3. Set active user
        const updatedUser: UserAccount = {
          ...target.account,
          lastLoginAt: new Date().toISOString(),
        };

        set({
          user: updatedUser,
          authModalOpen: false,
          lastSyncedAt: null,
          syncError: null,
        });

        // 4. If target has cloud sync, trigger background pull
        if (updatedUser.isCloudSynced && supabase && !isOfflineMode()) {
          get().syncNow();
        }
      },

      updateProfile: async (updates) => {
        const { user, accounts } = get();
        if (!user) return;

        const updatedUser: UserAccount = {
          ...user,
          displayName: updates.displayName !== undefined ? updates.displayName.trim() : user.displayName,
          avatar: updates.avatar !== undefined ? updates.avatar : user.avatar,
        };

        const updatedAccounts = accounts.map((rec) =>
          rec.account.id === user.id ? { ...rec, account: updatedUser } : rec
        );

        set({ user: updatedUser, accounts: updatedAccounts });

        // Update cloud profile if connected
        if (supabase && user.isCloudSynced && !isOfflineMode()) {
          try {
            await supabase.from('profiles').upsert(
              {
                id: user.id,
                display_name: updatedUser.displayName,
                avatar_url: updatedUser.avatar,
                updated_at: new Date().toISOString(),
              },
              { onConflict: 'id' }
            );
          } catch (err) {
            console.warn('[AuthStore] Remote profile update failed:', err);
          }
        }
      },

      deleteAccount: async (userId) => {
        const { user, accounts } = get();
        const filtered = accounts.filter((a) => a.account.id !== userId);

        if (user && user.id === userId) {
          if (supabase && user.isCloudSynced && !isOfflineMode()) {
            try {
              await supabase.auth.signOut();
            } catch {}
          }
          set({ user: null, accounts: filtered, lastSyncedAt: null });
        } else {
          set({ accounts: filtered });
        }
      },

      signOut: async () => {
        const { user, accounts } = get();
        if (user) {
          const currentSnapshot = captureCurrentSnapshot();
          const updatedAccounts = accounts.map((rec) =>
            rec.account.id === user.id ? { ...rec, snapshot: currentSnapshot } : rec
          );
          set({ accounts: updatedAccounts });

          if (supabase && user.isCloudSynced && !isOfflineMode()) {
            try {
              await supabase.auth.signOut();
            } catch {}
          }
        }

        set({ user: null, lastSyncedAt: null, syncError: null });
      },

      syncNow: async () => {
        const { user } = get();
        if (!user) return;

        set({ isSyncing: true, syncError: null });

        try {
          // 1. Pull remote data if cloud connected and active
          if (supabase && user.isCloudSynced && !isOfflineMode()) {
            const isReachable = await pingActiveSupabase();
            if (isReachable) {
              const remote = await pullRemoteData(user.id);
              if (remote) {
                if (remote.profile && remote.profile.displayName) {
                  set((state) => ({
                    user: state.user
                      ? {
                          ...state.user,
                          displayName: remote.profile!.displayName,
                          avatar: remote.profile!.avatarUrl || state.user.avatar,
                        }
                      : null,
                  }));
                }
                if (remote.subjects && remote.subjects.length > 0) {
                  useSubjectStore.getState().setSubjects(remote.subjects);
                }
                if (remote.topics && remote.topics.length > 0) {
                  useSubjectStore.getState().setTopics(remote.topics);
                }
                if (remote.tasks && remote.tasks.length > 0) {
                  useTaskStore.getState().setTasks(remote.tasks);
                }
                if (remote.sessions && remote.sessions.length > 0) {
                  useTimerStore.getState().setSessions(remote.sessions);
                }
                if (remote.rankState) {
                  useRankStore.getState().setRankState(remote.rankState);
                }
                if (remote.settings) {
                  useSettingsStore.getState().setSelectedPresetId(remote.settings.themePresetId);
                  useSettingsStore.getState().setOverlayOpacity(remote.settings.overlayOpacity);
                }
              }
            }
          }

          // 2. Gather current state for cloud push
          const subjectState = useSubjectStore.getState();
          const taskState = useTaskStore.getState();
          const timerState = useTimerStore.getState();
          const rankState = useRankStore.getState();
          const settingsState = useSettingsStore.getState();

          const payload: RemoteSyncPayload = {
            userId: user.id,
            profile: {
              displayName: user.displayName,
              avatarUrl: user.avatar,
              dailyGoalMinutes: rankState.dailyGoalMinutes,
            },
            subjects: subjectState.subjects,
            topics: subjectState.topics,
            tasks: taskState.tasks,
            sessions: timerState.sessions,
            rankState: {
              totalRp: rankState.totalRp,
              currentStreak: rankState.currentStreak,
              longestStreak: rankState.longestStreak,
              lastActiveDate: rankState.lastActiveDate,
              history: rankState.history,
              logs: rankState.logs,
            },
            settings: {
              themePresetId: settingsState.selectedPresetId,
              overlayOpacity: settingsState.overlayOpacity,
              font: settingsState.font,
              chimeSound: settingsState.chimeSound,
              zenMode: settingsState.zenModeEnabled,
              autoStartBreaks: settingsState.autoStartBreaks,
              autoStartPomodoros: settingsState.autoStartPomodoros,
              masterVolume: 0.7,
            },
          };

          // Push to Supabase if connected
          if (supabase && user.isCloudSynced && !isOfflineMode()) {
            await pushToRemote(payload);
          }

          // Also update local snapshot in directory
          const { accounts } = get();
          const snapshot = captureCurrentSnapshot();
          const updated = accounts.map((rec) =>
            rec.account.id === user.id ? { ...rec, snapshot } : rec
          );

          set({
            isSyncing: false,
            accounts: updated,
            lastSyncedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            syncError: null,
          });
        } catch (err: any) {
          console.warn('[AuthStore] Sync error:', err);
          set({
            isSyncing: false,
            syncError: err?.message || 'Sync failed. Will retry automatically.',
          });
        }
      },

      exportAccountData: () => {
        const snapshot = captureCurrentSnapshot();
        const { user } = get();
        const exportObj = {
          version: '1.0',
          exportedAt: new Date().toISOString(),
          account: user,
          data: snapshot,
        };
        return JSON.stringify(exportObj, null, 2);
      },

      importAccountData: async (jsonStr: string) => {
        try {
          const parsed = JSON.parse(jsonStr);
          if (!parsed.data) {
            return { error: 'Invalid backup file format: missing data payload.' };
          }

          restoreSnapshot(parsed.data);

          if (parsed.account) {
            const { accounts } = get();
            const now = new Date().toISOString();
            const importedUser: UserAccount = {
              ...parsed.account,
              lastLoginAt: now,
            };

            const filtered = accounts.filter((a) => a.account.id !== importedUser.id);
            filtered.push({
              account: importedUser,
              snapshot: parsed.data,
            });

            set({
              user: importedUser,
              accounts: filtered,
              lastSyncedAt: null,
              syncError: null,
            });
          }

          return {};
        } catch (err: any) {
          return { error: `Import failed: ${err.message || 'Corrupted JSON file'}` };
        }
      },

      getAccountSummary: () => {
        const taskState = useTaskStore.getState();
        const subjectState = useSubjectStore.getState();
        const timerState = useTimerStore.getState();
        const rankState = useRankStore.getState();
        const rankInfo = rankState.getRankInfo();

        return {
          taskCount: taskState.tasks.length,
          subjectCount: subjectState.subjects.length,
          sessionCount: timerState.sessions.length,
          streak: rankState.currentStreak,
          rankTier: `${rankInfo.tier} ${rankInfo.divisionRoman}`,
        };
      },
    }),
    {
      name: 'tenpo_auth_store_v2',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        user: state.user,
        accounts: state.accounts,
        lastSyncedAt: state.lastSyncedAt,
      }),
    }
  )
);
