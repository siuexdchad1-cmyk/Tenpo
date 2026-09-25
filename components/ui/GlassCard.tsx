import React from 'react';

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  variant?: 'surface' | 'subtle' | 'glow';
}

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  className = '',
  variant = 'surface',
  ...props
}) => {
  const variantStyles = {
    surface: 'bg-black/40 backdrop-blur-xl border border-white/10 shadow-2xl',
    subtle: 'bg-white/[0.04] backdrop-blur-md border border-white/[0.08]',
    glow: 'bg-black/50 backdrop-blur-2xl border border-indigo-500/30 shadow-[0_0_25px_rgba(99,102,241,0.15)]',
  };

  return (
    <div
      className={`rounded-2xl transition-all duration-300 ${variantStyles[variant]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
