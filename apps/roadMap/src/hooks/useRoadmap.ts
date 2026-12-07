import { useState, useEffect, useMemo, useCallback } from 'react';
import { storage } from "@/lib/storage";
import { Goal, Horizon, Task, Subtask, Note } from '@/types/roadmap';
import { StorageService } from '@/services/storage';

export function useRoadmap() {
    const [goals, setGoals] = useState<Goal[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);


    const [selectedHorizon, setSelectedHorizon] = useState<Horizon>('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [expandedGoalId, setExpandedGoalId] = useState<string | null>(null);
    const [activeGoalIndex, setActiveGoalIndex] = useState<number>(-1);



    // Фильтрация и сортировка по дате
    const filteredGoals = useMemo(() => {
        return goals
            .filter((goal) => {
                const matchesHorizon = (() => {
        if (selectedHorizon === 'all') return true;
        
        const now = new Date();
        now.setHours(0, 0, 0, 0);
        
        const target = new Date(goal.targetDate);
        target.setHours(0, 0, 0, 0);
        
        // Разница в днях от сегодня до дедлайна
        const diffDays = Math.round((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

        switch (selectedHorizon) {
          case 'week':
            // До 10-14 дней (текущая неделя и ближайшие дни)
            return diffDays <= 14;
          case 'month':
            // Ближайшие ~2 месяца (до 60 дней, чтобы захватывать цели следующего месяца)
            return diffDays <= 60;
          case 'year':
            // До 365 дней вперед
            return diffDays <= 365;
          case 'life':
            return diffDays > 365 || goal.horizon === 'life';
          default:
            return true;
        }
      })();
                if (!matchesHorizon) return false;

                if (!searchQuery.trim()) return true;
                const q = searchQuery.toLowerCase();

                const matchTitle = goal.title.toLowerCase().includes(q);
                const matchDesc = goal.description.toLowerCase().includes(q);
                const matchCategory = goal.category.toLowerCase().includes(q);
                const matchTasks = goal.tasks.some(
                    (t) => t.title.toLowerCase().includes(q) || t.subtasks.some((st) => st.title.toLowerCase().includes(q))
                );
                const matchNotes = goal.notes.some((n) => n.text.toLowerCase().includes(q));

                return matchTitle || matchDesc || matchCategory || matchTasks || matchNotes;
            })
            .sort((a, b) => new Date(a.targetDate).getTime() - new Date(b.targetDate).getTime());
    }, [goals, selectedHorizon, searchQuery]);

    // Переключение аккордеона
    const toggleGoal = useCallback((id: string) => {
        setExpandedGoalId((prev) => (prev === id ? null : id));
    }, []);

    const collapseAll = useCallback(() => {
        setExpandedGoalId(null);
    }, []);

    // Добавление цели
    const addGoal = useCallback((newGoal: Goal) => {
        setGoals((prev) => [...prev, newGoal]);
        setExpandedGoalId(newGoal.id);
    }, []);

    // Удаление цели
    const deleteGoal = useCallback((id: string) => {
        setGoals((prev) => prev.filter((g) => g.id !== id));
        setExpandedGoalId((prev) => (prev === id ? null : prev));
    }, []);

    // Обновление полей цели
    const updateGoalField = useCallback(<K extends keyof Goal>(goalId: string, field: K, value: Goal[K]) => {
        setGoals((prev) =>
            prev.map((g) => (g.id === goalId ? { ...g, [field]: value } : g))
        );
    }, []);

    // Управление задачами
    const toggleTask = useCallback((goalId: string, taskId: string) => {
        setGoals((prev) =>
            prev.map((g) => {
                if (g.id !== goalId) return g;
                const updatedTasks = g.tasks.map((t) => {
                    if (t.id !== taskId) return t;
                    const nextCompleted = !t.completed;
                    return {
                        ...t,
                        completed: nextCompleted,
                        subtasks: t.subtasks.map((st) => ({ ...st, completed: nextCompleted })),
                    };
                });
                const allCompleted = updatedTasks.length > 0 && updatedTasks.every((t) => t.completed);
                return { ...g, tasks: updatedTasks, completed: allCompleted };
            })
        );
    }, []);

    const addTask = useCallback((goalId: string, title: string) => {
        if (!title.trim()) return;
        const newTask: Task = {
            id: `task-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
            title: title.trim(),
            completed: false,
            subtasks: [],
        };
        setGoals((prev) =>
            prev.map((g) => (g.id === goalId ? { ...g, tasks: [...g.tasks, newTask], completed: false } : g))
        );
    }, []);

    const updateTaskTitle = useCallback((goalId: string, taskId: string, newTitle: string) => {
        setGoals((prev) =>
            prev.map((g) => {
                if (g.id !== goalId) return g;
                return {
                    ...g,
                    tasks: g.tasks.map((t) => (t.id === taskId ? { ...t, title: newTitle } : t)),
                };
            })
        );
    }, []);

    const deleteTask = useCallback((goalId: string, taskId: string) => {
        setGoals((prev) =>
            prev.map((g) => {
                if (g.id !== goalId) return g;
                const updatedTasks = g.tasks.filter((t) => t.id !== taskId);
                return { ...g, tasks: updatedTasks };
            })
        );
    }, []);

    // Управление подзадачами
    const toggleSubtask = useCallback((goalId: string, taskId: string, subtaskId: string) => {
        setGoals((prev) =>
            prev.map((g) => {
                if (g.id !== goalId) return g;
                const updatedTasks = g.tasks.map((t) => {
                    if (t.id !== taskId) return t;
                    const updatedSubtasks = t.subtasks.map((st) =>
                        st.id === subtaskId ? { ...st, completed: !st.completed } : st
                    );
                    const allSubCompleted = updatedSubtasks.every((st) => st.completed);
                    return { ...t, subtasks: updatedSubtasks, completed: allSubCompleted };
                });
                const allCompleted = updatedTasks.length > 0 && updatedTasks.every((t) => t.completed);
                return { ...g, tasks: updatedTasks, completed: allCompleted };
            })
        );
    }, []);

    const addSubtask = useCallback((goalId: string, taskId: string, title: string) => {
        if (!title.trim()) return;
        const newSubtask: Subtask = {
            id: `subtask-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
            title: title.trim(),
            completed: false,
        };
        setGoals((prev) =>
            prev.map((g) => {
                if (g.id !== goalId) return g;
                return {
                    ...g,
                    tasks: g.tasks.map((t) =>
                        t.id === taskId ? { ...t, subtasks: [...t.subtasks, newSubtask], completed: false } : t
                    ),
                    completed: false,
                };
            })
        );
    }, []);

    const updateSubtaskTitle = useCallback((goalId: string, taskId: string, subtaskId: string, title: string) => {
        setGoals((prev) =>
            prev.map((g) => {
                if (g.id !== goalId) return g;
                return {
                    ...g,
                    tasks: g.tasks.map((t) => {
                        if (t.id !== taskId) return t;
                        return {
                            ...t,
                            subtasks: t.subtasks.map((st) => (st.id === subtaskId ? { ...st, title } : st)),
                        };
                    }),
                };
            })
        );
    }, []);

    const deleteSubtask = useCallback((goalId: string, taskId: string, subtaskId: string) => {
        setGoals((prev) =>
            prev.map((g) => {
                if (g.id !== goalId) return g;
                return {
                    ...g,
                    tasks: g.tasks.map((t) =>
                        t.id === taskId ? { ...t, subtasks: t.subtasks.filter((st) => st.id !== subtaskId) } : t
                    ),
                };
            })
        );
    }, []);

    // Управление заметками
    const addNote = useCallback((goalId: string, text: string) => {
        if (!text.trim()) return;
        const now = new Date();
        const formattedDate = `${now.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })}, ${now.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}`;
        const newNote: Note = {
            id: `note-${Date.now()}`,
            text: text.trim(),
            createdAt: formattedDate,
        };
        setGoals((prev) =>
            prev.map((g) => (g.id === goalId ? { ...g, notes: [newNote, ...g.notes] } : g))
        );
    }, []);

    const updateNote = useCallback((goalId: string, noteId: string, text: string) => {
        setGoals((prev) =>
            prev.map((g) => {
                if (g.id !== goalId) return g;
                return {
                    ...g,
                    notes: g.notes.map((n) => (n.id === noteId ? { ...n, text } : n)),
                };
            })
        );
    }, []);

    const deleteNote = useCallback((goalId: string, noteId: string) => {
        setGoals((prev) =>
            prev.map((g) => (g.id === goalId ? { ...g, notes: g.notes.filter((n) => n.id !== noteId) } : g))
        );
    }, []);

    // Экспорт, импорт, сброс
    const exportData = useCallback(() => {
        StorageService.exportJSON(goals);
    }, [goals]);

    const importData = useCallback((jsonString: string): boolean => {
        const validated = storage.validateImport(jsonString);
        if (!validated) return false;
        setGoals(validated as Goal[]);
        return true;
    }, []);

    const resetData = useCallback(() => {
        const initial = StorageService.resetGoals();
        setGoals(initial);
        setExpandedGoalId(null);
    }, []);

    
  // Асинхронная загрузка с умной миграцией
  useEffect(() => {
    storage.load<Goal[]>('roadmap_goals', []).then(data => {
      if (data && data.length > 0) {
        setGoals(data);
      } else {
        // Если новая база пуста, подтягиваем данные из старого localStorage
        const old = localStorage.getItem('life-roadmap-goals');
        if (old) {
          try {
            setGoals(JSON.parse(old));
          } catch (e) {}
        }
      }
      setIsLoaded(true);
    });
  }, []);

  // Двойное сохранение для 100% надежности
    // Двойное сохранение для 100% надежности с защитой от переполнения квоты
  useEffect(() => {
    if (isLoaded) {
      storage.save('roadmap_goals', goals);
      try {
        localStorage.setItem('life-roadmap-goals', JSON.stringify(goals));
      } catch (e) {
        console.warn('[LocalStorage Quota Exceeded/Blocked]: fallback skip', e);
      }
    }
  }, [goals, isLoaded]);

  return {
    isLoaded,
        goals: filteredGoals,
        rawGoalsCount: goals.length,
        selectedHorizon,
        setSelectedHorizon,
        searchQuery,
        setSearchQuery,
        expandedGoalId,
        activeGoalIndex,
        setActiveGoalIndex,
        toggleGoal,
        collapseAll,
        addGoal,
        deleteGoal,
        updateGoalField,
        toggleTask,
        addTask,
        updateTaskTitle,
        deleteTask,
        toggleSubtask,
        addSubtask,
        updateSubtaskTitle,
        deleteSubtask,
        addNote,
        updateNote,
        deleteNote,
        exportData,
        importData,
        resetData,
    };
}