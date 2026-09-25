'use client';

import React, { useState } from 'react';
import { Drawer } from '../ui/Drawer';
import { useSubjectStore, Subject } from '../../store/subjectStore';
import { useTaskStore, TaskItem } from '../../store/taskStore';
import { useTimerStore } from '../../store/timerStore';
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
} from 'lucide-react';

interface TodoDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenGoalPlanner: () => void;
}

export const TodoDrawer: React.FC<TodoDrawerProps> = ({ isOpen, onClose, onOpenGoalPlanner }) => {
  const { subjects, topics, addSubject, deleteSubject, toggleTopic, addTopic } = useSubjectStore();
  const { tasks, selectedTaskId, addTask, deleteTask, setSelectedTaskId } = useTaskStore();
  const { sessions, setFocusTitle, setActiveSubjectId, setActiveTaskId } = useTimerStore();

  const [activeTab, setActiveTab] = useState<'tasks' | 'subjects'>('tasks');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskSubjectId, setNewTaskSubjectId] = useState<string>('');
  const [newTaskPomodoros, setNewTaskPomodoros] = useState<number>(2);

  // New Subject form state
  const [newSubName, setNewSubName] = useState('');
  const [newSubColor, setNewSubColor] = useState('#6366f1');
  const [newSubGoalHours, setNewSubGoalHours] = useState(40);
  const [isAddingSubject, setIsAddingSubject] = useState(false);

  // Topic input state per subject
  const [newTopicNames, setNewTopicNames] = useState<Record<string, string>>({});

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
      Number(newTaskPomodoros) || 2
    );
    setNewTaskTitle('');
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
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('tasks')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                activeTab === 'tasks'
                  ? 'bg-white/20 text-white shadow-md'
                  : 'text-white/60 hover:text-white hover:bg-white/5'
              }`}
            >
              To-Do Tasks
            </button>
            <button
              onClick={() => setActiveTab('subjects')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                activeTab === 'subjects'
                  ? 'bg-white/20 text-white shadow-md'
                  : 'text-white/60 hover:text-white hover:bg-white/5'
              }`}
            >
              Subjects & Topics
            </button>
          </div>

          <button
            onClick={() => {
              onClose();
              onOpenGoalPlanner();
            }}
            className="flex items-center gap-1.5 text-xs text-indigo-300 hover:text-indigo-200 bg-indigo-500/10 hover:bg-indigo-500/20 px-2.5 py-1.5 rounded-xl border border-indigo-500/30 transition-all"
            title="Generate structured study plan using Gemini"
          >
            <Sparkles size={13} />
            <span>AI Syllabus</span>
          </button>
        </div>

        {/* --- TASKS VIEW --- */}
        {activeTab === 'tasks' && (
          <div className="flex flex-col gap-4">
            {/* Quick Add Task Form */}
            <form onSubmit={handleCreateTask} className="flex flex-col gap-2 p-3 rounded-2xl bg-white/[0.04] border border-white/10">
              <input
                type="text"
                placeholder="What are you working on next?"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white placeholder-white/40 outline-none focus:border-indigo-400"
              />
              <div className="flex items-center gap-2">
                <select
                  value={newTaskSubjectId}
                  onChange={(e) => setNewTaskSubjectId(e.target.value)}
                  className="flex-1 bg-[#161b22] text-xs text-white/80 border border-white/10 rounded-xl px-2.5 py-2 outline-none"
                >
                  <option value="">No Subject Tag</option>
                  {subjects.map((sub) => (
                    <option key={sub.id} value={sub.id}>
                      {sub.name}
                    </option>
                  ))}
                </select>

                <div className="flex items-center gap-1.5 bg-[#161b22] border border-white/10 rounded-xl px-2.5 py-1.5">
                  <Clock size={13} className="text-white/50" />
                  <span className="text-xs text-white/50">Est:</span>
                  <input
                    type="number"
                    min={1}
                    max={12}
                    value={newTaskPomodoros}
                    onChange={(e) => setNewTaskPomodoros(Number(e.target.value))}
                    className="w-10 bg-transparent text-xs text-white font-medium text-center outline-none"
                  />
                  <span className="text-xs text-white/50">🍅</span>
                </div>

                <button
                  type="submit"
                  disabled={!newTaskTitle.trim()}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white text-xs font-semibold rounded-xl shadow-lg transition-all"
                >
                  Add
                </button>
              </div>
            </form>

            {/* Tasks List */}
            <div className="flex flex-col gap-2">
              {tasks.length === 0 ? (
                <div className="py-8 text-center text-white/40 text-sm">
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
                      className={`group flex items-center justify-between p-3.5 rounded-2xl cursor-pointer transition-all duration-200 border ${
                        isSelected
                          ? 'bg-indigo-600/15 border-indigo-500/40 shadow-lg shadow-indigo-500/5'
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
                            isSelected ? 'text-indigo-400' : 'text-white/30 group-hover:text-white/60'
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
                                ? 'line-through text-white/40'
                                : isSelected
                                ? 'text-white'
                                : 'text-white/80'
                            }`}
                          >
                            {task.title}
                          </span>

                          <div className="flex items-center gap-2 mt-0.5">
                            {subject && (
                              <span
                                className="text-[10px] px-2 py-0.5 rounded-md font-medium"
                                style={{
                                  backgroundColor: `${subject.color}20`,
                                  color: subject.color,
                                }}
                              >
                                {subject.name}
                              </span>
                            )}
                            <span className="text-[11px] text-white/40">
                              {task.completedPomodoros} / {task.estimatedPomodoros} 🍅
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteTask(task.id);
                          }}
                          className="p-1.5 text-white/40 hover:text-rose-400 rounded-lg hover:bg-rose-500/10 transition-colors"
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
            {/* Add Subject Accordion */}
            {isAddingSubject ? (
              <form onSubmit={handleCreateSubject} className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 flex flex-col gap-3">
                <span className="text-xs font-semibold text-white/80">Add New Subject</span>
                <input
                  type="text"
                  placeholder="Subject Name (e.g. Distributed Systems)"
                  value={newSubName}
                  onChange={(e) => setNewSubName(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-white/40 outline-none focus:border-indigo-400"
                />
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-white/60">Color:</span>
                    <input
                      type="color"
                      value={newSubColor}
                      onChange={(e) => setNewSubColor(e.target.value)}
                      className="w-8 h-8 rounded-lg cursor-pointer bg-transparent border-0"
                    />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs text-white/60">Goal:</span>
                    <input
                      type="number"
                      min={5}
                      max={500}
                      value={newSubGoalHours}
                      onChange={(e) => setNewSubGoalHours(Number(e.target.value))}
                      className="w-16 bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-xs text-white text-center outline-none"
                    />
                    <span className="text-xs text-white/40">hrs</span>
                  </div>
                </div>
                <div className="flex items-center justify-end gap-2 mt-1">
                  <button
                    type="button"
                    onClick={() => setIsAddingSubject(false)}
                    className="px-3 py-1.5 text-xs text-white/60 hover:text-white rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg shadow-md"
                  >
                    Save Subject
                  </button>
                </div>
              </form>
            ) : (
              <button
                onClick={() => setIsAddingSubject(true)}
                className="flex items-center justify-center gap-2 p-3 rounded-2xl border border-dashed border-white/20 hover:border-white/40 text-white/70 hover:text-white text-xs font-semibold transition-all hover:bg-white/[0.02]"
              >
                <Plus size={15} />
                <span>Create New Subject</span>
              </button>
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
                        <span className="font-semibold text-sm text-white">{sub.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-white/50">
                          {progress.hoursLogged} / {sub.goalHours} hrs
                        </span>
                        <button
                          onClick={() => deleteSubject(sub.id)}
                          className="p-1 text-white/30 hover:text-rose-400 rounded-md transition-colors"
                          title="Delete subject"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>

                    {/* Derived Progress Bar */}
                    <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${progress.percentage}%`,
                          backgroundColor: sub.color,
                        }}
                      />
                    </div>

                    {/* Topic Checklist */}
                    <div className="flex flex-col gap-1.5 mt-1 pt-2 border-t border-white/5">
                      <span className="text-[11px] font-semibold text-white/50 uppercase tracking-wider">
                        Topic Checklist ({subjectTopics.filter((t) => t.completed).length}/
                        {subjectTopics.length})
                      </span>

                      {subjectTopics.map((topic) => (
                        <div
                          key={topic.id}
                          onClick={() => toggleTopic(topic.id)}
                          className="flex items-center justify-between py-1 px-2 rounded-lg hover:bg-white/5 cursor-pointer text-xs group"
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
                                topic.completed ? 'line-through text-white/30' : 'text-white/80'
                              }`}
                            >
                              {topic.name}
                            </span>
                          </div>
                          <span className="text-[10px] text-white/30">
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
                          className="flex-1 bg-white/5 border border-white/10 rounded-xl px-2.5 py-1.5 text-xs text-white placeholder-white/30 outline-none focus:border-indigo-400"
                        />
                        <button
                          onClick={() => handleAddTopicToSubject(sub.id)}
                          className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-medium"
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
