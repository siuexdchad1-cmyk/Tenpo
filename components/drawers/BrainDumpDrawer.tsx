'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Drawer } from '../ui/Drawer';
import { useBrainDumpStore } from '../../store/brainDumpStore';
import { useTaskStore } from '../../store/taskStore';
import { Send, ArrowRight, Trash2, CheckCircle2 } from 'lucide-react';

interface BrainDumpDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const BrainDumpDrawer: React.FC<BrainDumpDrawerProps> = ({ isOpen, onClose }) => {
  const { items, addItem, deleteItem, clearAll } = useBrainDumpStore();
  const { addTask } = useTaskStore();
  const [inputText, setInputText] = useState('');
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  const handleCapture = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    addItem(inputText.trim());
    setInputText('');
    // Instant capture and close to preserve user flow state
    onClose();
  };

  const handleConvertToTask = (id: string, text: string) => {
    addTask(text, null, 2);
    deleteItem(id);
  };

  return (
    <Drawer isOpen={isOpen} onClose={onClose} title="Brain Dump (Instant Capture)" side="left" width="max-w-md">
      <div className="flex flex-col gap-5">
        <p className="text-xs text-white/50 leading-relaxed">
          Offload distracting thoughts or urgent reminders instantly so your brain stays in deep focus. Press{' '}
          <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-white/80 font-mono text-[10px]">
            Ctrl/Cmd + Enter
          </kbd>{' '}
          to capture and immediately resume studying.
        </p>

        {/* Rapid Capture Input */}
        <form onSubmit={handleCapture} className="flex flex-col gap-2.5">
          <textarea
            ref={inputRef}
            rows={3}
            placeholder="What's distracting you? Write it down and keep focusing..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => {
              if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                handleCapture(e);
              }
            }}
            className="w-full p-3 rounded-2xl bg-white/[0.05] border border-white/15 text-sm text-foreground placeholder-foreground/40 outline-none focus:border-primary/50 resize-none shadow-inner"
          />
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-foreground/40">Shortcut: Ctrl/Cmd + J opens this drawer</span>
            <button
              type="submit"
              disabled={!inputText.trim()}
              className="min-h-[36px] flex items-center gap-1.5 px-4 py-2 bg-primary hover:bg-primary-hover active:scale-[0.96] disabled:opacity-40 text-primary-foreground text-xs font-bold rounded-xl shadow-lg transition-[transform,background-color] duration-150 ease-spring"
            >
              <span>Capture & Close</span>
              <Send size={13} />
            </button>
          </div>
        </form>

        {/* Review Later List */}
        <div className="flex flex-col gap-2.5 mt-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-foreground/60 uppercase tracking-wider tabular-nums">
              Review Later ({items.length})
            </span>
            {items.length > 0 && (
              <button
                onClick={clearAll}
                className="text-[11px] text-foreground/40 hover:text-rose-400 active:scale-[0.96] transition-[transform,color]"
              >
                Clear all
              </button>
            )}
          </div>

          {items.length === 0 ? (
            <div className="py-8 text-center text-foreground/30 text-xs">
              Brain dump is clear. Your mind is free to focus!
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 flex flex-col gap-2 group hover:bg-white/[0.05] transition-[background-color] duration-150 ease-spring"
                >
                  <p className="text-xs text-foreground/85 whitespace-pre-wrap">{item.content}</p>

                  <div className="flex items-center justify-between pt-1 border-t border-white/5">
                    <span className="text-[10px] text-foreground/30 tabular-nums">
                      {new Date(item.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleConvertToTask(item.id, item.content)}
                        className="min-h-[28px] flex items-center gap-1 text-[11px] text-primary hover:text-primary-hover bg-primary/10 hover:bg-primary/20 px-2.5 py-1 rounded-lg active:scale-[0.96] transition-[transform,background-color,color] duration-150 ease-spring font-medium"
                        title="Convert to Task in To-Do Drawer"
                      >
                        <span>Move to Tasks</span>
                        <ArrowRight size={11} />
                      </button>

                      <button
                        onClick={() => deleteItem(item.id)}
                        className="h-7 w-7 min-h-[28px] min-w-[28px] inline-flex items-center justify-center text-foreground/30 hover:text-rose-400 rounded-md hover:bg-rose-500/10 active:scale-[0.96] transition-[transform,color,background-color] duration-150 ease-spring"
                        title="Delete note"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Drawer>
  );
};
