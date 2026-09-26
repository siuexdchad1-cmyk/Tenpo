'use client';

import React, { useState } from 'react';
import { Modal } from '../ui/Modal';
import { useAuthStore } from '../../store/authStore';
import { isSupabaseConfigured } from '../../lib/supabaseClient';
import { User, LogIn, LogOut, RefreshCw, AlertCircle } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const {
    user,
    signInWithEmail,
    signUpWithEmail,
    signInWithGoogle,
    signOut,
    syncNow,
    isSyncing,
    lastSyncedAt,
  } = useAuthStore();

  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setIsSubmitting(true);

    const action = isSignUp ? signUpWithEmail : signInWithEmail;
    const result = await action(email, password);

    setIsSubmitting(false);
    if (result.error) {
      setErrorMessage(result.error);
    } else {
      onClose();
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Cloud Sync & Account" maxWidth="max-w-md">
      <div className="flex flex-col gap-5 text-foreground">
        {!isSupabaseConfigured && (
          <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-2.5 text-xs text-amber-200">
            <AlertCircle size={16} className="shrink-0 text-amber-400 mt-0.5" />
            <span>
              Supabase environment variables (NEXT_PUBLIC_SUPABASE_URL) are not set. The app is
              currently running in 100% offline local-first mode!
            </span>
          </div>
        )}

        {/* --- SIGNED IN STATE --- */}
        {user ? (
          <div className="flex flex-col gap-4">
            <div className="p-4 rounded-2xl bg-card/60 border border-border flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-300">
                  <User size={18} />
                </div>
                <div className="flex flex-col">
                  <span className="text-xs text-foreground/50">Signed in as</span>
                  <span className="text-sm font-semibold text-foreground">{user.email}</span>
                </div>
              </div>

              <button
                onClick={() => signOut()}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-card/60 hover:bg-destructive/20 hover:text-destructive text-foreground/70 text-xs active:scale-[0.96] transition-[transform,background-color,color] duration-150 ease-spring min-h-[32px]"
              >
                <LogOut size={13} />
                <span>Sign Out</span>
              </button>
            </div>

            {/* Cloud Sync Status */}
            <div className="p-4 rounded-2xl bg-card/40 border border-border flex items-center justify-between">
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-foreground">Background Cloud Sync</span>
                <span className="text-[11px] text-foreground/40 font-mono tabular-nums">
                  {lastSyncedAt ? `Last synced at ${lastSyncedAt}` : 'Real-time sync active'}
                </span>
              </div>

              <button
                onClick={() => syncNow()}
                disabled={isSyncing}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary hover:bg-primary/90 disabled:opacity-50 text-primary-foreground text-xs font-semibold shadow-md shadow-primary/20 active:scale-[0.96] transition-[transform,background-color] duration-150 ease-spring min-h-[36px]"
              >
                <RefreshCw size={13} className={isSyncing ? 'animate-spin' : ''} />
                <span>{isSyncing ? 'Syncing...' : 'Sync Now'}</span>
              </button>
            </div>
          </div>
        ) : (
          /* --- SIGN IN / SIGN UP FORM --- */
          <div className="flex flex-col gap-4">
            <p className="text-xs text-foreground/60 leading-relaxed">
              Tenpo is local-first: your study timer, subjects, sounds, and rank are saved locally.
              Signing in additionally backs up your data to the cloud so you can study seamlessly
              across all your devices.
            </p>

            {/* Tab switch */}
            <div className="flex items-center p-1 rounded-xl bg-card/60 border border-border">
              <button
                onClick={() => {
                  setIsSignUp(false);
                  setErrorMessage('');
                }}
                className={`flex-1 py-1.5 text-xs font-medium rounded-lg active:scale-[0.96] transition-[transform,background-color,color] duration-150 ease-spring ${
                  !isSignUp ? 'bg-primary text-primary-foreground shadow-md font-medium' : 'text-foreground/50 hover:text-foreground'
                }`}
              >
                Sign In
              </button>
              <button
                onClick={() => {
                  setIsSignUp(true);
                  setErrorMessage('');
                }}
                className={`flex-1 py-1.5 text-xs font-medium rounded-lg active:scale-[0.96] transition-[transform,background-color,color] duration-150 ease-spring ${
                  isSignUp ? 'bg-primary text-primary-foreground shadow-md font-medium' : 'text-foreground/50 hover:text-foreground'
                }`}
              >
                Create Account
              </button>
            </div>

            {errorMessage && (
              <div className="p-3 rounded-xl bg-destructive/20 border border-destructive/30 text-destructive text-xs">
                {errorMessage}
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-medium text-foreground/60">Email</label>
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-card/40 border border-border rounded-xl px-3 py-2 text-sm text-foreground placeholder-foreground/30 outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/20 transition-[border-color,box-shadow] duration-150"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-medium text-foreground/60">Password</label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-card/40 border border-border rounded-xl px-3 py-2 text-sm text-foreground placeholder-foreground/30 outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/20 transition-[border-color,box-shadow] duration-150"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full mt-2 py-2.5 rounded-xl bg-primary hover:bg-primary/90 disabled:opacity-50 text-primary-foreground text-xs font-medium shadow-lg shadow-primary/20 active:scale-[0.96] transition-[transform,background-color,box-shadow] duration-150 ease-spring min-h-[40px] cursor-pointer"
              >
                {isSubmitting
                  ? 'Connecting...'
                  : isSignUp
                  ? 'Sign Up & Sync'
                  : 'Sign In to Tenpo'}
              </button>
            </form>

            <div className="relative flex items-center justify-center my-1">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border" />
              </div>
              <span className="relative px-3 bg-card text-[10px] text-foreground/40 uppercase">
                Or
              </span>
            </div>

            <button
              onClick={() => signInWithGoogle()}
              className="w-full py-2.5 rounded-xl bg-card/60 hover:bg-card text-foreground text-xs font-semibold border border-border active:scale-[0.96] transition-[transform,background-color,border-color] duration-150 ease-spring flex items-center justify-center gap-2 min-h-[40px]"
            >
              <span>Continue with Google</span>
            </button>
          </div>
        )}
      </div>
    </Modal>
  );
};
