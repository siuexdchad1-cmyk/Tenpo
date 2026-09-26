// ==============================================================================
// TENPO CORE DOMAIN TYPES
// Pure domain types shared across lib and store with zero dependencies.
// ==============================================================================

export type TimerPhase = 'focus' | 'short_break' | 'long_break';
export type TimerMode = 'pomodoro' | 'flow' | 'custom';

export interface SessionLog {
  id: string;
  subjectId: string | null;
  taskId: string | null;
  mode: TimerMode;
  durationSec: number;
  startedAt: string; // ISO String
  completed: boolean;
}

export interface Topic {
  id: string;
  subjectId: string;
  name: string;
  completed: boolean;
  note?: string;
  estimatedHours: number;
}

export interface Subject {
  id: string;
  name: string;
  color: string;
  goalHours: number;
  createdAt: string;
}

export interface TaskItem {
  id: string;
  title: string;
  subjectId: string | null;
  estimatedPomodoros: number;
  completedPomodoros: number;
  status: 'todo' | 'in_progress' | 'completed';
  createdAt: string;
  plannedDate?: string; // 'YYYY-MM-DD'
  isCommitted?: boolean; // explicitly committed as planned goal
  evaluatedForPenalty?: boolean; // whether penalty check has run for this task
}

export interface BrainDumpItem {
  id: string;
  content: string;
  createdAt: string;
}
