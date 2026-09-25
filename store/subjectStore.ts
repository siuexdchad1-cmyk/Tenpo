// ==============================================================================
// TENPO SUBJECT STORE (Zustand + Persist)
// Progress bars are strictly DERIVED from session logs, never stored redundantly.
// ==============================================================================

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { Subject, Topic } from '../lib/types';

export type { Subject, Topic };

interface SubjectStoreState {
  subjects: Subject[];
  topics: Topic[];

  // Subject Actions
  addSubject: (name: string, color: string, goalHours?: number) => Subject;
  updateSubject: (id: string, updates: Partial<Subject>) => void;
  deleteSubject: (id: string) => void;
  setSubjects: (subjects: Subject[]) => void;

  // Topic Actions
  addTopic: (subjectId: string, name: string, estimatedHours?: number) => Topic;
  toggleTopic: (topicId: string) => void;
  updateTopic: (topicId: string, updates: Partial<Topic>) => void;
  deleteTopic: (topicId: string) => void;
  addBulkTopics: (subjectId: string, newTopics: { name: string; estimatedHours: number }[]) => void;
  setTopics: (topics: Topic[]) => void;
}

const DEFAULT_SUBJECTS: Subject[] = [
  {
    id: 'sub_default_1',
    name: 'Computer Science & AI',
    color: '#6366f1',
    goalHours: 50,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'sub_default_2',
    name: 'Mathematics & Algorithms',
    color: '#06b6d4',
    goalHours: 40,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'sub_default_3',
    name: 'System Design & Deep Work',
    color: '#10b981',
    goalHours: 35,
    createdAt: new Date().toISOString(),
  },
];

const DEFAULT_TOPICS: Topic[] = [
  {
    id: 'top_1',
    subjectId: 'sub_default_1',
    name: 'Next.js App Router Architecture',
    completed: true,
    estimatedHours: 6,
  },
  {
    id: 'top_2',
    subjectId: 'sub_default_1',
    name: 'Web Audio API Synth Engine',
    completed: true,
    estimatedHours: 8,
  },
  {
    id: 'top_3',
    subjectId: 'sub_default_1',
    name: 'Zustand & Local-First Sync Engine',
    completed: false,
    estimatedHours: 5,
  },
  {
    id: 'top_4',
    subjectId: 'sub_default_2',
    name: 'Graph Traversal & Dynamic Programming',
    completed: false,
    estimatedHours: 12,
  },
];

export const useSubjectStore = create<SubjectStoreState>()(
  persist(
    (set) => ({
      subjects: DEFAULT_SUBJECTS,
      topics: DEFAULT_TOPICS,

      addSubject: (name, color, goalHours = 50) => {
        const newSubject: Subject = {
          id: `sub_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
          name,
          color,
          goalHours,
          createdAt: new Date().toISOString(),
        };
        set((state) => ({ subjects: [...state.subjects, newSubject] }));
        return newSubject;
      },

      updateSubject: (id, updates) =>
        set((state) => ({
          subjects: state.subjects.map((s) => (s.id === id ? { ...s, ...updates } : s)),
        })),

      deleteSubject: (id) =>
        set((state) => ({
          subjects: state.subjects.filter((s) => s.id !== id),
          topics: state.topics.filter((t) => t.subjectId !== id),
        })),

      setSubjects: (subjects) => set({ subjects }),

      addTopic: (subjectId, name, estimatedHours = 4) => {
        const newTopic: Topic = {
          id: `top_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
          subjectId,
          name,
          completed: false,
          estimatedHours,
        };
        set((state) => ({ topics: [...state.topics, newTopic] }));
        return newTopic;
      },

      toggleTopic: (topicId) =>
        set((state) => ({
          topics: state.topics.map((t) =>
            t.id === topicId ? { ...t, completed: !t.completed } : t
          ),
        })),

      updateTopic: (topicId, updates) =>
        set((state) => ({
          topics: state.topics.map((t) => (t.id === topicId ? { ...t, ...updates } : t)),
        })),

      deleteTopic: (topicId) =>
        set((state) => ({
          topics: state.topics.filter((t) => t.id !== topicId),
        })),

      addBulkTopics: (subjectId, newTopics) => {
        const created: Topic[] = newTopics.map((t) => ({
          id: `top_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
          subjectId,
          name: t.name,
          completed: false,
          estimatedHours: t.estimatedHours,
        }));
        set((state) => ({ topics: [...state.topics, ...created] }));
      },

      setTopics: (topics) => set({ topics }),
    }),
    {
      name: 'tenpo_subjects_state_v1',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
