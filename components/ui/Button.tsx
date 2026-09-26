import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'glass' | 'primary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg' | 'icon';
  children: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'glass',
  size = 'md',
  className = '',
  children,
  ...props
}) => {
  const sizeStyles = {
    sm: 'min-h-[36px] px-3.5 py-1.5 text-xs rounded-xl gap-1.5 font-medium',
    md: 'min-h-[40px] px-4 py-2 text-sm rounded-xl gap-2 font-medium',
    lg: 'min-h-[48px] px-6 py-3 text-base rounded-2xl gap-2.5 font-medium',
    icon: 'h-10 w-10 p-2.5 rounded-xl aspect-square',
  };

  const variantStyles = {
    glass:
      'bg-white/[0.07] hover:bg-white/[0.13] active:bg-white/[0.18] text-foreground/90 hover:text-foreground border border-white/10 backdrop-blur-xl shadow-lg',
    primary:
      'bg-primary hover:bg-primary-hover text-primary-foreground font-medium shadow-lg shadow-primary/20 border border-primary/30',
    ghost:
      'bg-transparent hover:bg-white/[0.08] active:bg-white/[0.12] text-foreground/70 hover:text-foreground border border-transparent',
    danger:
      'bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/25',
  };

  return (
    <button
      className={`inline-flex items-center justify-center select-none cursor-pointer outline-none transition-[transform,background-color,border-color,box-shadow,opacity] duration-150 ease-spring active:scale-[0.96] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-40 disabled:cursor-not-allowed ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};
