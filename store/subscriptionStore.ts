// ==============================================================================
// TENPO SUBSCRIPTION STORE (Zustand + Persist)
// Transparent pricing model: Core timer is 100% free forever.
// Paid tier ($3.99/mo or $29.99/yr) gates AI Assistant and Cloud Sync.
// ==============================================================================

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export type SubscriptionPlanId = 'monthly' | 'yearly';

export interface SubscriptionPlanConfig {
  id: SubscriptionPlanId;
  name: string;
  price: number;
  period: string;
  priceDisplay: string;
  savingsBadge?: string;
  description: string;
}

export const PRICING_CONFIG: Record<SubscriptionPlanId, SubscriptionPlanConfig> = {
  monthly: {
    id: 'monthly',
    name: 'Monthly Pro',
    price: 3.99,
    period: 'month',
    priceDisplay: '$3.99/month',
    description: 'Flexible monthly billing, cancel anytime.',
  },
  yearly: {
    id: 'yearly',
    name: 'Annual Pro',
    price: 29.99,
    period: 'year',
    priceDisplay: '$29.99/year',
    savingsBadge: 'Save ~37%',
    description: 'Best value for serious students & engineers ($2.49/mo).',
  },
};

export const PRO_FEATURES = [
  {
    title: 'AI Goal-Planning Assistant (Gemini)',
    description: 'Automatic structured study syllabus and topic breakdowns customized to your learning goals.',
  },
  {
    title: 'Cloud Sync Across Devices',
    description: 'Continuous cloud backup via Supabase so your stats, subjects, and rank are everywhere.',
  },
  {
    title: 'Extended Study Analytics',
    description: 'Historical trend charts and consistency analytics beyond 90 days.',
  },
  {
    title: 'Pro Visual Themes & Soundscapes',
    description: 'Exclusive ambient scenes and color palettes.',
  },
];

export const FREE_TIER_PROMISE = [
  'Full Pomodoro, Flow & Custom timer',
  'All ambient sound generators and sound mixer',
  'Subjects, topics, tasks & Brain Dump',
  'Full League-style Rank & Point system',
  'Local stats (Today / Week / All-time & 90-day grid)',
  'JSON and CSV data export',
];

interface SubscriptionStoreState {
  isPro: boolean;
  selectedPlan: SubscriptionPlanId;
  subscribedSince: string | null;

  // Actions
  setIsPro: (isPro: boolean) => void;
  setSelectedPlan: (plan: SubscriptionPlanId) => void;
  toggleDevPro: () => void;
}

export const useSubscriptionStore = create<SubscriptionStoreState>()(
  persist(
    (set) => ({
      isPro: false,
      selectedPlan: 'monthly',
      subscribedSince: null,

      setIsPro: (isPro) =>
        set({
          isPro,
          subscribedSince: isPro ? new Date().toISOString() : null,
        }),

      setSelectedPlan: (selectedPlan) => set({ selectedPlan }),

      // Dev-toggleable flag to test paywall and Pro UI immediately
      toggleDevPro: () =>
        set((state) => {
          const next = !state.isPro;
          return {
            isPro: next,
            subscribedSince: next ? new Date().toISOString() : null,
          };
        }),
    }),
    {
      name: 'tenpo_subscription_v1',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
