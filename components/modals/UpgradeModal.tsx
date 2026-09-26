'use client';

import React from 'react';
import { Modal } from '../ui/Modal';
import {
  useSubscriptionStore,
  PRICING_CONFIG,
  PRO_FEATURES,
  SubscriptionPlanId,
} from '../../store/subscriptionStore';
import { Sparkles, Cloud, Check, ShieldCheck, Zap } from 'lucide-react';

interface UpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUnlocked?: () => void;
}

export const UpgradeModal: React.FC<UpgradeModalProps> = ({ isOpen, onClose, onUnlocked }) => {
  const { isPro, selectedPlan, setSelectedPlan, setIsPro, toggleDevPro } = useSubscriptionStore();

  const handleDevUnlock = () => {
    setIsPro(true);
    onClose();
    if (onUnlocked) onUnlocked();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Tenpo Pro" maxWidth="max-w-md">
      <div className="flex flex-col gap-5 text-foreground">
        {/* Header explanation */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-primary/20 text-primary border border-primary/30">
              <Sparkles size={20} />
            </span>
            <div className="flex flex-col">
              <span className="text-base font-bold text-foreground">AI Study Assistant</span>
              <span className="text-xs text-foreground/60 font-light">
                Powered by Google Gemini
              </span>
            </div>
          </div>
          <p className="text-xs text-foreground/70 leading-relaxed mt-1">
            Generate custom topic syllabi, chapter-by-chapter breakdowns, and estimated study hours for
            any skill or course with Gemini.
          </p>
        </div>

        {/* Pricing Selection */}
        <div className="grid grid-cols-2 gap-2.5">
          {(['monthly', 'yearly'] as SubscriptionPlanId[]).map((planId) => {
            const plan = PRICING_CONFIG[planId];
            const isSelected = selectedPlan === planId;

            return (
              <button
                key={planId}
                type="button"
                onClick={() => setSelectedPlan(planId)}
                className={`relative p-3.5 rounded-2xl border text-left flex flex-col justify-between transition-all duration-150 active:scale-[0.98] outline-none ${
                  isSelected
                    ? 'bg-primary/15 border-primary shadow-lg shadow-primary/10'
                    : 'bg-white/[0.03] border-white/10 hover:border-white/20'
                }`}
              >
                {plan.savingsBadge && (
                  <span className="absolute -top-2 right-2 px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-amber-400 text-black shadow-sm">
                    {plan.savingsBadge}
                  </span>
                )}
                <div>
                  <span className="text-xs font-semibold text-foreground">{plan.name}</span>
                  <div className="text-base font-black text-foreground mt-0.5 tabular-nums">
                    {plan.priceDisplay}
                  </div>
                </div>
                <span className="text-[10px] text-foreground/50 mt-1">{plan.description}</span>
              </button>
            );
          })}
        </div>

        {/* What Pro includes */}
        <div className="flex flex-col gap-2 p-3.5 rounded-2xl bg-white/[0.02] border border-white/10 text-xs">
          <span className="text-[11px] font-bold text-foreground/60 uppercase tracking-wider">
            Included with Pro:
          </span>
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-2 text-foreground/80">
              <Check size={14} className="text-emerald-400 shrink-0" />
              <span>Unlimited Gemini AI study syllabi generation</span>
            </div>
            <div className="flex items-center gap-2 text-foreground/80">
              <Check size={14} className="text-emerald-400 shrink-0" />
              <span>Continuous cloud backup & multi-device sync</span>
            </div>
            <div className="flex items-center gap-2 text-foreground/80">
              <Check size={14} className="text-emerald-400 shrink-0" />
              <span>Historical stats analytics beyond 90 days</span>
            </div>
          </div>
        </div>

        {/* Non-negotiable free pledge */}
        <div className="flex items-center gap-2 text-[11px] text-foreground/50 px-1">
          <ShieldCheck size={14} className="text-emerald-400/80 shrink-0" />
          <span>Timer, ambient sounds, local stats, and rank system remain 100% free forever.</span>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between gap-3 pt-2 border-t border-white/10">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-2 text-xs text-foreground/60 hover:text-foreground active:scale-[0.96] transition-colors rounded-xl"
          >
            Maybe later
          </button>

          <div className="flex items-center gap-2">
            {/* Dev toggle to test without payment processor */}
            <button
              type="button"
              onClick={handleDevUnlock}
              className="flex items-center gap-1.5 px-3 py-2 bg-white/10 hover:bg-white/20 active:scale-[0.96] text-foreground text-xs font-medium rounded-xl border border-white/10 transition-all"
              title="Dev flag to simulate subscribed user"
            >
              <Zap size={13} className="text-amber-400" />
              <span>[Dev] Unlock Pro</span>
            </button>

            <button
              type="button"
              onClick={handleDevUnlock}
              className="flex items-center gap-1.5 px-4 py-2 bg-primary hover:bg-primary-hover active:scale-[0.96] text-primary-foreground text-xs font-semibold rounded-xl shadow-lg transition-all"
            >
              <span>Subscribe ({PRICING_CONFIG[selectedPlan].priceDisplay})</span>
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
};
