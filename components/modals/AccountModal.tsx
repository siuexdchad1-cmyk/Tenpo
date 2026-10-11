'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Modal } from '../ui/Modal';
import { useAuthStore, StudyPersonaId } from '../../store/authStore';
import {
  getActiveSupabaseConfig,
  saveCustomSupabaseConfig,
  clearCustomSupabaseConfig,
  testSupabaseConnection,
  pingActiveSupabase,
  isOfflineMode,
  setOfflineMode,
} from '../../lib/supabaseClient';
import {
  User,
  LogIn,
  LogOut,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Database,
  Shield,
  Clock,
  Layers,
  CheckSquare,
  Flame,
  Edit2,
  Trash2,
  GraduationCap,
  Sparkles,
  Mountain,
  Compass,
  Feather,
  Sun,
  Moon,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowLeft,
  UserPlus,
  ChevronRight,
  KeyRound,
  Download,
  Upload,
  Wifi,
  WifiOff,
  Zap,
  Check,
  Smartphone,
  Copy,
  ExternalLink,
} from 'lucide-react';

interface AccountModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const AVATAR_OPTIONS = [
  { id: 'scholar',  label: 'Scholar',  icon: GraduationCap, color: '#DFB6B2' },
  { id: 'zen',      label: 'Zenith',   icon: Sparkles,      color: '#FBE4D8' },
  { id: 'mountain', label: 'Summit',   icon: Mountain,      color: '#854F6C' },
  { id: 'compass',  label: 'Explorer', icon: Compass,       color: '#6ee7b7' },
  { id: 'feather',  label: 'Poet',     icon: Feather,       color: '#fbcfe8' },
  { id: 'sun',      label: 'Sol',      icon: Sun,           color: '#fde047' },
  { id: 'moon',     label: 'Luna',     icon: Moon,          color: '#93c5fd' },
  { id: 'shield',   label: 'Guardian', icon: Shield,        color: '#c084fc' },
];

// Brand SVG Icons
const GoogleIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
  </svg>
);

const GitHubIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/>
  </svg>
);

const AppleIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.37c.62-.75 1.04-1.8 0.93-2.87-.9.04-1.99.6-2.63 1.35-.56.64-1.05 1.71-.92 2.74 1.01.08 2.01-.48 2.62-1.22z"/>
  </svg>
);

const DiscordIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
    <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.929 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.893.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/>
  </svg>
);

type ActiveAuthTab = 'email' | 'pin' | 'personas' | 'social';

