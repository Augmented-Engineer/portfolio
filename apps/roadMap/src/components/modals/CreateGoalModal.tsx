import React, { useState, useEffect } from "react";
import { Goal, Horizon, Task, CategoryItem } from '@/types/roadmap';
import { X, Plus, Trash2, CornerDownRight } from 'lucide-react';
import { CustomSelect } from '@/components/ui/CustomSelect';

interface CreateGoalModalProps {
  isOpen: boolean;
  onClose: () => void;
  categories: CategoryItem[];
  goals: Goal[];
  onAddGoal: (goal: Goal) => void;
}

export const CreateGoalModal: React.FC<CreateGoalModalProps> = ({
                                                                  isOpen,
                                                                  onClose,
                                                                  categories,
                                                                  goals,
                                                                  onAddGoal,
                                                                }) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<string>(() => categories[0]?.name || 'Личное');
  const [horizon, setHorizon] = useState<Exclude<Horizon, 'all'>>('month');
  const [difficulty, setDifficulty] = useState<'none' | 'easy' | 'medium' | 'hard'>('none');
  const [afterGoalId, setAfterGoalId] = useState<string>('none');
  const [dateMode, setDateMode] = useState<'month' | 'exact'>('month');
  const [monthVal, setMonthVal] = useState(() => new Date().toISOString().slice(0, 7));
  const [startDate, setStartDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [targetDate, setTargetDate] = useState(() => {
    const d = new Date();
    d.setMonth(d.getMonth() + 1);
    return d.toISOString().split('T')[0];
  });

  const [tasks, setTasks] = useState<{ title: string; subtasks: string[] }[]>([]);
  const [taskInput, setTaskInput] = useState('');
  const [subtaskInputs, setSubtaskInputs] = useState<Record<number, string>>({});

  // Автоматический пересчет дат при выборе предыдущей вехи
  useEffect(() => {
    if (!isOpen) return;
    if (afterGoalId !== 'none') {
      const prev = goals.find((g) => g.id === afterGoalId);
      if (prev && prev.targetDate) {
        const nextDay = new Date(prev.targetDate);
        nextDay.setDate(nextDay.getDate() + 1);

        const target = new Date(nextDay);
        if (horizon === 'week') target.setDate(target.getDate() + 7);
        else if (horizon === 'month') target.setMonth(target.getMonth() + 1);
        else if (horizon === 'year') target.setFullYear(target.getFullYear() + 1);
        else if (horizon === 'life') target.setFullYear(target.getFullYear() + 5);

        setDateMode('exact');
        setStartDate(nextDay.toISOString().split('T')[0]);
        setTargetDate(target.toISOString().split('T')[0]);
      }
    }
  }, [afterGoalId, horizon, goals, isOpen]);

  // Дефолтный пересчет дат по горизонту (если ручной режим)
  useEffect(() => {
    if (!isOpen || afterGoalId !== 'none') return;
    const today = new Date();
    const target = new Date(today);

    if (horizon === 'week') {
      target.setDate(today.getDate() + 7);
      setDateMode('exact');
    } else if (horizon === 'month') {
      setDateMode('month');
      setMonthVal(today.toISOString().slice(0, 7));
    } else if (horizon === 'year') {
      target.setFullYear(today.getFullYear() + 1);
      setDateMode('exact');
    } else if (horizon === 'life') {
      target.setFullYear(today.getFullYear() + 5);
      setDateMode('exact');
    }

    setStartDate(today.toISOString().split('T')[0]);
    setTargetDate(target.toISOString().split('T')[0]);
  }, [horizon, isOpen, afterGoalId]);

  if (!isOpen) return null;

  const handleAddTask = () => {
    if (!taskInput.trim()) return;
    setTasks((prev) => [...prev, { title: taskInput.trim(), subtasks: [] }]);
    setTaskInput('');
  };

  const handleAddSubtask = (taskIndex: number) => {
    const val = subtaskInputs[taskIndex]?.trim();
    if (!val) return;
    setTasks((prev) =>
        prev.map((t, idx) =>
            idx === taskIndex ? { ...t, subtasks: [...t.subtasks, val] } : t
        )
    );
    setSubtaskInputs((prev) => ({ ...prev, [taskIndex]: '' }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    let finalStart = startDate;
    let finalTarget = targetDate;
    if (dateMode === 'month') {
      finalStart = `${monthVal}-01`;
      const [y, m] = monthVal.split('-');
      const lastDay = new Date(parseInt(y, 10), parseInt(m, 10), 0).getDate();
      finalTarget = `${monthVal}-${String(lastDay).padStart(2, '0')}`;
    }

    const formattedTasks: Task[] = tasks.map((t, tIdx) => ({
      id: `task-${Date.now()}-${tIdx}`,
      title: t.title,
      completed: false,
      subtasks: t.subtasks.map((st, stIdx) => ({
        id: `st-${Date.now()}-${tIdx}-${stIdx}`,
        title: st,
        completed: false,
      })),
    }));

    const newGoal: Goal = {
      id: `goal-${Date.now()}`,
      title: title.trim(),
      description: description.trim(),
      category: category || categories[0]?.name || 'Личное',
      horizon,
      difficulty,
      startDate: finalStart,
      targetDate: finalTarget,
      completed: false,
      tasks: formattedTasks,
      notes: [],
    };

    onAddGoal(newGoal);
    onClose();
  };

  return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-sm animate-backdrop-in">
        <div className="w-full max-w-lg rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto animate-modal-in will-change-transform">
          <div className="flex items-center justify-between pb-3 border-b border-neutral-100 dark:border-neutral-800">
            <h2 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">
              Новая веха на карте
            </h2>
            <button
                type="button"
                onClick={onClose}
                className="p-1 rounded-lg text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-mono text-neutral-500">Название цели</label>
              <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Например: Запустить беговой челлендж"
                  className="w-full text-xs bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-lg p-2.5 outline-none focus:border-neutral-400 text-neutral-900 dark:text-neutral-100"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-mono text-neutral-500">Краткое описание</label>
              <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={2}
                  placeholder="Контекст и критерии успеха..."
                  className="w-full text-xs bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-lg p-2 outline-none focus:border-neutral-400 text-neutral-900 dark:text-neutral-100"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-mono text-neutral-500">Категория</label>
                <CustomSelect
                    value={category}
                    onChange={setCategory}
                    options={categories.map((c) => ({
                      value: c.name,
                      label: c.name,
                      dotClass: c.color.replace('text-', 'bg-'),
                    }))}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-mono text-neutral-500">Горизонт</label>
                <CustomSelect
                    value={horizon}
                    onChange={(val) => setHorizon(val as Exclude<Horizon, 'all'>)}
                    options={[
                      { value: 'week', label: 'Неделя' },
                      { value: 'month', label: 'Месяц' },
                      { value: 'year', label: 'Год' },
                      { value: 'life', label: '5 лет+' },
                    ]}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-mono text-neutral-500">Сложность</label>
                <CustomSelect
                    value={difficulty}
                    onChange={(val) => setDifficulty(val as 'none' | 'easy' | 'medium' | 'hard')}
                    options={[
                      { value: 'none', label: 'Обычная' },
                      { value: 'easy', label: 'Легкая', dotClass: 'bg-emerald-500' },
                      { value: 'medium', label: 'Средняя', dotClass: 'bg-amber-500' },
                      { value: 'hard', label: 'Сложная', dotClass: 'bg-rose-500' },
                    ]}
                />
              </div>
            </div>

            {/* Привязка к предыдущей цели */}
            {goals && goals.length > 0 && (
                <div className="space-y-1">
                  <label className="text-xs font-mono text-neutral-500">Начать после вехи (опционально)</label>
                  <CustomSelect
                      value={afterGoalId}
                      onChange={setAfterGoalId}
                      options={[
                        { value: 'none', label: 'Не связывать (настроить вручную)' },
                        ...goals.map((g) => ({
                          value: g.id,
                          label: `${g.title} (до ${g.targetDate})`,
                        })),
                      ]}
                  />
                </div>
            )}

            {/* Сроки реализации */}
            <div className="space-y-2 bg-neutral-50/50 dark:bg-neutral-800/20 p-3 rounded-xl border border-neutral-100 dark:border-neutral-800">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <label className="text-xs font-mono text-neutral-500">Сроки реализации</label>
                <div className="flex bg-neutral-200/50 dark:bg-neutral-800 p-0.5 rounded-lg w-full sm:w-auto">
                  <button
                      type="button"
                      onClick={() => setDateMode('month')}
                      className={`flex-1 sm:flex-none px-3 py-1 text-[11px] font-medium rounded-md transition-colors ${
                          dateMode === 'month'
                              ? 'bg-white dark:bg-neutral-700 shadow-sm text-neutral-900 dark:text-white'
                              : 'text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300'
                      }`}
                  >
                    По месяцу
                  </button>
                  <button
                      type="button"
                      onClick={() => setDateMode('exact')}
                      className={`flex-1 sm:flex-none px-3 py-1 text-[11px] font-medium rounded-md transition-colors ${
                          dateMode === 'exact'
                              ? 'bg-white dark:bg-neutral-700 shadow-sm text-neutral-900 dark:text-white'
                              : 'text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300'
                      }`}
                  >
                    Точные даты
                  </button>
                </div>
              </div>

              {dateMode === 'month' ? (
                  <input
                      type="month"
                      required
                      value={monthVal}
                      onChange={(e) => setMonthVal(e.target.value)}
                      onClick={(e) => (e.target as HTMLInputElement).showPicker?.()}
                      className="w-full text-xs bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 rounded-lg p-2.5 outline-none focus:border-neutral-400 text-neutral-900 dark:text-neutral-100 [color-scheme:light] dark:[color-scheme:dark] cursor-pointer"
                  />
              ) : (
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                    <input
                        type="date"
                        required
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        onClick={(e) => (e.target as HTMLInputElement).showPicker?.()}
                        className="w-full text-xs bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 rounded-lg p-2.5 outline-none focus:border-neutral-400 text-neutral-900 dark:text-neutral-100 [color-scheme:light] dark:[color-scheme:dark] cursor-pointer"
                    />
                    <span className="hidden sm:inline text-neutral-400 text-center">-</span>
                    <input
                        type="date"
                        required
                        value={targetDate}
                        onChange={(e) => setTargetDate(e.target.value)}
                        onClick={(e) => (e.target as HTMLInputElement).showPicker?.()}
                        className="w-full text-xs bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 rounded-lg p-2.5 outline-none focus:border-neutral-400 text-neutral-900 dark:text-neutral-100 [color-scheme:light] dark:[color-scheme:dark] cursor-pointer"
                    />
                  </div>
              )}
            </div>

            {/* Задачи и подзадачи */}
            <div className="space-y-2 pt-2 border-t border-neutral-100 dark:border-neutral-800">
              <label className="text-xs font-mono text-neutral-500">Шаги реализации</label>
              <div className="flex gap-2">
                <input
                    type="text"
                    value={taskInput}
                    onChange={(e) => setTaskInput(e.target.value)}
                    placeholder="Добавить задачу..."
                    className="flex-1 text-xs bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-lg px-2.5 py-1.5 outline-none text-neutral-900 dark:text-neutral-100"
                />
                <button
                    type="button"
                    onClick={handleAddTask}
                    className="px-2.5 py-1.5 bg-neutral-200 dark:bg-neutral-800 hover:bg-neutral-300 dark:hover:bg-neutral-700 transition-colors rounded-lg text-xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              {tasks.length > 0 && (
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {tasks.map((t, idx) => (
                        <div
                            key={idx}
                            className="p-2.5 rounded-lg border border-neutral-200 dark:border-neutral-800 text-xs space-y-2 bg-neutral-50/50 dark:bg-neutral-800/40"
                        >
                          <div className="flex items-center justify-between">
                      <span className="font-medium text-neutral-800 dark:text-neutral-200 break-all whitespace-normal">
                        {t.title}
                      </span>
                            <button
                                type="button"
                                onClick={() => setTasks((prev) => prev.filter((_, i) => i !== idx))}
                                className="text-neutral-400 hover:text-rose-500 shrink-0 ml-2"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          {t.subtasks.length > 0 && (
                              <div className="space-y-1 pl-3 border-l border-neutral-200 dark:border-neutral-700">
                                {t.subtasks.map((st, stIdx) => (
                                    <div
                                        key={stIdx}
                                        className="text-neutral-600 dark:text-neutral-400 text-[11px] break-all whitespace-normal"
                                    >
                                      • {st}
                                    </div>
                                ))}
                              </div>
                          )}

                          <div className="flex items-center gap-1.5 pl-2">
                            <CornerDownRight className="w-3 h-3 text-neutral-400 shrink-0" />
                            <input
                                type="text"
                                value={subtaskInputs[idx] || ''}
                                onChange={(e) =>
                                    setSubtaskInputs((prev) => ({ ...prev, [idx]: e.target.value }))
                                }
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    e.preventDefault();
                                    handleAddSubtask(idx);
                                  }
                                }}
                                placeholder="Подзадача..."
                                className="flex-1 text-[11px] bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 rounded px-2 py-1 outline-none text-neutral-800 dark:text-neutral-200"
                            />
                            <button
                                type="button"
                                onClick={() => handleAddSubtask(idx)}
                                className="p-1 rounded bg-neutral-200 dark:bg-neutral-700 text-neutral-700 dark:text-neutral-300"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                    ))}
                  </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-neutral-100 dark:border-neutral-800">
              <button
                  type="button"
                  onClick={onClose}
                  className="px-3 py-1.5 text-xs text-neutral-500 hover:text-neutral-700 rounded-lg"
              >
                Отмена
              </button>
              <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-mono font-medium rounded-lg bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 hover:opacity-90 transition-opacity"
              >
                Создать веху
              </button>
            </div>
          </form>
        </div>
      </div>
  );
};