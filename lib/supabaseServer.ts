// ==============================================================================
// TENPO SUPABASE SERVER-SIDE CLIENT (SERVICE ROLE ONLY)
// CRITICAL SECURITY WARNING: NEVER IMPORT OR BUNDLE THIS FILE ON THE CLIENT.
// Bypasses Row Level Security (RLS) for server tasks: AI rate-limit enforcement.
// ==============================================================================

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

export const isServerSupabaseConfigured = Boolean(
  supabaseUrl && serviceRoleKey && !supabaseUrl.includes('your-project-id')
);

export const supabaseServer = isServerSupabaseConfigured
  ? createClient(supabaseUrl, serviceRoleKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    })
  : null;