export const AccountModal: React.FC<AccountModalProps> = ({ isOpen, onClose }) => {
  const {
    user,
    accounts,
    signInWithEmail,
    signUpWithEmail,
    signInWithPin,
    setAccountPin,
    removeAccountPin,
    startWithPersona,
    continueAsGuest,
    continueWithSocialLocal,
    signInWithGoogle,
    signInWithGitHub,
    sendPasswordReset,
    switchAccount,
    updateProfile,
    deleteAccount,
    signOut,
    syncNow,
    isSyncing,
    lastSyncedAt,
    syncError,
    getAccountSummary,
    exportAccountData,
    importAccountData,
  } = useAuthStore();

  // Navigation state
  const [authTab, setAuthTab] = useState<ActiveAuthTab>('email');
  const [isSignUp, setIsSignUp] = useState(false);
  const [showForgot, setShowForgot] = useState(false);

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState('scholar');
  const [pinInput, setPinInput] = useState('');

  // Status & loading
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [oauthLoading, setOauthLoading] = useState<string | null>(null);

  // Dashboard settings & PIN edit
  const [isEditingName, setIsEditingName] = useState(false);
  const [editedName, setEditedName] = useState('');
  const [newPinCode, setNewPinCode] = useState('');
  const [showPinModal, setShowPinModal] = useState(false);

  // Cloud Config state
  const [cloudUrl, setCloudUrl] = useState('');
  const [cloudKey, setCloudKey] = useState('');
  const [cloudTesting, setCloudTesting] = useState(false);
  const [cloudStatus, setCloudStatus] = useState<{ success?: boolean; message?: string } | null>(null);
  const [offlineToggled, setOfflineToggled] = useState(false);
  const [isCloudOnline, setIsCloudOnline] = useState(false);

  // Google specific state & instant profile prompt
  const [googleNotice, setGoogleNotice] = useState<{
    show: boolean;
    error: string;
    setupUrl?: string;
  } | null>(null);
  const [googleNameInput, setGoogleNameInput] = useState('');
  const [googleEmailInput, setGoogleEmailInput] = useState('');
  const [copiedCallback, setCopiedCallback] = useState(false);
  const [showGooglePrompt, setShowGooglePrompt] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      const config = getActiveSupabaseConfig();
      setCloudUrl(config.url);
      setCloudKey(config.anonKey);
      setOfflineToggled(isOfflineMode());
      setErrorMessage('');
      setSuccessMessage('');
      setCloudStatus(null);
      setPinInput('');

      // Test cloud reachability in background without blocking
      pingActiveSupabase().then((online) => setIsCloudOnline(online));
    }
  }, [isOpen]);

  useEffect(() => {
    if (user) {
      setEditedName(user.displayName);
      setSelectedAvatar(user.avatar || 'scholar');
    }
  }, [user]);

  const stats = getAccountSummary();

  const clearMessages = () => {
    setErrorMessage('');
    setSuccessMessage('');
  };

  // ── Handlers ──────────────────────────────────────────────────────────────

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    clearMessages();
    setIsSubmitting(true);

    if (isSignUp) {
      if (password.length < 6) {
        setIsSubmitting(false);
        setErrorMessage('Password must be at least 6 characters.');
        return;
      }
      const res = await signUpWithEmail(email, password, displayName, selectedAvatar);
      setIsSubmitting(false);
      if (res.error) {
        setErrorMessage(res.error);
      } else {
        if (res.requiresEmailConfirmation) {
          setSuccessMessage('Account created! Please check your email to verify cloud backup.');
        } else {
          onClose();
        }
      }
    } else {
      const res = await signInWithEmail(email, password);
      setIsSubmitting(false);
      if (res.error) {
        setErrorMessage(res.error);
      } else {
        onClose();
      }
    }
  };

  const handlePinLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    clearMessages();
    if (pinInput.length < 4) {
      setErrorMessage('Please enter a 4-digit PIN.');
      return;
    }
    setIsSubmitting(true);
    const res = await signInWithPin(pinInput);
    setIsSubmitting(false);
    if (res.error) {
      setErrorMessage(res.error);
    } else {
      onClose();
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    clearMessages();
    if (!email.trim()) {
      setErrorMessage('Please enter your email address.');
      return;
    }
    setIsSubmitting(true);
    const res = await sendPasswordReset(email);
    setIsSubmitting(false);
    if (res.error) {
      setErrorMessage(res.error);
    } else {
      setSuccessMessage('Password reset link sent! Check your inbox.');
    }
  };

  const handleOAuth = async (provider: 'google' | 'github') => {
    clearMessages();
    setGoogleNotice(null);
    setOauthLoading(provider);

    const result = provider === 'google' ? await signInWithGoogle() : await signInWithGitHub();
    setOauthLoading(null);

    if (result.error) {
      if (result.isProviderDisabled) {
        setGoogleNotice({
          show: true,
          error: result.error,
          setupUrl: result.setupUrl,
        });
      } else {
        setErrorMessage(result.error);
      }
    }
  };

  const handleGoogleInstantLogin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    clearMessages();
    const name = googleNameInput.trim() || 'Google Scholar';
    const email = googleEmailInput.trim() || `${name.toLowerCase().replace(/[^a-z0-9]/g, '')}@gmail.com`;
    await continueWithSocialLocal('google', name, email);
    setGoogleNotice(null);
    setShowGooglePrompt(false);
    onClose();
  };

  const callbackUrl = `${(cloudUrl || 'https://vezhctwzmxuhntqlxbqs.supabase.co').replace(/\/$/, '')}/auth/v1/callback`;
  const handleCopyCallback = () => {
    if (typeof navigator !== 'undefined') {
      navigator.clipboard.writeText(callbackUrl);
      setCopiedCallback(true);
      setTimeout(() => setCopiedCallback(false), 2000);
    }
  };

  const handleSocialLocalFallback = async (provider: 'google' | 'github' | 'apple' | 'discord') => {
    clearMessages();
    if (provider === 'google') {
      setShowGooglePrompt(true);
      return;
    }
    await continueWithSocialLocal(provider);
    onClose();
  };

  const handleSelectPersona = async (personaId: StudyPersonaId) => {
    clearMessages();
    setIsSubmitting(true);
    await startWithPersona(personaId);
    setIsSubmitting(false);
    onClose();
  };

  const handleGuestLogin = async () => {
    clearMessages();
    setIsSubmitting(true);
    await continueAsGuest();
    setIsSubmitting(false);
    onClose();
  };

  const handleSaveProfileName = async () => {
    if (editedName.trim()) {
      await updateProfile({ displayName: editedName.trim() });
    }
    setIsEditingName(false);
  };

  const handleSetPin = async () => {
    if (newPinCode.length >= 4) {
      await setAccountPin(newPinCode);
      setNewPinCode('');
      setShowPinModal(false);
      setSuccessMessage('4-digit PIN security enabled!');
    }
  };

  const handleToggleOffline = (checked: boolean) => {
    setOfflineMode(checked);
    setOfflineToggled(checked);
    setIsCloudOnline(!checked);
  };

  const handleTestAndSaveCloud = async () => {
    setCloudTesting(true);
    setCloudStatus(null);
    const result = await testSupabaseConnection(cloudUrl, cloudKey);
    setCloudTesting(false);
    if (result.success) {
      saveCustomSupabaseConfig(cloudUrl, cloudKey);
      setIsCloudOnline(true);
      setOfflineToggled(false);
      setCloudStatus({ success: true, message: 'Supabase connected successfully! Cloud sync active.' });
      if (user) syncNow();
    } else {
      setCloudStatus({ success: false, message: result.error || 'Connection failed' });
    }
  };

  const handleResetCloud = () => {
    clearCustomSupabaseConfig();
    const config = getActiveSupabaseConfig();
    setCloudUrl(config.url);
    setCloudKey(config.anonKey);
    setCloudStatus({ success: true, message: 'Reset to default credentials.' });
  };

  const handleExportData = () => {
    const dataStr = exportAccountData();
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tenpo_backup_${user?.displayName || 'scholar'}_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (evt) => {
      const content = evt.target?.result as string;
      if (content) {
        const res = await importAccountData(content);
        if (res.error) {
          setErrorMessage(res.error);
        } else {
          setSuccessMessage('Backup restored successfully!');
        }
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // ── Password strength helper ──────────────────────────────────────────────
  const getPasswordStrength = (pass: string) => {
    if (!pass) return { score: 0, label: '', color: 'bg-transparent' };
    if (pass.length < 6) return { score: 1, label: 'Too short (min 6)', color: 'bg-rose-500' };
    if (pass.length < 8 || !/\d/.test(pass)) return { score: 2, label: 'Fair', color: 'bg-amber-400' };
    if (/[A-Z]/.test(pass) && /[0-9]/.test(pass)) return { score: 3, label: 'Strong', color: 'bg-emerald-400' };
    return { score: 2, label: 'Good', color: 'bg-blue-400' };
  };

  const strength = getPasswordStrength(password);
  const currentAvatarConfig =
    AVATAR_OPTIONS.find((a) => a.id === (user?.avatar || selectedAvatar)) || AVATAR_OPTIONS[0];
  const AvatarIcon = currentAvatarConfig.icon;

  // ── UI Components ─────────────────────────────────────────────────────────

  const StatusAlert = () => (
    <>
      {errorMessage && (
        <div className="flex items-start gap-2 p-3 rounded-xl bg-destructive/15 border border-destructive/30 text-destructive text-xs leading-relaxed animate-in fade-in duration-200">
          <AlertCircle size={14} className="mt-0.5 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}
      {successMessage && (
        <div className="flex items-start gap-2 p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs leading-relaxed animate-in fade-in duration-200">
          <CheckCircle2 size={14} className="mt-0.5 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Google OAuth Configuration Guidance & Instant Fallback */}
      {googleNotice?.show && (
        <div className="flex flex-col gap-2.5 p-3.5 rounded-2xl bg-amber-500/[0.08] border border-amber-500/30 text-xs animate-in fade-in duration-200">
          <div className="flex items-start gap-2">
            <AlertCircle size={15} className="text-amber-400 mt-0.5 shrink-0" />
            <div className="flex flex-col gap-0.5">
              <span className="font-semibold text-foreground">
                Google Cloud Sign In Needs Setup
              </span>
              <span className="text-[11px] text-foreground/70">
                Google OAuth is not enabled in your Supabase project dashboard yet. You can sign in immediately with a Google Scholar profile below, or view the 2-minute setup guide.
              </span>
            </div>
          </div>

          <form onSubmit={handleGoogleInstantLogin} className="flex flex-col gap-2 p-2.5 rounded-xl bg-black/40 border border-white/10 mt-1">
            <span className="text-[11px] font-semibold text-foreground/90 flex items-center gap-1.5">
              <GoogleIcon /> Instant Google Profile
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                value={googleNameInput}
                onChange={(e) => setGoogleNameInput(e.target.value)}
                placeholder="Name (e.g. Arya Tare)"
                className="bg-card/60 border border-border rounded-lg px-2.5 py-1.5 text-xs text-foreground placeholder-foreground/30 outline-none focus:border-primary/50"
              />
              <input
                type="email"
                value={googleEmailInput}
                onChange={(e) => setGoogleEmailInput(e.target.value)}
                placeholder="Gmail (e.g. arya@gmail.com)"
                className="bg-card/60 border border-border rounded-lg px-2.5 py-1.5 text-xs text-foreground placeholder-foreground/30 outline-none focus:border-primary/50"
              />
            </div>
            <div className="flex items-center gap-2 mt-0.5">
              <button
                type="submit"
                className="flex-1 py-1.5 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold active:scale-95 transition-all shadow-sm"
              >
                Sign In with Google Identity
              </button>
              <button
                type="button"
                onClick={() => setGoogleNotice(null)}
                className="px-2.5 py-1.5 rounded-lg border border-white/10 text-foreground/50 hover:text-foreground text-xs"
              >
                Dismiss
              </button>
            </div>
          </form>

          <details className="text-[11px] text-foreground/70">
            <summary className="cursor-pointer font-semibold hover:text-foreground text-primary/90 flex items-center gap-1 select-none">
              <span>How to enable Google in Supabase (2 mins)</span>
            </summary>
            <div className="mt-2 p-2.5 rounded-xl bg-black/30 border border-white/5 flex flex-col gap-2 text-[11px]">
              <ol className="list-decimal pl-4 space-y-1 text-foreground/75">
                <li>Create an OAuth 2.0 Web Client ID in the <a href="https://console.cloud.google.com/apis/credentials" target="_blank" rel="noreferrer" className="text-primary underline">Google Cloud Console</a>.</li>
                <li>Add Authorized Redirect URI:</li>
              </ol>
              <div className="flex items-center gap-1.5 p-1.5 rounded-lg bg-white/[0.04] border border-white/10 font-mono text-[10px]">
                <span className="flex-1 truncate select-all">{callbackUrl}</span>
                <button
                  type="button"
                  onClick={handleCopyCallback}
                  className="px-2 py-0.5 rounded bg-primary text-primary-foreground font-sans text-[10px] font-semibold active:scale-95 transition-all shrink-0 flex items-center gap-1"
                >
                  <Copy size={10} />
                  <span>{copiedCallback ? 'Copied' : 'Copy URI'}</span>
                </button>
              </div>
              <p className="text-[10px] text-foreground/60">
                3. Go to <a href="https://supabase.com/dashboard/project/vezhctwzmxuhntqlxbqs/auth/providers" target="_blank" rel="noreferrer" className="text-primary underline">Supabase Dashboard &gt; Auth &gt; Providers &gt; Google</a>, paste your Client ID &amp; Secret, and toggle Enable to ON.
              </p>
            </div>
          </details>
        </div>
      )}
    </>
  );

  // ── Tab 1: Email Form ─────────────────────────────────────────────────────

  const EmailAuthTab = () => (
    <div className="flex flex-col gap-3">
      {/* Quick Google Sign In */}
      {!showForgot && (
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={() => handleOAuth('google')}
            disabled={!!oauthLoading || isSubmitting}
            className="w-full flex items-center justify-center gap-2.5 py-2.5 rounded-xl border border-border bg-white/[0.04] hover:bg-white/[0.08] text-foreground text-xs font-semibold active:scale-95 transition-all shadow-sm"
          >
            {oauthLoading === 'google' ? <RefreshCw size={13} className="animate-spin text-primary" /> : <GoogleIcon />}
            <span>Continue with Google</span>
          </button>

          <div className="relative flex items-center justify-center my-0.5">
            <div className="w-full border-t border-border/50" />
            <span className="absolute bg-[#0b0f19] px-2 text-[10px] text-foreground/40 font-mono">or email</span>
          </div>
        </div>
      )}

      {/* Switch between Sign In / Sign Up */}
      <div className="flex items-center p-1 rounded-xl bg-card/60 border border-border">
        <button
          type="button"
          onClick={() => {
            setIsSignUp(false);
            setShowForgot(false);
            clearMessages();
          }}
          className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${
            !isSignUp && !showForgot
              ? 'bg-primary text-primary-foreground shadow-sm'
              : 'text-foreground/50 hover:text-foreground'
          }`}
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => {
            setIsSignUp(true);
            setShowForgot(false);
            clearMessages();
          }}
          className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${
            isSignUp && !showForgot
              ? 'bg-primary text-primary-foreground shadow-sm'
              : 'text-foreground/50 hover:text-foreground'
          }`}
        >
          Create Account
        </button>
      </div>

      {showForgot ? (
        /* Forgot Password View */
        <form onSubmit={handleForgotPassword} className="flex flex-col gap-3 pt-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-foreground">Password Recovery</span>
            <button
              type="button"
              onClick={() => setShowForgot(false)}
              className="text-[11px] text-foreground/50 hover:text-foreground flex items-center gap-1"
            >
              <ArrowLeft size={11} /> Back to Sign In
            </button>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[11px] text-foreground/60 font-medium">Account Email</label>
            <div className="relative flex items-center">
              <Mail size={13} className="absolute left-3 text-foreground/30 pointer-events-none" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="scholar@example.com"
                className="w-full bg-card/50 border border-border rounded-xl pl-8 pr-3 py-2 text-xs text-foreground placeholder-foreground/25 outline-none focus:border-primary/60"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-2.5 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold active:scale-95 transition-all shadow-md shadow-primary/20 flex items-center justify-center gap-1.5 min-h-[38px]"
          >
            {isSubmitting ? <RefreshCw size={13} className="animate-spin" /> : <Mail size={13} />}
            <span>Send Reset Instructions</span>
          </button>
        </form>
      ) : (
        /* Regular Sign In / Sign Up Form */
        <form onSubmit={handleEmailAuth} className="flex flex-col gap-3 pt-1">
          {isSignUp && (
            <>
              {/* Display Name */}
              <div className="flex flex-col gap-1">
                <label className="text-[11px] text-foreground/60 font-medium">Display Name</label>
                <div className="relative flex items-center">
                  <User size={13} className="absolute left-3 text-foreground/30 pointer-events-none" />
                  <input
                    type="text"
                    required
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="e.g. Elena Rostova"
                    className="w-full bg-card/50 border border-border rounded-xl pl-8 pr-3 py-2 text-xs text-foreground placeholder-foreground/25 outline-none focus:border-primary/60"
                  />
                </div>
              </div>

              {/* Persona Avatar Selector */}
              <div className="flex flex-col gap-1">
                <label className="text-[11px] text-foreground/60 font-medium">Choose Persona Avatar</label>
                <div className="grid grid-cols-4 gap-1.5">
                  {AVATAR_OPTIONS.map((av) => {
                    const Icon = av.icon;
                    const isSelected = selectedAvatar === av.id;
                    return (
                      <button
                        key={av.id}
                        type="button"
                        onClick={() => setSelectedAvatar(av.id)}
                        className={`p-2 rounded-xl border flex items-center justify-center gap-1.5 text-xs transition-all active:scale-95 ${
                          isSelected
                            ? 'bg-primary/25 border-primary text-primary font-bold shadow-sm'
                            : 'bg-white/[0.03] border-white/5 text-foreground/50 hover:text-foreground'
                        }`}
                      >
                        <Icon size={14} style={{ color: av.color }} />
                        <span className="text-[10px]">{av.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {/* Email */}
          <div className="flex flex-col gap-1">
            <label className="text-[11px] text-foreground/60 font-medium">Email Address</label>
            <div className="relative flex items-center">
              <Mail size={13} className="absolute left-3 text-foreground/30 pointer-events-none" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="scholar@example.com"
                className="w-full bg-card/50 border border-border rounded-xl pl-8 pr-3 py-2 text-xs text-foreground placeholder-foreground/25 outline-none focus:border-primary/60"
              />
            </div>
          </div>

          {/* Password */}
          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between">
              <label className="text-[11px] text-foreground/60 font-medium">Password</label>
              {!isSignUp && (
                <button
                  type="button"
                  onClick={() => setShowForgot(true)}
                  className="text-[10px] text-primary hover:underline"
                >
                  Forgot password?
                </button>
              )}
            </div>
            <div className="relative flex items-center">
              <Lock size={13} className="absolute left-3 text-foreground/30 pointer-events-none" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={isSignUp ? 'Min. 6 characters' : '••••••••'}
                className="w-full bg-card/50 border border-border rounded-xl pl-8 pr-9 py-2 text-xs text-foreground placeholder-foreground/25 outline-none focus:border-primary/60"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 text-foreground/30 hover:text-foreground/70"
              >
                {showPassword ? <EyeOff size={13} /> : <Eye size={13} />}
              </button>
            </div>
            {isSignUp && password && (
              <div className="flex items-center gap-2 mt-1">
                <div className="flex-1 h-1 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className={`h-full ${strength.color} transition-all duration-300`}
                    style={{ width: `${(strength.score / 3) * 100}%` }}
                  />
                </div>
                <span className="text-[10px] text-foreground/45 font-mono">{strength.label}</span>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full mt-1 py-2.5 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold active:scale-95 transition-all shadow-md shadow-primary/20 flex items-center justify-center gap-1.5 min-h-[38px] disabled:opacity-50"
          >
            {isSubmitting ? (
              <RefreshCw size={13} className="animate-spin" />
            ) : isSignUp ? (
              <UserPlus size={13} />
            ) : (
              <LogIn size={13} />
            )}
            <span>{isSubmitting ? 'Authenticating...' : isSignUp ? 'Create Account & Sync' : 'Sign In to Tenpo'}</span>
          </button>
        </form>
      )}
    </div>
  );

  // ── Tab 2: 4-Digit PIN Form ───────────────────────────────────────────────

  const PinAuthTab = () => (
    <form onSubmit={handlePinLogin} className="flex flex-col items-center gap-4 py-2">
      <div className="flex flex-col items-center text-center gap-1">
        <div className="w-10 h-10 rounded-2xl bg-primary/20 text-primary border border-primary/30 flex items-center justify-center mb-1">
          <KeyRound size={20} />
        </div>
        <h4 className="text-xs font-bold text-foreground">Quick 4-Digit Passcode</h4>
        <p className="text-[11px] text-foreground/50 max-w-xs">
          Instant offline unlock for devices with PIN-protected accounts.
        </p>
      </div>

      {/* 4-Digit Code Box */}
      <div className="flex items-center gap-3 my-1">
        {[0, 1, 2, 3].map((idx) => {
          const char = pinInput[idx];
          return (
            <div
              key={idx}
              className={`w-10 h-12 rounded-xl border flex items-center justify-center text-base font-mono font-bold transition-all ${
                char
                  ? 'border-primary bg-primary/20 text-primary shadow-sm shadow-primary/20 scale-105'
                  : 'border-white/10 bg-white/[0.03] text-foreground/20'
              }`}
            >
              {char ? '•' : ''}
            </div>
          );
        })}
      </div>

      <input
        type="password"
        maxLength={4}
        value={pinInput}
        onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
        placeholder="Enter 4 digits"
        autoFocus
        className="w-40 bg-card/60 border border-border rounded-xl px-3 py-1.5 text-center font-mono text-sm tracking-widest text-foreground outline-none focus:border-primary/60"
      />

      <button
        type="submit"
        disabled={isSubmitting || pinInput.length < 4}
        className="w-full max-w-xs py-2 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold active:scale-95 transition-all shadow-md shadow-primary/20 disabled:opacity-40"
      >
        {isSubmitting ? <RefreshCw size={13} className="animate-spin mx-auto" /> : 'Unlock Workspace'}
      </button>
    </form>
  );

  // ── Tab 3: Curated Study Personas ─────────────────────────────────────────

  const PersonasTab = () => (
    <div className="flex flex-col gap-2.5">
      <p className="text-xs text-foreground/60 leading-relaxed">
        Start with a specialized study profile tailored to your workflow. Zero setup required:
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {[
          {
            id: 'scholar' as StudyPersonaId,
            title: 'Classical Scholar',
            desc: 'Philosophy, Literature & Thesis',
            icon: GraduationCap,
            color: '#DFB6B2',
          },
          {
            id: 'architect' as StudyPersonaId,
            title: 'Deep Work Architect',
            desc: 'Systems, Algorithms & Code',
            icon: Mountain,
            color: '#6ee7b7',
          },
          {
            id: 'creative' as StudyPersonaId,
            title: 'Nocturnal Creative',
            desc: 'Design, Writing & Soundscapes',
            icon: Moon,
            color: '#c084fc',
          },
          {
            id: 'zen' as StudyPersonaId,
            title: 'Zen Minimalist',
            desc: 'Pure timer, Zero Distraction',
            icon: Sparkles,
            color: '#FBE4D8',
          },
        ].map((p) => {
          const Icon = p.icon;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => handleSelectPersona(p.id)}
              disabled={isSubmitting}
              className="p-3 rounded-2xl border border-white/10 bg-white/[0.03] hover:bg-white/[0.08] hover:border-primary/40 active:scale-95 transition-all text-left flex items-start gap-2.5 group"
            >
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border transition-transform group-hover:scale-105"
                style={{ backgroundColor: `${p.color}20`, borderColor: `${p.color}40`, color: p.color }}
              >
                <Icon size={18} />
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-bold text-foreground group-hover:text-primary transition-colors">
                  {p.title}
                </span>
                <span className="text-[10px] text-foreground/50">{p.desc}</span>
              </div>
            </button>
          );
        })}
      </div>

      <div className="pt-1">
        <button
          type="button"
          onClick={handleGuestLogin}
          disabled={isSubmitting}
          className="w-full flex items-center justify-center gap-2 py-2 rounded-xl bg-card/60 hover:bg-card border border-border text-foreground/70 hover:text-foreground text-xs font-semibold active:scale-95 transition-all"
        >
          <Sparkles size={13} className="text-primary" />
          <span>Continue as Guest Scholar (Clean Slate)</span>
        </button>
      </div>
    </div>
  );

  // ── Tab 4: Social Providers ───────────────────────────────────────────────

  const SocialTab = () => (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <p className="text-xs text-foreground/60">
          Sign in via OAuth cloud providers or create an isolated local profile:
        </p>
        <div className="flex items-center gap-1.5 text-[10px] px-2 py-0.5 rounded-full border border-white/10 bg-black/40">
          <span
            className={`w-1.5 h-1.5 rounded-full ${isCloudOnline ? 'bg-emerald-400' : 'bg-amber-400'}`}
          />
          <span className="text-foreground/50">{isCloudOnline ? 'Cloud Ready' : 'Local Fallback'}</span>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        {/* Google */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleOAuth('google')}
            disabled={!!oauthLoading || isSubmitting}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl border border-border bg-white/[0.04] hover:bg-white/[0.08] text-foreground text-xs font-semibold active:scale-95 transition-all disabled:opacity-50"
          >
            {oauthLoading === 'google' ? <RefreshCw size={13} className="animate-spin text-primary" /> : <GoogleIcon />}
            <span>Google Cloud Sign In</span>
          </button>
          <button
            type="button"
            onClick={() => setShowGooglePrompt(!showGooglePrompt)}
            title="Create instant Google profile locally"
            className="px-3 py-2.5 rounded-xl border border-white/10 bg-white/[0.02] hover:bg-white/[0.06] text-[11px] text-foreground/70 hover:text-foreground font-medium"
          >
            Instant
          </button>
        </div>

        {/* Instant Google Profile Dropdown Form */}
        {showGooglePrompt && (
          <form
            onSubmit={handleGoogleInstantLogin}
            className="p-3 rounded-xl bg-black/40 border border-white/10 flex flex-col gap-2 animate-in fade-in duration-200"
          >
            <span className="text-[11px] font-semibold text-foreground/80 flex items-center gap-1.5">
              <GoogleIcon /> Instant Google Profile
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                value={googleNameInput}
                onChange={(e) => setGoogleNameInput(e.target.value)}
                placeholder="Name (e.g. Arya Tare)"
                className="bg-card/60 border border-border rounded-lg px-2.5 py-1.5 text-xs text-foreground placeholder-foreground/30 outline-none focus:border-primary/50"
              />
              <input
                type="email"
                value={googleEmailInput}
                onChange={(e) => setGoogleEmailInput(e.target.value)}
                placeholder="Gmail (e.g. arya@gmail.com)"
                className="bg-card/60 border border-border rounded-lg px-2.5 py-1.5 text-xs text-foreground placeholder-foreground/30 outline-none focus:border-primary/50"
              />
            </div>
            <div className="flex items-center gap-2 mt-0.5">
              <button
                type="submit"
                className="flex-1 py-1.5 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold active:scale-95 transition-all shadow-sm"
              >
                Sign In as Google User
              </button>
              <button
                type="button"
                onClick={() => setShowGooglePrompt(false)}
                className="px-2.5 py-1.5 rounded-lg border border-white/10 text-foreground/50 hover:text-foreground text-xs"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* GitHub */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleOAuth('github')}
            disabled={!!oauthLoading || isSubmitting}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl border border-border bg-white/[0.04] hover:bg-white/[0.08] text-foreground text-xs font-semibold active:scale-95 transition-all disabled:opacity-50"
          >
            {oauthLoading === 'github' ? <RefreshCw size={13} className="animate-spin text-primary" /> : <GitHubIcon />}
            <span>GitHub Cloud Sign In</span>
          </button>
          <button
            type="button"
            onClick={() => handleSocialLocalFallback('github')}
            title="Create local profile without cloud redirect"
            className="px-3 py-2.5 rounded-xl border border-white/10 bg-white/[0.02] hover:bg-white/[0.06] text-[11px] text-foreground/70 hover:text-foreground font-medium"
          >
            Local
          </button>
        </div>

        {/* Apple & Discord Local Personas */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            onClick={() => handleSocialLocalFallback('apple')}
            className="flex items-center justify-center gap-1.5 py-2 rounded-xl border border-border bg-white/[0.03] hover:bg-white/[0.06] text-xs font-medium text-foreground/80 active:scale-95 transition-all"
          >
            <AppleIcon />
            <span>Apple Profile</span>
          </button>
          <button
            type="button"
            onClick={() => handleSocialLocalFallback('discord')}
            className="flex items-center justify-center gap-1.5 py-2 rounded-xl border border-border bg-white/[0.03] hover:bg-white/[0.06] text-xs font-medium text-foreground/80 active:scale-95 transition-all"
          >
            <DiscordIcon />
            <span>Discord Profile</span>
          </button>
        </div>
      </div>
    </div>
  );

  // ── Signed-in Dashboard ───────────────────────────────────────────────────

  const SignedInDashboard = () => (
    <div className="flex flex-col gap-4">
      {/* Profile Card */}
      <div className="p-4 rounded-2xl bg-card/70 border border-border backdrop-blur-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-lg">
        <div className="flex items-center gap-3">
          {user?.avatar?.startsWith('http') ? (
            <img
              src={user.avatar}
              alt={user.displayName}
              className="w-12 h-12 rounded-2xl object-cover border border-white/20 shadow-inner shrink-0"
              onError={(e) => {
                (e.currentTarget as HTMLElement).style.display = 'none';
              }}
            />
          ) : (
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center border shadow-inner transition-transform active:scale-95 shrink-0"
              style={{
                backgroundColor: `${currentAvatarConfig.color}25`,
                borderColor: `${currentAvatarConfig.color}50`,
                color: currentAvatarConfig.color,
              }}
            >
              <AvatarIcon size={24} />
            </div>
          )}

          <div className="flex flex-col">
            {isEditingName ? (
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={editedName}
                  onChange={(e) => setEditedName(e.target.value)}
                  autoFocus
                  className="bg-white/10 border border-primary/50 rounded-lg px-2 py-0.5 text-xs text-foreground outline-none w-36"
                />
                <button
                  onClick={handleSaveProfileName}
                  className="px-2 py-0.5 rounded-lg bg-primary text-primary-foreground text-xs font-semibold"
                >
                  Save
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-foreground tracking-wide">{user!.displayName}</h3>
                <button
                  onClick={() => setIsEditingName(true)}
                  className="text-foreground/40 hover:text-foreground text-xs"
                  title="Edit name"
                >
                  <Edit2 size={12} />
                </button>
              </div>
            )}
            <span className="text-[11px] text-foreground/50 font-mono truncate max-w-[200px]">
              {user!.email || `${user!.accountType || 'local'} account`}
            </span>
            <div className="flex items-center gap-2 mt-1">
              <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-primary/15 text-primary border border-primary/30 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                {user!.isCloudSynced ? 'Cloud Synced' : 'Local-First'}
              </span>
              {(user?.email?.toLowerCase().includes('gmail') ||
                user?.email?.toLowerCase().includes('google') ||
                user?.id?.includes('google')) && (
                <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-300 border border-blue-500/30 font-medium">
                  <GoogleIcon /> Google Account
                </span>
              )}
              <span className="text-[10px] text-foreground/40 font-mono">Rank: {stats.rankTier}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto">
          <button
            onClick={() => signOut()}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.05] hover:bg-destructive/20 hover:text-destructive text-foreground/70 text-xs active:scale-95 transition-all border border-white/10"
          >
            <LogOut size={13} />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Avatar Persona Palette */}
      <div className="flex flex-col gap-1.5 p-3 rounded-xl bg-card/40 border border-border">
        <span className="text-[11px] font-medium text-foreground/60">Avatar Persona:</span>
        <div className="flex items-center justify-between gap-1 overflow-x-auto py-1">
          {AVATAR_OPTIONS.map((av) => {
            const Icon = av.icon;
            const isSelected = (user!.avatar || 'scholar') === av.id;
            return (
              <button
                key={av.id}
                onClick={() => updateProfile({ avatar: av.id })}
                title={av.label}
                className={`p-2 rounded-xl border flex flex-col items-center gap-1 transition-all active:scale-90 ${
                  isSelected
                    ? 'bg-primary/25 border-primary text-primary shadow-sm scale-105'
                    : 'bg-white/[0.03] border-white/5 text-foreground/50 hover:text-foreground'
                }`}
              >
                <Icon size={16} />
              </button>
            );
          })}
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
        {[
          { icon: CheckSquare, value: stats.taskCount, label: 'Active Tasks', cls: 'text-primary' },
          { icon: Layers,      value: stats.subjectCount, label: 'Subjects', cls: 'text-primary' },
          { icon: Clock,       value: stats.sessionCount, label: 'Sessions', cls: 'text-primary' },
          { icon: Flame,       value: `${stats.streak}d`, label: 'Streak', cls: 'text-amber-400' },
        ].map(({ icon: Icon, value, label, cls }) => (
          <div key={label} className="p-2.5 rounded-xl bg-card/50 border border-border flex flex-col items-center">
            <Icon size={14} className={`${cls} mb-1`} />
            <span className="text-base font-bold font-mono text-foreground">{value}</span>
            <span className="text-[10px] text-foreground/50">{label}</span>
          </div>
        ))}
      </div>

      {/* Security & Quick PIN */}
      <div className="p-3 rounded-xl bg-card/40 border border-border flex items-center justify-between">
        <div className="flex items-center gap-2">
          <KeyRound size={16} className="text-primary" />
          <div className="flex flex-col">
            <span className="text-xs font-semibold text-foreground">Device Security PIN</span>
            <span className="text-[10px] text-foreground/50">
              {user!.pinProtected ? '4-Digit PIN protection active' : 'No PIN configured for quick unlock'}
            </span>
          </div>
        </div>

        {user!.pinProtected ? (
          <button
            onClick={() => removeAccountPin()}
            className="text-[10px] text-destructive hover:underline px-2 py-1"
          >
            Remove PIN
          </button>
        ) : (
          <button
            onClick={() => setShowPinModal(true)}
            className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium text-foreground"
          >
            Set PIN
          </button>
        )}
      </div>

      {showPinModal && (
        <div className="p-3 rounded-xl bg-primary/10 border border-primary/30 flex items-center gap-2">
          <input
            type="password"
            maxLength={4}
            value={newPinCode}
            onChange={(e) => setNewPinCode(e.target.value.replace(/\D/g, ''))}
            placeholder="4 digits"
            className="w-24 bg-black/40 border border-primary/50 rounded-lg px-2 py-1 text-center font-mono text-xs text-foreground outline-none"
          />
          <button
            onClick={handleSetPin}
            disabled={newPinCode.length < 4}
            className="px-3 py-1 rounded-lg bg-primary text-primary-foreground text-xs font-bold disabled:opacity-50"
          >
            Save PIN
          </button>
          <button
            onClick={() => setShowPinModal(false)}
            className="text-[10px] text-foreground/50 hover:text-foreground px-1"
          >
            Cancel
          </button>
        </div>
      )}

      {/* Cloud Sync Status */}
      <div className="p-3.5 rounded-2xl bg-card/60 border border-border flex items-center justify-between gap-3">
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5">
            <Database size={13} className="text-primary" />
            <span className="text-xs font-semibold text-foreground">Cloud Sync & Data Persistence</span>
          </div>
          <span className="text-[11px] text-foreground/50 mt-0.5">
            {lastSyncedAt ? `Last backed up at ${lastSyncedAt}` : 'Background real-time sync active'}
          </span>
          {syncError && <span className="text-[10px] text-amber-300 mt-0.5">{syncError}</span>}
        </div>
        <button
          onClick={() => syncNow()}
          disabled={isSyncing}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-semibold shadow-md active:scale-95 transition-all disabled:opacity-50"
        >
          <RefreshCw size={13} className={isSyncing ? 'animate-spin' : ''} />
          <span>{isSyncing ? 'Syncing...' : 'Sync Now'}</span>
        </button>
      </div>

      {/* Multi-Account Switcher */}
      {accounts.length > 1 && (
        <div className="flex flex-col gap-1.5 p-3 rounded-2xl bg-card/40 border border-border">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-foreground/70">Switch Account on This Device:</span>
            <span className="text-[10px] text-foreground/40">{accounts.length} Profiles</span>
          </div>
          <div className="flex flex-col gap-1">
            {accounts.map((rec) => {
              const isCurrent = rec.account.id === user!.id;
              return (
                <div
                  key={rec.account.id}
                  className={`flex items-center justify-between p-2 rounded-xl transition-all ${
                    isCurrent
                      ? 'bg-primary/20 border border-primary/40 text-primary font-medium'
                      : 'bg-white/[0.02] hover:bg-white/[0.06] border border-white/5 text-foreground/70'
                  }`}
                >
                  <div
                    className="flex items-center gap-2 cursor-pointer flex-1"
                    onClick={() => !isCurrent && switchAccount(rec.account.id)}
                  >
                    <span className="text-xs font-semibold">{rec.account.displayName}</span>
                    <span className="text-[10px] text-foreground/40 font-mono truncate max-w-[120px]">
                      {rec.account.email || rec.account.accountType || 'local'}
                    </span>
                  </div>
                  {!isCurrent && (
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => switchAccount(rec.account.id)}
                        className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] text-foreground font-medium"
                      >
                        Switch
                      </button>
                      <button
                        onClick={() => deleteAccount(rec.account.id)}
                        className="p-1 rounded-lg hover:bg-destructive/20 text-foreground/40 hover:text-destructive"
                        title="Delete record"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Data Backup / Restore Actions */}
      <div className="flex items-center gap-2">
        <button
          onClick={handleExportData}
          className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl border border-border bg-white/[0.03] hover:bg-white/[0.06] text-xs font-medium text-foreground/80 active:scale-95 transition-all"
        >
          <Download size={13} />
          <span>Export JSON Backup</span>
        </button>

        <button
          onClick={() => fileInputRef.current?.click()}
          className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl border border-border bg-white/[0.03] hover:bg-white/[0.06] text-xs font-medium text-foreground/80 active:scale-95 transition-all"
        >
          <Upload size={13} />
          <span>Restore Backup</span>
        </button>
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleImportFile}
          accept=".json"
          className="hidden"
        />
      </div>

      {/* Cloud Config Accordion */}
      <details className="group rounded-2xl bg-card/30 border border-border p-3 transition-all">
        <summary className="cursor-pointer text-xs font-semibold text-foreground/70 hover:text-foreground flex items-center justify-between list-none">
          <span className="flex items-center gap-1.5">
            <Database size={13} className="text-primary" />
            <span>Supabase Cloud Settings & Offline Mode</span>
          </span>
          <span className="text-[10px] text-primary group-open:rotate-180 transition-transform">▼</span>
        </summary>
        <div className="pt-3 mt-2 border-t border-border/50">
          <CloudConfigSubView />
        </div>
      </details>
    </div>
  );

  // ── Cloud Config Subview ──────────────────────────────────────────────────

  const CloudConfigSubView = () => (
    <div className="flex flex-col gap-3">
      {/* 100% Offline Mode Toggle */}
      <div className="flex items-center justify-between p-2.5 rounded-xl bg-white/[0.02] border border-white/5">
        <div className="flex items-center gap-2">
          {offlineToggled ? <WifiOff size={15} className="text-amber-400" /> : <Wifi size={15} className="text-emerald-400" />}
          <div className="flex flex-col">
            <span className="text-xs font-medium text-foreground">100% Offline Local-First Mode</span>
            <span className="text-[10px] text-foreground/50">
              {offlineToggled ? 'No external cloud network calls' : 'Cloud sync active if connected'}
            </span>
          </div>
        </div>
        <input
          type="checkbox"
          checked={offlineToggled}
          onChange={(e) => handleToggleOffline(e.target.checked)}
          className="w-4 h-4 accent-primary rounded cursor-pointer"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-[11px] font-medium text-foreground/60">Project URL</label>
        <input
          type="text"
          value={cloudUrl}
          onChange={(e) => setCloudUrl(e.target.value)}
          placeholder="https://xyz.supabase.co"
          className="w-full bg-card/50 border border-border rounded-xl px-3 py-1.5 text-xs text-foreground placeholder-foreground/30 outline-none focus:border-primary/50"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-[11px] font-medium text-foreground/60">Anon Public Key</label>
        <input
          type="password"
          value={cloudKey}
          onChange={(e) => setCloudKey(e.target.value)}
          placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6Ik..."
          className="w-full bg-card/50 border border-border rounded-xl px-3 py-1.5 text-xs text-foreground placeholder-foreground/30 outline-none focus:border-primary/50"
        />
      </div>

      {cloudStatus && (
        <div
          className={`p-2.5 rounded-xl text-xs border ${
            cloudStatus.success
              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
              : 'bg-destructive/20 text-destructive border-destructive/40'
          }`}
        >
          {cloudStatus.message}
        </div>
      )}

      <div className="flex items-center justify-between gap-2 pt-1">
        <button
          onClick={handleResetCloud}
          type="button"
          className="px-3 py-1.5 rounded-xl bg-white/[0.05] hover:bg-white/10 text-foreground/60 text-xs"
        >
          Reset Defaults
        </button>
        <button
          onClick={handleTestAndSaveCloud}
          disabled={cloudTesting}
          type="button"
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-primary text-primary-foreground text-xs font-bold active:scale-95 disabled:opacity-50"
        >
          {cloudTesting ? <RefreshCw size={12} className="animate-spin" /> : <Check size={12} />}
          <span>{cloudTesting ? 'Testing...' : 'Test & Connect'}</span>
        </button>
      </div>
    </div>
  );

  // ── Render Modal ──────────────────────────────────────────────────────────

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={user ? 'User Account & Data Hub' : 'Tenpo — Sign In & Accounts'}
      maxWidth="max-w-lg"
    >
      <div className="flex flex-col gap-4 text-foreground select-none">
        <StatusAlert />

        {user ? (
          <SignedInDashboard />
        ) : (
          <div className="flex flex-col gap-3">
            {/* Top Auth Navigation Tabs */}
            <div className="flex items-center gap-1 p-1 rounded-2xl bg-card/60 border border-border">
              <button
                type="button"
                onClick={() => {
                  setAuthTab('email');
                  clearMessages();
                }}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-xl transition-all ${
                  authTab === 'email'
                    ? 'bg-primary text-primary-foreground shadow-md'
                    : 'text-foreground/60 hover:text-foreground'
                }`}
              >
                <Mail size={13} />
                <span>Email</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setAuthTab('pin');
                  clearMessages();
                }}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-xl transition-all ${
                  authTab === 'pin'
                    ? 'bg-primary text-primary-foreground shadow-md'
                    : 'text-foreground/60 hover:text-foreground'
                }`}
              >
                <KeyRound size={13} />
                <span>PIN Code</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setAuthTab('personas');
                  clearMessages();
                }}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-xl transition-all ${
                  authTab === 'personas'
                    ? 'bg-primary text-primary-foreground shadow-md'
                    : 'text-foreground/60 hover:text-foreground'
                }`}
              >
                <Sparkles size={13} />
                <span>Personas</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setAuthTab('social');
                  clearMessages();
                }}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-xl transition-all ${
                  authTab === 'social'
                    ? 'bg-primary text-primary-foreground shadow-md'
                    : 'text-foreground/60 hover:text-foreground'
                }`}
              >
                <Zap size={13} />
                <span>Social</span>
              </button>
            </div>

            {/* Active Tab View */}
            <div className="min-h-[220px]">
              {authTab === 'email' && <EmailAuthTab />}
              {authTab === 'pin' && <PinAuthTab />}
              {authTab === 'personas' && <PersonasTab />}
              {authTab === 'social' && <SocialTab />}
            </div>

            {/* Quick Accordion for Cloud Settings */}
            <details className="group rounded-2xl bg-card/30 border border-border p-3 transition-all">
              <summary className="cursor-pointer text-xs font-semibold text-foreground/70 hover:text-foreground flex items-center justify-between list-none">
                <span className="flex items-center gap-1.5">
                  <Database size={13} className="text-primary" />
                  <span>Configure Supabase Project Connection</span>
                </span>
                <span className="text-[10px] text-primary group-open:rotate-180 transition-transform">▼</span>
              </summary>
              <div className="pt-3 mt-2 border-t border-border/50">
                <CloudConfigSubView />
              </div>
            </details>
          </div>
        )}
      </div>
    </Modal>
  );
};
