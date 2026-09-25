// ==============================================================================
// TENPO BRAIN DUMP STORE (Zustand + Persist)
// Instantly capture fleeting thoughts (Ctrl/Cmd+J) to review later without losing flow.
// ==============================================================================

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { BrainDumpItem } from '../lib/types';

export type { BrainDumpItem };

interface BrainDumpStoreState {
  items: BrainDumpItem[];
  isOpen: boolean;

  openDrawer: () => void;
  closeDrawer: () => void;
  toggleDrawer: () => void;
  addItem: (content: string) => BrainDumpItem;
  deleteItem: (id: string) => void;
  clearAll: () => void;
}

export const useBrainDumpStore = create<BrainDumpStoreState>()(
  persist(
    (set) => ({
      items: [
        {
          id: 'dump_1',
          content: 'Remember to review database indexes before deploying to production',
          createdAt: new Date().toISOString(),
        },
      ],
      isOpen: false,

      openDrawer: () => set({ isOpen: true }),
      closeDrawer: () => set({ isOpen: false }),
      toggleDrawer: () => set((state) => ({ isOpen: !state.isOpen })),

      addItem: (content: string) => {
        const newItem: BrainDumpItem = {
          id: `dump_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
          content: content.trim(),
          createdAt: new Date().toISOString(),
        };
        set((state) => ({ items: [newItem, ...state.items] }));
        return newItem;
      },

      deleteItem: (id: string) =>
        set((state) => ({
          items: state.items.filter((item) => item.id !== id),
        })),

      clearAll: () => set({ items: [] }),
    }),
    {
      name: 'tenpo_braindump_state_v1',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
