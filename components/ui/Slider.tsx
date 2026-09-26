'use client';

import React, { useRef } from 'react';

interface SliderProps {
  value: number;
  min?: number;
  max?: number;
  step?: number;
  onChange: (value: number) => void;
  className?: string;
  ariaLabel?: string;
  disabled?: boolean;
}

export const Slider: React.FC<SliderProps> = ({
  value,
  min = 0,
  max = 1,
  step = 0.01,
  onChange,
  className = '',
  ariaLabel = 'Slider',
  disabled = false,
}) => {
  const percentage = Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100));

  return (
    <div className={`relative flex items-center select-none touch-none w-full h-7 ${className}`}>
      {/* Track */}
      <div className="relative w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
        {/* Active Fill with Ember Gold gradient */}
        <div
          className="h-full bg-gradient-to-r from-amber-500 to-primary rounded-full transition-[width] duration-75 ease-out"
          style={{ width: `${percentage}%` }}
        />
      </div>

      {/* Real Input with styled overlay for native accessibility and touch responsiveness */}
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        aria-label={ariaLabel}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed z-10"
      />

      {/* Accessible visual Thumb positioned at active percentage */}
      <div
        className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-primary border-2 border-[#0c1017] shadow-md pointer-events-none transition-[transform,box-shadow] duration-150 ease-spring"
        style={{ left: `${percentage}%` }}
      />
    </div>
  );
};
