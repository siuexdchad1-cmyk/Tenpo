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
    surface: 'bg-black/45 backdrop-blur-2xl border border-white/[0.09] shadow-2xl',
    subtle: 'bg-white/[0.03] backdrop-blur-md border border-white/[0.06]',
    glow: 'bg-black/50 backdrop-blur-2xl border border-primary/30 shadow-[0_0_25px_var(--primary-muted)]',
  };

  return (
    <div
      className={`rounded-2xl transition-[background-color,border-color,box-shadow] duration-200 ease-spring ${variantStyles[variant]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
