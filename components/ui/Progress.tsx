'use client';

import React from 'react';

interface ProgressProps {
  value: number; // 0 to 100
  max?: number;
  className?: string;
  barColor?: string;
  glow?: boolean;
}

export const Progress: React.FC<ProgressProps> = ({
  value,
  max = 100,
  className = '',
  barColor,
  glow = false,
}) => {
  const percentage = Math.min(100, Math.max(0, (value / max) * 100));

  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      className={`relative w-full h-2.5 rounded-full bg-white/10 overflow-hidden border border-white/5 ${className}`}
    >
      <div
        className={`h-full rounded-full transition-[width] duration-500 ease-spring ${
          glow ? 'shadow-[0_0_12px_rgba(234,179,8,0.5)]' : ''
        }`}
        style={{
          width: `${percentage}%`,
          backgroundColor: barColor || 'var(--primary)',
        }}
      />
    </div>
  );
};
