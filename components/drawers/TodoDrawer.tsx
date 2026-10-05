'use client';

import React, { useState } from 'react';
import { Drawer } from '../ui/Drawer';
import { Progress } from '../ui/Progress';
import { useSubjectStore, Subject } from '../../store/subjectStore';
import { useTaskStore, TaskItem } from '../../store/taskStore';
import { useTimerStore } from '../../store/timerStore';
import { useSubscriptionStore } from '../../store/subscriptionStore';
import {
  CheckCircle2,
  Circle,
  Plus,
  Trash2,
  BookOpen,
  Target,
  Clock,
  Sparkles,
  Check,
  AlertTriangle,
  Timer,
} from 'lucide-react';

interface TodoDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenGoalPlanner: () => void;
  onOpenUpgrade?: () => void;
}

export const TodoDrawer: React.FC<TodoDrawerProps> = ({
  isOpen,
  onClose,
  onOpenGoalPlanner,
  onOpenUpgrade,
}) => {
  const { subjects, topics, addSubject, deleteSubject, toggleTopic, addTopic } = useSubjectStore();
  const {
    tasks,
    selectedTaskId,
    addTask,
    deleteTask,
    setSelectedTaskId,
    toggleTaskCommitment,
  } = useTaskStore();
  const { sessions, setFocusTitle, setActiveSubjectId, setActiveTaskId } = useTimerStore();
  const { isPro } = useSubscriptionStore();

  const [activeTab, setActiveTab] = useState<'tasks' | 'subjects'>('tasks');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskSubjectId, setNewTaskSubjectId] = useState<string>('');
  const [newTaskPomodoros, setNewTaskPomodoros] = useState<number>(2);
  const [newIsCommitted, setNewIsCommitted] = useState<boolean>(false);

  // New Subject form state
  const [newSubName, setNewSubName] = useState('');
  const [newSubColor, setNewSubColor] = useState('#eab308');
  const [newSubGoalHours, setNewSubGoalHours] = useState(40);
  const [isAddingSubject, setIsAddingSubject] = useState(false);

  // Topic input state per subject
  const [newTopicNames, setNewTopicNames] = useState<Record<string, string>>({});

  const handleAITap = () => {
    onClose();
    if (isPro) {
      onOpenGoalPlanner();
    } else {
      if (onOpenUpgrade) {
        onOpenUpgrade();
      } else {
        onOpenGoalPlanner();
      }
    }
  };

  // DERIVED Progress calculation from session logs (never redundant)
  const getSubjectProgress = (subjectId: string, goalHours: number) => {
    const totalSec = sessions
      .filter((s) => s.subjectId === subjectId)
      .reduce((acc, curr) => acc + curr.durationSec, 0);

    const totalHours = totalSec / 3600;
    const percentage = Math.min(100, Math.round((totalHours / Math.max(1, goalHours)) * 100));
    return {
      hoursLogged: Number(totalHours.toFixed(1)),
      percentage,
    };
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    const task = addTask(
      newTaskTitle.trim(),
      newTaskSubjectId || null,
      Number(newTaskPomodoros) || 2,
      newIsCommitted
    );
    setNewTaskTitle('');
    setNewIsCommitted(false);
    // Automatically select newly created task
    handleSelectTask(task);
  };

  const handleSelectTask = (task: TaskItem) => {
    setSelectedTaskId(task.id);
    setActiveTaskId(task.id);
    setActiveSubjectId(task.subjectId);
    setFocusTitle(task.title);
  };

  const handleCreateSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubName.trim()) return;
    addSubject(newSubName.trim(), newSubColor, Number(newSubGoalHours) || 40);
    setNewSubName('');
    setIsAddingSubject(false);
  };

  const handleAddTopicToSubject = (subjectId: string) => {
    const name = newTopicNames[subjectId]?.trim();
    if (!name) return;
    addTopic(subjectId, name);
    setNewTopicNames({ ...newTopicNames, [subjectId]: '' });
  };

  return (
    <Drawer isOpen={isOpen} onClose={onClose} title="Study Workspace & Tasks" side="left" width="max-w-lg">
      <div className="flex flex-col gap-5">
        {/* Sub-navigation tabs */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('tasks')}
              className={`min-h-[36px] px-3.5 py-1.5 rounded-xl text-xs font-medium active:scale-[0.96] transition-[transform,background-color,color] duration-150 ease-spring outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                activeTab === 'tasks'
                  ? 'bg-white/20 text-foreground shadow-md'
                  : 'text-foreground/60 hover:text-foreground hover:bg-white/5'
              }`}
            >
              To-Do Tasks
            </button>
            <button
              onClick={() => setActiveTab('subjects')}
              className={`min-h-[36px] px-3.5 py-1.5 rounded-xl text-xs font-medium active:scale-[0.96] transition-[transform,background-color,color] duration-150 ease-spring outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                activeTab === 'subjects'
                  ? 'bg-white/20 text-foreground shadow-md'
                  : 'text-foreground/60 hover:text-foreground hover:bg-white/5'
              }`}
            >
              Subjects & Topics
            </button>
          </div>

          <button
            onClick={handleAITap}
            className="min-h-[36px] flex items-center gap-1.5 text-xs text-primary hover:text-primary-hover bg-primary/10 hover:bg-primary/20 px-3 py-1.5 rounded-xl border border-primary/30 active:scale-[0.96] transition-[transform,background-color,color] duration-150 ease-spring outline-none focus-visible:ring-2 focus-visible:ring-ring font-medium"
            title="Generate structured study plan using Gemini"
          >
            <Sparkles size={13} />
            <span>AI Syllabus</span>
            {!isPro && (
              <span className="text-[9px] px-1 py-0.2 rounded bg-primary/20 text-primary font-bold">
                PRO
              </span>
            )}
          </button>
        </div>

        {/* --- TASKS VIEW --- */}
        {activeTab === 'tasks' && (
          <div className="flex flex-col gap-4">
            {/* Quick Add Task Form */}
            <form onSubmit={handleCreateTask} className="flex flex-col gap-2.5 p-3.5 rounded-2xl bg-white/[0.04] border border-white/10 shadow-md">
              <input
                type="text"
                placeholder="What are you working on next?"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-foreground placeholder-foreground/40 outline-none focus:border-primary/50"
              />
              <div className="flex items-center gap-2">
                <select
                  value={newTaskSubjectId}
                  onChange={(e) => setNewTaskSubjectId(e.target.value)}
                  className="flex-1 bg-[#161b22] text-xs text-foreground/80 border border-white/10 rounded-xl px-2.5 py-2 outline-none focus:border-primary/50"
                >
                  <option value="">No Subject Tag</option>
                  {subjects.map((sub) => (
                    <option key={sub.id} value={sub.id}>
                      {sub.name}
                    </option>
                  ))}
                </select>

                <div className="flex items-center gap-1.5 bg-[#161b22] border border-white/10 rounded-xl px-2.5 py-1.5">
                  <Clock size={13} className="text-foreground/50" />
                  <span className="text-xs text-foreground/50">Est:</span>
                  <input
                    type="number"
                    min={1}
                    max={12}
                    value={newTaskPomodoros}
                    onChange={(e) => setNewTaskPomodoros(Number(e.target.value))}
                    className="w-10 bg-transparent text-xs text-foreground font-medium text-center outline-none tabular-nums"
                  />
                  <span className="text-[11px] text-foreground/50 font-medium">sessions</span>
                </div>

                <button
                  type="submit"
                  disabled={!newTaskTitle.trim()}
                  className="min-h-[36px] px-4 py-2 bg-primary hover:bg-primary-hover active:scale-[0.96] disabled:opacity-40 text-primary-foreground text-xs font-medium rounded-xl shadow-lg transition-[transform,background-color] duration-150 ease-spring"
                >
                  Add
                </button>
              </div>

              {/* Day Commitment Checkbox */}
              <div className="flex items-center justify-between pt-1 border-t border-white/5">
                <label className="flex items-center gap-2 cursor-pointer select-none text-xs text-foreground/70 hover:text-foreground">
                  <input
                    type="checkbox"
                    checked={newIsCommitted}
                    onChange={(e) => setNewIsCommitted(e.target.checked)}
                    className="rounded border-white/20 text-primary focus:ring-0 focus:ring-offset-0 bg-white/5"
                  />
                  <span className="flex items-center gap-1">
                    <Target size={13} className="text-amber-400" />
                    <span>Commit for today (explicit goal, -25 pts if missed)</span>
                  </span>
                </label>
              </div>
            </form>

            {/* Tasks List */}
            <div className="flex flex-col gap-2">
              {tasks.length === 0 ? (
                <div className="py-8 text-center text-foreground/40 text-sm font-light">
                  No tasks added yet. Add one above to start tracking!
                </div>
              ) : (
                tasks.map((task) => {
                  const isSelected = selectedTaskId === task.id;
                  const subject = subjects.find((s) => s.id === task.subjectId);

                  return (
                    <div
                      key={task.id}
                      onClick={() => handleSelectTask(task)}
                      className={`group flex items-center justify-between p-3.5 rounded-2xl cursor-pointer active:scale-[0.98] transition-[transform,background-color,border-color] duration-150 ease-spring border ${
                        isSelected
                          ? 'bg-primary/10 border-primary/40 shadow-lg shadow-primary/5'
                          : 'bg-white/[0.03] hover:bg-white/[0.07] border-white/10'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSelectTask(task);
                          }}
                          className={`p-1 rounded-lg transition-colors ${
                            isSelected ? 'text-primary' : 'text-foreground/30 group-hover:text-foreground/60'
                          }`}
                        >
                          {task.status === 'completed' ? (
                            <CheckCircle2 size={18} className="text-emerald-400" />
                          ) : (
                            <Circle size={18} />
                          )}
                        </button>

                        <div className="flex flex-col min-w-0">
                          <span
                            className={`text-sm truncate font-medium ${
                              task.status === 'completed'
                                ? 'line-through text-foreground/40'
                                : isSelected
                                ? 'text-foreground'
                                : 'text-foreground/80'
                            }`}
                          >
                            {task.title}
                          </span>

                          <div className="flex items-center gap-2 mt-0.5">
                            {subject && (
                              <span
                                className="text-[10px] px-2 py-0.5 rounded-md font-semibold"
                                style={{
                                  backgroundColor: `${subject.color}20`,
                                  color: subject.color,
                                }}
                              >
                                {subject.name}
                              </span>
                            )}
                            <span className="inline-flex items-center gap-1 text-[11px] text-foreground/45 tabular-nums">
                              <Timer size={11} className="text-primary/70" />
                              <span>{task.completedPomodoros} / {task.estimatedPomodoros}</span>
                            </span>

                            {task.isCommitted && (
                              <span className="flex items-center gap-1 text-[10px] font-semibold text-amber-300 bg-amber-500/15 border border-amber-500/30 px-1.5 py-0.2 rounded-md">
                                <Target size={11} className="text-amber-400" />
                                <span>Committed</span>
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {/* Commitment toggle button */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleTaskCommitment(task.id);
                          }}
                          className={`h-8 px-2 rounded-lg text-[11px] font-medium flex items-center gap-1 active:scale-[0.96] transition-all ${
                            task.isCommitted
                              ? 'text-amber-400 bg-amber-500/10 hover:bg-amber-500/20'
                              : 'text-foreground/40 hover:text-foreground/80 hover:bg-white/5 opacity-0 group-hover:opacity-100'
                          }`}
                          title={
                            task.isCommitted
                              ? 'Committed for today (-25 pts if broken). Click to cancel.'
                              : 'Commit as today\'s target'
                          }
                        >
                          <Target size={13} />
                          <span className="hidden sm:inline">
                            {task.isCommitted ? 'Committed' : 'Commit'}
                          </span>
                        </button>

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteTask(task.id);
                          }}
                          className="h-8 w-8 min-h-[32px] min-w-[32px] inline-flex items-center justify-center text-foreground/40 hover:text-rose-400 rounded-lg hover:bg-rose-500/10 active:scale-[0.96] transition-[transform,color,background-color] duration-150 ease-spring opacity-0 group-hover:opacity-100"
                          title="Delete task"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* --- SUBJECTS & TOPICS VIEW --- */}
        {activeTab === 'subjects' && (
          <div className="flex flex-col gap-5">
            {/* Add Subject Accordion & Secondary AI Planner Entry */}
            {isAddingSubject ? (
              <form onSubmit={handleCreateSubject} className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 flex flex-col gap-3 shadow-md">
                <span className="text-xs font-semibold text-foreground/80">Add New Subject</span>
                <input
                  type="text"
                  placeholder="Subject Name (e.g. Distributed Systems)"
                  value={newSubName}
                  onChange={(e) => setNewSubName(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-foreground placeholder-foreground/40 outline-none focus:border-primary/50"
                />
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-foreground/60">Color:</span>
                    <input
                      type="color"
                      value={newSubColor}
                      onChange={(e) => setNewSubColor(e.target.value)}
                      className="w-8 h-8 rounded-lg cursor-pointer bg-transparent border-0"
                    />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs text-foreground/60">Goal:</span>
                    <input
                      type="number"
                      min={5}
                      max={500}
                      value={newSubGoalHours}
                      onChange={(e) => setNewSubGoalHours(Number(e.target.value))}
                      className="w-16 bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-xs text-foreground text-center outline-none tabular-nums"
                    />
                    <span className="text-xs text-foreground/40">hrs</span>
                  </div>
                </div>
                <div className="flex items-center justify-end gap-2 mt-1">
                  <button
                    type="button"
                    onClick={() => setIsAddingSubject(false)}
                    className="min-h-[32px] px-3 py-1.5 text-xs text-foreground/60 hover:text-foreground rounded-lg active:scale-[0.96] transition-transform"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="min-h-[32px] px-4 py-1.5 text-xs font-bold bg-primary hover:bg-primary-hover active:scale-[0.96] text-primary-foreground rounded-xl shadow-md transition-[transform,background-color] duration-150 ease-spring"
                  >
                    Save Subject
                  </button>
                </div>
              </form>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsAddingSubject(true)}
                  className="flex-1 min-h-[44px] flex items-center justify-center gap-2 p-3 rounded-2xl border border-dashed border-white/20 hover:border-white/40 text-foreground/70 hover:text-foreground text-xs font-semibold active:scale-[0.96] transition-[transform,border-color,background-color] duration-150 ease-spring hover:bg-white/[0.02]"
                >
                  <Plus size={15} />
                  <span>Create New Subject</span>
                </button>

                {/* Secondary AI Planner Entry inside Subject creation flow */}
                <button
                  onClick={handleAITap}
                  className="min-h-[44px] flex items-center gap-1.5 px-4 rounded-2xl border border-primary/30 hover:border-primary/50 bg-primary/10 hover:bg-primary/20 text-primary text-xs font-semibold active:scale-[0.96] transition-all"
                  title="Generate syllabus automatically with Gemini"
                >
                  <Sparkles size={14} />
                  <span>Plan with AI</span>
                </button>
              </div>
            )}

            {/* Subjects List */}
            <div className="flex flex-col gap-4">
              {subjects.map((sub) => {
                const progress = getSubjectProgress(sub.id, sub.goalHours);
                const subjectTopics = topics.filter((t) => t.subjectId === sub.id);

                return (
                  <div
                    key={sub.id}
                    className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 flex flex-col gap-3 shadow-md"
                  >
                    {/* Header */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-3.5 h-3.5 rounded-full"
                          style={{ backgroundColor: sub.color }}
                        />
                        <span className="font-semibold text-sm text-foreground">{sub.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-foreground/50 tabular-nums">
                          {progress.hoursLogged} / {sub.goalHours} hrs
                        </span>
                        <button
                          onClick={() => deleteSubject(sub.id)}
                          className="p-1 text-foreground/30 hover:text-rose-400 rounded-md transition-colors"
                          title="Delete subject"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>

                    {/* Derived Progress Bar using Progress primitive */}
                    <Progress value={progress.percentage} max={100} barColor={sub.color} className="h-2" />

                    {/* Topic Checklist */}
                    <div className="flex flex-col gap-1.5 mt-1 pt-2 border-t border-white/5">
                      <span className="text-[11px] font-semibold text-foreground/50 uppercase tracking-wider tabular-nums">
                        Topic Checklist ({subjectTopics.filter((t) => t.completed).length}/
                        {subjectTopics.length})
                      </span>

                      {subjectTopics.map((topic) => (
                        <div
                          key={topic.id}
                          onClick={() => toggleTopic(topic.id)}
                          className="flex items-center justify-between py-1.5 px-2 rounded-xl hover:bg-white/5 cursor-pointer text-xs group active:scale-[0.98] transition-transform"
                        >
                          <div className="flex items-center gap-2">
                            <span
                              className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${
                                topic.completed
                                  ? 'bg-emerald-500 border-emerald-400 text-black'
                                  : 'border-white/30 group-hover:border-white/60'
                              }`}
                            >
                              {topic.completed && <Check size={11} strokeWidth={3} />}
                            </span>
                            <span
                              className={`${
                                topic.completed ? 'line-through text-foreground/30' : 'text-foreground/85'
                              }`}
                            >
                              {topic.name}
                            </span>
                          </div>
                          <span className="text-[10px] text-foreground/40 tabular-nums">
                            ~{topic.estimatedHours}h
                          </span>
                        </div>
                      ))}

                      {/* Add Topic Input */}
                      <div className="flex items-center gap-2 mt-2">
                        <input
                          type="text"
                          placeholder="Add topic (e.g. Memory Layout)..."
                          value={newTopicNames[sub.id] || ''}
                          onChange={(e) =>
                            setNewTopicNames({ ...newTopicNames, [sub.id]: e.target.value })
                          }
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleAddTopicToSubject(sub.id);
                          }}
                          className="flex-1 bg-white/5 border border-white/10 rounded-xl px-2.5 py-1.5 text-xs text-foreground placeholder-foreground/30 outline-none focus:border-primary/50"
                        />
                        <button
                          onClick={() => handleAddTopicToSubject(sub.id)}
                          className="min-h-[32px] px-3 py-1.5 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] active:scale-[0.96] text-foreground text-xs font-semibold transition-[transform,background-color] duration-150 ease-spring"
                        >
                          Add
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </Drawer>
  );
};
