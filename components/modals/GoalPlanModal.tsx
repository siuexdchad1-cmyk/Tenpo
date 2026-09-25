'use client';

import React, { useState } from 'react';
import { Modal } from '../ui/Modal';
import { useSubjectStore } from '../../store/subjectStore';
import { useTimerStore } from '../../store/timerStore';
import { useAuthStore } from '../../store/authStore';
import { Sparkles, Loader2, Check, ArrowRight, BookOpen } from 'lucide-react';

interface GoalPlanModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenTodo: () => void;
}

interface PlanResult {
  subject: string;
  topics: { name: string; estimatedHours: number }[];
}

export const GoalPlanModal: React.FC<GoalPlanModalProps> = ({
  isOpen,
  onClose,
  onOpenTodo,
}) => {
  const { addSubject, addBulkTopics } = useSubjectStore();
  const { setActiveSubjectId, setFocusTitle } = useTimerStore();
  const { user } = useAuthStore();

  const [goalText, setGoalText] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [planResult, setPlanResult] = useState<PlanResult | null>(null);

  const handleGeneratePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalText.trim()) return;

    setLoading(true);
    setErrorMsg('');
    setPlanResult(null);

    try {
      const res = await fetch('/api/plan-goal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          goalText: goalText.trim(),
          userId: user?.id || 'guest-local-user',
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate study plan.');
      }

      setPlanResult(data);
    } catch (err: any) {
      setErrorMsg(err.message || 'Error communicating with AI assistant.');
    } finally {
      setLoading(false);
    }
  };

  const handleApplyPlan = () => {
    if (!planResult) return;

    // Pick vibrant color for new subject
    const colors = ['#6366f1', '#06b6d4', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6'];
    const chosenColor = colors[Math.floor(Math.random() * colors.length)];

    const totalHours = planResult.topics.reduce((sum, t) => sum + (t.estimatedHours || 5), 0);

    // 1. Create Subject
    const subject = addSubject(planResult.subject, chosenColor, Math.max(20, totalHours));

    // 2. Add Topics
    addBulkTopics(subject.id, planResult.topics);

    // 3. Set as active focus in timer
    setActiveSubjectId(subject.id);
    if (planResult.topics[0]) {
      setFocusTitle(planResult.topics[0].name);
    }

    // Close and open To-Do drawer to show checklist
    onClose();
    onOpenTodo();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="AI Goal-Planning Assistant (Gemini)" maxWidth="max-w-lg">
      <div className="flex flex-col gap-5 text-white">
        {!planResult ? (
          <form onSubmit={handleGeneratePlan} className="flex flex-col gap-4">
            <p className="text-xs text-white/60 leading-relaxed">
              Describe what skill, topic, or exam you want to master. Powered by Google Gemini,
              Tenpo will generate a structured checklist of 4–10 progressive topics with estimated
              study hours.
            </p>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-500/20 border border-rose-500/30 text-rose-300 text-xs">
                {errorMsg}
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-semibold text-white/70">What is your learning goal?</label>
              <textarea
                rows={3}
                placeholder="e.g. Master TypeScript and Next.js App Router for full-stack engineering"
                value={goalText}
                onChange={(e) => setGoalText(e.target.value)}
                className="w-full p-3 rounded-2xl bg-white/[0.05] border border-white/15 text-sm text-white placeholder-white/30 outline-none focus:border-indigo-400 resize-none shadow-inner"
              />
            </div>

            <button
              type="submit"
              disabled={loading || !goalText.trim()}
              className="flex items-center justify-center gap-2 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 disabled:opacity-50 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 transition-all"
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>Synthesizing Syllabus with Gemini...</span>
                </>
              ) : (
                <>
                  <Sparkles size={16} />
                  <span>Generate Study Roadmap</span>
                </>
              )}
            </button>
          </form>
        ) : (
          /* Preview and Apply Generated Plan */
          <div className="flex flex-col gap-4">
            <div className="p-4 rounded-2xl bg-indigo-600/15 border border-indigo-500/30 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <BookOpen size={20} className="text-indigo-400" />
                <div className="flex flex-col">
                  <span className="text-[10px] text-indigo-300 font-semibold uppercase tracking-wider">
                    Generated Subject
                  </span>
                  <span className="text-sm font-bold text-white">{planResult.subject}</span>
                </div>
              </div>
              <span className="text-xs text-white/50">
                {planResult.topics.length} topics
              </span>
            </div>

            <div className="flex flex-col gap-1.5 max-h-56 overflow-y-auto pr-1">
              <span className="text-[11px] font-semibold text-white/50 uppercase tracking-wider">
                Topic Breakdown
              </span>
              {planResult.topics.map((t, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-white/[0.03] border border-white/5 text-xs"
                >
                  <span className="text-white/85">{t.name}</span>
                  <span className="text-white/40 font-mono text-[11px]">~{t.estimatedHours}h</span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/10">
              <button
                type="button"
                onClick={() => setPlanResult(null)}
                className="px-3 py-2 text-xs text-white/60 hover:text-white"
              >
                Discard & Redo
              </button>
              <button
                type="button"
                onClick={handleApplyPlan}
                className="flex items-center gap-1.5 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-lg transition-all"
              >
                <span>Adopt as Active Subject</span>
                <ArrowRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};
