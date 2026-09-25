import React, { useEffect } from 'react';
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
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sideAnimations = {
    left: 'left-0 top-0 bottom-0 animate-fade-in',
    right: 'right-0 top-0 bottom-0 animate-fade-in',
    bottom: 'bottom-0 left-0 right-0 max-h-[85vh] rounded-t-3xl animate-scale-up',
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300"
        onClick={onClose}
      />

      {/* Slide-out Container */}
      <aside
        className={`fixed ${sideAnimations[side]} w-full ${width} bg-[#0c1017]/95 border-r border-white/10 p-6 shadow-2xl flex flex-col z-10 text-white`}
      >
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-white/10">
          <div className="font-semibold text-lg text-white/90">{title}</div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-white/60 hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Close drawer"
          >
            <X size={18} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto pr-1">{children}</div>
      </aside>
    </div>
  );
};
