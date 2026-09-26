// ==============================================================================
// TENPO TASK / TO-DO STORE (Zustand + Persist)
// Tagged to subjects, pomodoro estimates, explicit day commitments.
// ==============================================================================

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { TaskItem } from '../lib/types';

export type { TaskItem };

interface TaskStoreState {
  tasks: TaskItem[];
  selectedTaskId: string | null;

  addTask: (
    title: string,
    subjectId?: string | null,
    estimatedPomodoros?: number,
    isCommitted?: boolean,
    plannedDate?: string
  ) => TaskItem;
  updateTask: (id: string, updates: Partial<TaskItem>) => void;
  deleteTask: (id: string) => void;
  setSelectedTaskId: (id: string | null) => void;
  incrementTaskPomodoro: (id: string) => void;
  toggleTaskCommitment: (id: string, dateStr?: string) => void;
  markCommitmentsEvaluated: (taskIds: string[]) => void;
  getBrokenCommitments: (
    beforeDateStr: string
  ) => { taskId: string; title: string; date: string }[];
  setTasks: (tasks: TaskItem[]) => void;
}

const getTodayString = (): string => new Date().toISOString().split('T')[0];

const DEFAULT_TASKS: TaskItem[] = [
  {
    id: 'task_default_1',
    title: 'Implement Web Audio API Noise Generator',
    subjectId: 'sub_default_1',
    estimatedPomodoros: 3,
    completedPomodoros: 2,
    status: 'in_progress',
    createdAt: new Date().toISOString(),
    isCommitted: false,
  },
  {
    id: 'task_default_2',
    title: 'Solve LeetCode Hard Graph problems',
    subjectId: 'sub_default_2',
    estimatedPomodoros: 4,
    completedPomodoros: 1,
    status: 'todo',
    createdAt: new Date().toISOString(),
    isCommitted: false,
  },
];

export const useTaskStore = create<TaskStoreState>()(
  persist(
    (set, get) => ({
      tasks: DEFAULT_TASKS,
      selectedTaskId: 'task_default_1',

      addTask: (
        title,
        subjectId = null,
        estimatedPomodoros = 2,
        isCommitted = false,
        plannedDate = getTodayString()
      ) => {
        const newTask: TaskItem = {
          id: `task_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
          title,
          subjectId,
          estimatedPomodoros: Math.max(1, estimatedPomodoros),
          completedPomodoros: 0,
          status: 'todo',
          createdAt: new Date().toISOString(),
          isCommitted,
          plannedDate: isCommitted ? plannedDate : undefined,
          evaluatedForPenalty: false,
        };
        set((state) => ({ tasks: [newTask, ...state.tasks] }));
        return newTask;
      },

      updateTask: (id, updates) =>
        set((state) => ({
          tasks: state.tasks.map((t) => (t.id === id ? { ...t, ...updates } : t)),
        })),

      deleteTask: (id) =>
        set((state) => ({
          tasks: state.tasks.filter((t) => t.id !== id),
          selectedTaskId: state.selectedTaskId === id ? null : state.selectedTaskId,
        })),

      setSelectedTaskId: (selectedTaskId) => set({ selectedTaskId }),

      incrementTaskPomodoro: (id) =>
        set((state) => ({
          tasks: state.tasks.map((t) => {
            if (t.id === id) {
              const completed = t.completedPomodoros + 1;
              const status = completed >= t.estimatedPomodoros ? 'completed' : 'in_progress';
              return { ...t, completedPomodoros: completed, status };
            }
            return t;
          }),
        })),

      toggleTaskCommitment: (id, dateStr = getTodayString()) =>
        set((state) => ({
          tasks: state.tasks.map((t) => {
            if (t.id === id) {
              const willCommit = !t.isCommitted;
              return {
                ...t,
                isCommitted: willCommit,
                plannedDate: willCommit ? dateStr : undefined,
                evaluatedForPenalty: false,
              };
            }
            return t;
          }),
        })),

      getBrokenCommitments: (beforeDateStr) => {
        const { tasks } = get();
        // A commitment is broken if planned for a date prior to today, was committed,
        // was not completed, and has not yet been penalized
        return tasks
          .filter(
            (t) =>
              t.isCommitted &&
              t.plannedDate &&
              t.plannedDate < beforeDateStr &&
              t.status !== 'completed' &&
              !t.evaluatedForPenalty
          )
          .map((t) => ({
            taskId: t.id,
            title: t.title,
            date: t.plannedDate!,
          }));
      },

      markCommitmentsEvaluated: (taskIds) => {
        if (!taskIds || taskIds.length === 0) return;
        set((state) => ({
          tasks: state.tasks.map((t) =>
            taskIds.includes(t.id) ? { ...t, evaluatedForPenalty: true } : t
          ),
        }));
      },

      setTasks: (tasks) => set({ tasks }),
    }),
    {
      name: 'tenpo_tasks_state_v1',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
