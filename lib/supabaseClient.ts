// ==============================================================================
// TENPO SUPABASE CLIENT-SIDE INSTANCE
// Safe for browser bundle: uses public anon key and respects RLS policies.
// Supports dynamic project configuration, offline mode, and timeout safety.
// ==============================================================================

import { createClient, SupabaseClient } from '@supabase/supabase-js';

const ENV_SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const ENV_SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export function isOfflineMode(): boolean {
  if (typeof window === 'undefined') return false;
  return localStorage.getItem('tenpo_offline_mode') === 'true';
}

export function setOfflineMode(enabled: boolean): void {
  if (typeof window !== 'undefined') {
    if (enabled) {
      localStorage.setItem('tenpo_offline_mode', 'true');
    } else {
      localStorage.removeItem('tenpo_offline_mode');
    }
    supabase = initSupabaseClient();
  }
}

export function getActiveSupabaseConfig(): { url: string; anonKey: string; isCustom: boolean; isOffline: boolean } {
  const offline = isOfflineMode();
  if (typeof window !== 'undefined') {
    const customUrl = localStorage.getItem('tenpo_custom_supabase_url');
    const customKey = localStorage.getItem('tenpo_custom_supabase_anon_key');
    if (customUrl && customKey) {
      return { url: customUrl.trim(), anonKey: customKey.trim(), isCustom: true, isOffline: offline };
    }
  }
  return { url: ENV_SUPABASE_URL.trim(), anonKey: ENV_SUPABASE_ANON_KEY.trim(), isCustom: false, isOffline: offline };
}

export function initSupabaseClient(): SupabaseClient | null {
  if (isOfflineMode()) {
    return null;
  }

  const { url, anonKey } = getActiveSupabaseConfig();

  if (!url || !anonKey || url.includes('your-project-id')) {
    return null;
  }

  try {
    return createClient(url, anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  } catch (err) {
    console.warn('[SupabaseClient] Initialization error:', err);
    return null;
  }
}

// Global active client reference
export let supabase: SupabaseClient | null = initSupabaseClient();

export const isSupabaseConfigured = Boolean(
  !isOfflineMode() &&
  getActiveSupabaseConfig().url &&
  getActiveSupabaseConfig().anonKey &&
  !getActiveSupabaseConfig().url.includes('your-project-id')
);

/**
 * Run any async operation with a strict timeout so UI never hangs
 */
export async function withTimeout<T>(promise: Promise<T>, ms: number = 3000, fallbackMsg = 'Request timed out'): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error(fallbackMsg)), ms)),
  ]);
}

/**
 * Test connectivity to a Supabase project URL and anon key with a fast timeout.
 */
export async function testSupabaseConnection(url: string, anonKey: string): Promise<{ success: boolean; error?: string }> {
  if (!url || !anonKey) {
    return { success: false, error: 'URL and Anon Key cannot be empty.' };
  }

  try {
    const testClient = createClient(url, anonKey);
    // Lightweight auth check with 3-second timeout
    const testPromise = testClient.auth.getSession();
    const { error } = await withTimeout(testPromise, 3500, 'Connection timed out. Verify your project URL.');
    if (error && (error.message.includes('fetch failed') || error.message.includes('Failed to fetch'))) {
      return { success: false, error: 'Could not connect to project. Verify the URL is correct and online.' };
    }
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || 'Connection failed' };
  }
}

/**
 * Quick check if the current active Supabase client is reachable
 */
export async function pingActiveSupabase(): Promise<boolean> {
  if (!supabase || isOfflineMode()) return false;
  try {
    const res = await withTimeout(supabase.auth.getSession(), 2500);
    return !res.error;
  } catch {
    return false;
  }
}

/**
 * Save custom Supabase credentials from UI and reinitialize client.
 */
export function saveCustomSupabaseConfig(url: string, anonKey: string): void {
  if (typeof window !== 'undefined') {
    localStorage.setItem('tenpo_custom_supabase_url', url.trim());
    localStorage.setItem('tenpo_custom_supabase_anon_key', anonKey.trim());
    localStorage.removeItem('tenpo_offline_mode'); // remove offline flag when connecting
    supabase = initSupabaseClient();
  }
}

/**
 * Clear custom Supabase credentials and revert to environment defaults.
 */
export function clearCustomSupabaseConfig(): void {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('tenpo_custom_supabase_url');
    localStorage.removeItem('tenpo_custom_supabase_anon_key');
    supabase = initSupabaseClient();
  }
}

