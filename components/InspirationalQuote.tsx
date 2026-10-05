'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Quote, getRandomQuote, fetchLiveQuote, TRENDING_REEL_QUOTES } from '@/lib/quotes';
import { Sparkles, RefreshCw } from 'lucide-react';

interface InspirationalQuoteProps {
  className?: string;
  autoRotateInterval?: number; // milliseconds, default 90000 (90 seconds)
}

export const InspirationalQuote: React.FC<InspirationalQuoteProps> = ({
  className = '',
  autoRotateInterval = 90000,
}) => {
  const [currentQuote, setCurrentQuote] = useState<Quote>(TRENDING_REEL_QUOTES[0]);
  const [isFading, setIsFading] = useState(false);
  const [isFetching, setIsFetching] = useState(false);

  useEffect(() => {
    setCurrentQuote(getRandomQuote());
  }, []);

  const rotateQuote = useCallback(async () => {
    setIsFading(true);
    setIsFetching(true);

    // Try fetching or pick from curated bank
    try {
      const newQuote = Math.random() > 0.4 ? getRandomQuote() : await fetchLiveQuote();
      setTimeout(() => {
        setCurrentQuote(newQuote);
        setIsFading(false);
        setIsFetching(false);
      }, 200);
    } catch {
      setTimeout(() => {
        setCurrentQuote(getRandomQuote());
        setIsFading(false);
        setIsFetching(false);
      }, 200);
    }
  }, []);

  // Periodic subtle auto-rotation
  useEffect(() => {
    if (!autoRotateInterval) return;
    const interval = setInterval(rotateQuote, autoRotateInterval);
    return () => clearInterval(interval);
  }, [rotateQuote, autoRotateInterval]);

  return (
    <div
      onClick={rotateQuote}
      role="button"
      tabIndex={0}
      title="Click to shuffle motivational quote"
      className={`group relative flex flex-col items-center justify-center max-w-xl mx-auto px-6 py-2.5 my-2 rounded-2xl bg-black/25 hover:bg-black/45 border border-white/5 hover:border-white/15 backdrop-blur-xl transition-[transform,background-color,border-color,opacity] duration-300 ease-spring active:scale-[0.99] cursor-pointer select-none text-center ${className}`}
    >
      <div
        className={`flex flex-col items-center transition-opacity duration-300 ${
          isFading ? 'opacity-0 scale-95' : 'opacity-100 scale-100'
        }`}
      >
        {/* Quote Text */}
        <p className="text-xs sm:text-sm md:text-[15px] font-light italic leading-relaxed text-white/90 drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)] max-w-lg">
          "{currentQuote.text}"
        </p>

        {/* Author Tag + Refresh Hint */}
        <div className="flex items-center gap-2 mt-1.5 text-[11px] text-white/50 group-hover:text-white/80 transition-colors">
          <span className="font-medium tracking-wider uppercase">
            — {currentQuote.author}
          </span>
          <span className="text-white/20">•</span>
          <span className="inline-flex items-center gap-1 text-[10px] text-primary/80 opacity-60 group-hover:opacity-100 transition-opacity">
            <RefreshCw size={10} className={isFetching ? 'animate-spin' : 'group-hover:rotate-180 transition-transform duration-500'} />
            <span className="hidden sm:inline">shuffle</span>
          </span>
        </div>
      </div>
    </div>
  );
};
