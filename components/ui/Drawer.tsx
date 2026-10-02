import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title: React.ReactNode;
  children: React.ReactNode;
  side?: 'left' | 'right' | 'bottom';
  width?: string;
}

export const Drawer: React.FC<DrawerProps> = ({
  isOpen,
  onClose,
  title,
  children,
  side = 'left',
  width = 'max-w-md',
}) => {
  const drawerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    const previousActiveElement = document.activeElement as HTMLElement | null;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
        return;
      }

      if (e.key === 'Tab' && drawerRef.current) {
        const focusable = drawerRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    const timer = setTimeout(() => {
      drawerRef.current?.focus();
    }, 50);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', handleKeyDown);
      previousActiveElement?.focus();
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sideStyles = {
    left: 'left-0 top-0 bottom-0 animate-slide-left border-r border-white/10',
    right: 'right-0 top-0 bottom-0 animate-slide-right border-l border-white/10',
    bottom: 'bottom-0 left-0 right-0 max-h-[85vh] rounded-t-3xl animate-scale-up border-t border-white/10',
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-title"
      className="fixed inset-0 z-50 overflow-hidden"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/65 backdrop-blur-sm transition-opacity duration-250 animate-fade-in"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Slide-out Sheet Panel */}
      <aside
        ref={drawerRef}
        tabIndex={-1}
        className={`fixed ${sideStyles[side]} w-full max-w-full sm:${width} bg-[#0c1017]/96 backdrop-blur-2xl p-4 sm:p-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl shadow-black/80 flex flex-col z-10 text-foreground outline-none`}
      >
        <div className="flex items-center justify-between pb-3 sm:pb-4 mb-3 sm:mb-4 border-b border-white/[0.08]">
          <div id="drawer-title" className="font-bold text-base sm:text-lg text-foreground/95 tracking-wide leading-none truncate pr-2">
            {title}
          </div>
          <button
            onClick={onClose}
            className="h-10 w-10 min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-full text-foreground/60 hover:text-foreground hover:bg-white/[0.08] active:scale-95 transition-[transform,background-color,color] duration-fast ease-spring outline-none focus-visible:ring-2 focus-visible:ring-ring shrink-0"
            aria-label="Close drawer"
          >
            <X size={18} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto overscroll-contain pr-1">{children}</div>
      </aside>
    </div>
  );
};
