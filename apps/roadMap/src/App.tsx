import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { useRoadmap } from '@/hooks/useRoadmap';
import { useKeyboardNav } from '@/hooks/useKeyboardNav';
import { useScrollSpy } from '@/hooks/useScrollSpy';
import { StorageService } from '@/services/storage';
import { Category, Horizon, CategoryItem } from '@/types/roadmap';
import { DEFAULT_CATEGORIES } from '@/constants/initialData';

import { Header } from '@/components/layout/Header';
import { CategoryFilterBar } from '@/components/layout/CategoryFilterBar';
import { RightScrubber } from '@/components/layout/RightScrubber';
import { RoadmapSpine } from '@/components/timeline/RoadmapSpine';
import { NowIndicator } from '@/components/timeline/NowIndicator';
import { GoalItemContainer } from '@/components/timeline/GoalItemContainer';
import { CreateGoalModal } from '@/components/modals/CreateGoalModal';
import { HotkeysModal } from '@/components/modals/HotkeysModal';
import { ManageCategoriesModal } from '@/components/modals/ManageCategoriesModal';
import { BarChart3, Target, CheckCircle2, Layers } from 'lucide-react';

const getPeriodLabel = (dateStr: string) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  const months = [
    'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
    'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
  ];
  return `${months[date.getMonth()]} ${date.getFullYear()}`;
};


const HORIZONS: { id: Horizon; label: string; sub: string }[] = [
  { id: 'all', label: 'Все горизонты', sub: '∞' },
  { id: 'week', label: 'Неделя', sub: '7д' },
  { id: 'month', label: 'Месяц', sub: '30д' },
  { id: 'year', label: 'Год', sub: '365д' },
  { id: 'life', label: 'Жизнь / 5 лет', sub: '5л+' },
];

const CAT_STORAGE_KEY = 'life_roadmap_categories_v4';

export const App: React.FC = () => {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => StorageService.getTheme());
    const [showGrid, setShowGrid] = useState<boolean>(() => {
    const saved = localStorage.getItem('life-roadmap-show-grid');
    return saved !== null ? saved === 'true' : true;
  });

      const toggleGrid = () => {
    setShowGrid(prev => {
      const updated = !prev;
      localStorage.setItem('life-roadmap-show-grid', String(updated));
      return updated;
    });
  };

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isHotkeysModalOpen, setIsHotkeysModalOpen] = useState(false);
  const [isCategoriesModalOpen, setIsCategoriesModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<Category | 'Все'>('Все');

  const [categories, setCategories] = useState<CategoryItem[]>(() => {
    try {
      const saved = localStorage.getItem(CAT_STORAGE_KEY);
      return saved ? JSON.parse(saved) : DEFAULT_CATEGORIES;
    } catch {
      return DEFAULT_CATEGORIES;
    }
  });

  useEffect(() => {
    localStorage.setItem(CAT_STORAGE_KEY, JSON.stringify(categories));
  }, [categories]);

  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    StorageService.saveTheme(theme);
  }, [theme]);

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  const roadmap = useRoadmap();

  const displayGoals = useMemo(() => {
    if (selectedCategory === 'Все') return roadmap.goals;
    return roadmap.goals.filter(g => g.category === selectedCategory);
  }, [roadmap.goals, selectedCategory]);

  const { activeGoalId, setActiveGoalId, isAtTop, scrollPercentage, lockScrollSpy, unlockScrollSpy } = useScrollSpy(displayGoals);

  useKeyboardNav({
    goals: displayGoals,
    activeGoalIndex: roadmap.activeGoalIndex,
    setActiveGoalIndex: roadmap.setActiveGoalIndex,
    expandedGoalId: roadmap.expandedGoalId,
    toggleGoal: roadmap.toggleGoal,
    collapseAll: roadmap.collapseAll,
    onOpenCreateModal: () => setIsCreateModalOpen(true),
    onOpenHotkeysModal: () => setIsHotkeysModalOpen(true),
    onFocusSearch: () => searchInputRef.current?.focus(),
    isModalOpen: isCreateModalOpen || isHotkeysModalOpen || isCategoriesModalOpen,
  });

  // Плавная математическая интерполяция скролла (easeInOutCubic) без резких рывков браузера
  const smoothScrollTo = useCallback((targetY: number, duration = 750) => {
    const startY = window.scrollY;
    const diff = targetY - startY;
    if (Math.abs(diff) < 5) return;

    let startTime: number | null = null;
    const easeInOutCubic = (t: number) =>
      t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

    const step = (currentTime: number) => {
      if (!startTime) startTime = currentTime;
      const progress = Math.min((currentTime - startTime) / duration, 1);
      const ease = easeInOutCubic(progress);

      window.scrollTo(0, startY + diff * ease);

      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    };

    window.requestAnimationFrame(step);
  }, []);

  const scrollToTop = useCallback(() => {
    smoothScrollTo(0, 600);
  }, [smoothScrollTo]);

  // При клике на дату: центрируем экран и СРАЗУ РАСКРЫВАЕМ веху
    // Точный скролл к выбранной цели
  const scrollToGoal = useCallback((goalId: string) => {
    lockScrollSpy();
    setActiveGoalId(goalId);
    roadmap.toggleGoal(goalId);

    // Ждем один тик рендера React, находим элемент и скроллим ровно к нему
    requestAnimationFrame(() => {
      const el = document.getElementById(`goal-${goalId}`);
      if (!el) {
        unlockScrollSpy();
        return;
      }

      const headerOffset = 120;
      const elementPosition = el.getBoundingClientRect().top + window.scrollY;
      const offsetPosition = Math.max(0, elementPosition - headerOffset);

      smoothScrollTo(offsetPosition, 650);

      setTimeout(() => {
        unlockScrollSpy();
      }, 700);
    });
  }, [lockScrollSpy, unlockScrollSpy, setActiveGoalId, roadmap, smoothScrollTo]);

  const handleAddCategory = (newCat: CategoryItem) => {
    setCategories(prev => [...prev, newCat]);
  };

  const handleDeleteCategory = (catId: string) => {
    const target = categories.find(c => c.id === catId);
    if (!target) return;
    setCategories(prev => prev.filter(c => c.id !== catId));
    if (selectedCategory === target.name) setSelectedCategory('Все');
  };

  const handleUpdateCategory = (oldName: string, updated: CategoryItem) => {
    setCategories(prev => prev.map(c => c.id === updated.id ? updated : c));
    if (oldName !== updated.name) {
      roadmap.goals.forEach(g => {
        if (g.category === oldName) {
          roadmap.updateGoalField(g.id, 'category', updated.name);
        }
      });
      if (selectedCategory === oldName) {
        setSelectedCategory(updated.name);
      }
    }
  };

    // Двусторонняя синхронизация: выбор задачи в основном списке подсвечивает ее в скруббере
  const handleToggleGoalFromList = useCallback((goalId: string) => {
    const isOpening = roadmap.expandedGoalId !== goalId;
    roadmap.toggleGoal(goalId);

    if (isOpening) {
      setActiveGoalId(goalId);

      // Если карточка открывается слишком близко к краям экрана, мягко центрируем
      requestAnimationFrame(() => {
        const el = document.getElementById(`goal-${goalId}`);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top < 100 || rect.top > window.innerHeight - 200) {
            const headerOffset = 120;
            const targetY = Math.max(0, rect.top + window.scrollY - headerOffset);
            smoothScrollTo(targetY, 500);
          }
        }
      });
    }
  }, [roadmap, setActiveGoalId, smoothScrollTo]);

  const completedCount = displayGoals.filter(g => g.completed).length;
  const activeCount = displayGoals.length - completedCount;
  const globalProgress = displayGoals.length > 0 ? Math.round((completedCount / displayGoals.length) * 100) : 0;
  if (!roadmap.isLoaded) {
      return (
      <div className="min-h-screen bg-white dark:bg-neutral-950 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4 animate-pulse">
          <div className="w-8 h-8 rounded-full border-2 border-neutral-300 dark:border-neutral-700 border-t-neutral-900 dark:border-t-neutral-100 animate-spin" />
          <p className="text-xs font-medium text-neutral-500">Загрузка данных...</p>
        </div>
      </div>
    );
  }


  return (
    <div className={`min-h-screen ${showGrid ? (theme === 'dark' ? 'bg-grid-pattern-dark' : 'bg-grid-pattern-light') : (theme === 'dark' ? 'bg-neutral-950' : 'bg-white')}`}>
      <Header
        searchQuery={roadmap.searchQuery}
        onSearchChange={roadmap.setSearchQuery}
        theme={theme}
        onToggleTheme={toggleTheme}
        showGrid={showGrid}
        onToggleGrid={toggleGrid}
        onOpenCreateModal={() => setIsCreateModalOpen(true)}
        onOpenHotkeysModal={() => setIsHotkeysModalOpen(true)}
        onOpenCategoriesModal={() => setIsCategoriesModalOpen(true)}
        onExport={roadmap.exportData}
        onImport={roadmap.importData}
        onReset={roadmap.resetData}
        searchRef={searchInputRef}
      />

      <main className="max-w-6xl mx-auto px-4 sm:px-8 py-8 relative">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white/90 dark:bg-neutral-900/90 backdrop-blur-sm rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5 shadow-sm">
            <div className="flex justify-between items-start mb-4">
              <span className="text-[10px] font-mono tracking-wider text-neutral-500 uppercase">Общий прогресс</span>
              <BarChart3 className="w-4 h-4 text-neutral-400" />
            </div>
            <div className="flex items-end gap-2 mb-3">
              <span className="text-3xl font-semibold text-neutral-900 dark:text-neutral-100 leading-none">{globalProgress}%</span>
              <span className="text-xs text-neutral-400 mb-1">вех</span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-neutral-100 dark:bg-neutral-800 overflow-hidden">
              <div className="h-full bg-neutral-900 dark:bg-neutral-100 rounded-full transition-all duration-700 ease-spring will-change-[width] gpu-accelerate" style={{ width: `${globalProgress}%` }} />
            </div>
          </div>
          <div className="bg-white/90 dark:bg-neutral-900/90 backdrop-blur-sm rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5 shadow-sm">
             <div className="flex justify-between items-start mb-4">
              <span className="text-[10px] font-mono tracking-wider text-neutral-500 uppercase">В фокусе</span>
              <Target className="w-4 h-4 text-neutral-400" />
            </div>
            <div className="text-3xl font-semibold text-neutral-900 dark:text-neutral-100 mb-1 leading-none">{activeCount}</div>
            <div className="text-xs text-neutral-400">активных целей</div>
          </div>
          <div className="bg-white/90 dark:bg-neutral-900/90 backdrop-blur-sm rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5 shadow-sm">
             <div className="flex justify-between items-start mb-4">
              <span className="text-[10px] font-mono tracking-wider text-neutral-500 uppercase">Достигнуто</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            </div>
            <div className="text-3xl font-semibold text-neutral-900 dark:text-neutral-100 mb-1 leading-none">{completedCount}</div>
            <div className="text-xs text-neutral-400">закрытых вех</div>
          </div>
          <div className="bg-white/90 dark:bg-neutral-900/90 backdrop-blur-sm rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5 shadow-sm">
             <div className="flex justify-between items-start mb-4">
              <span className="text-[10px] font-mono tracking-wider text-neutral-500 uppercase">Масштаб</span>
              <Layers className="w-4 h-4 text-neutral-400" />
            </div>
            <div className="text-3xl font-semibold text-neutral-900 dark:text-neutral-100 mb-1 leading-none">{displayGoals.length}</div>
            <div className="text-xs text-neutral-400">ориентиров</div>
          </div>
        </div>

        {/* Панель фильтров горизонтов и категорий */}
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 mb-8 pb-5 border-b border-neutral-200/60 dark:border-neutral-800/60">
          <div className="min-w-0 w-full xl:w-auto overflow-x-auto no-scrollbar overscroll-x-contain">
            <nav className="flex w-max min-w-full xl:min-w-0 items-center gap-1 bg-white/90 dark:bg-neutral-900/90 backdrop-blur-sm border border-neutral-200 dark:border-neutral-800 p-1 rounded-xl text-xs font-mono shadow-sm">
              {HORIZONS.map((h) => (
                <button
                  key={h.id}
                  onClick={() => roadmap.setSelectedHorizon(h.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all whitespace-nowrap ${
                    roadmap.selectedHorizon === h.id
                      ? 'bg-neutral-100 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 font-medium'
                      : 'text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-300'
                  }`}
                >
                  <span>{h.label}</span>
                  <span className={`text-[10px] ${roadmap.selectedHorizon === h.id ? 'text-neutral-500' : 'text-neutral-400'}`}>{h.sub}</span>
                </button>
              ))}
            </nav>
          </div>

          <CategoryFilterBar
            categories={categories}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
          />
        </div>

        <div className="relative">
          <RoadmapSpine />
          <NowIndicator onScrollToTop={scrollToTop} />

          <div className="space-y-6">
            {displayGoals.length === 0 ? (
              <div className="pl-14 py-12 text-sm text-neutral-400 font-mono">
                Нет вех по выбранным фильтрам.
              </div>
            ) : (
              displayGoals.map((goal, idx) => {
                const isExpanded = roadmap.expandedGoalId === goal.id;
                const currentPeriod = getPeriodLabel(goal.targetDate);
                const prevPeriod = idx > 0 ? getPeriodLabel(displayGoals[idx - 1].targetDate) : null;
                const showDivider = currentPeriod !== prevPeriod;
                const isFocusActive = roadmap.activeGoalIndex === idx;

                return (
                  <React.Fragment key={goal.id}>
                    {showDivider && (
                      <div className="relative pl-14 py-2.5 flex items-center gap-3 select-none">
                        <div className="absolute left-4 -translate-x-1/2 w-2 h-2 rounded-full bg-neutral-400 dark:bg-neutral-500 ring-4 ring-neutral-50 dark:ring-neutral-950" />
                        <span className="text-[11px] font-mono font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md text-neutral-600 dark:text-neutral-400 bg-neutral-200/70 dark:bg-neutral-800/80 border border-neutral-300/40 dark:border-neutral-700/50">
                          {currentPeriod}
                        </span>
                        <div className="flex-1 h-px bg-neutral-200 dark:bg-neutral-800" />
                      </div>
                    )}
                    <GoalItemContainer
                    goal={goal}
                    idx={idx}
                    isExpanded={isExpanded}
                    isFocusActive={isFocusActive}
                    categories={categories}
                    onToggleGoal={handleToggleGoalFromList}
                    onDeleteGoal={roadmap.deleteGoal}
                    onUpdateGoalField={roadmap.updateGoalField}
                    onToggleTask={roadmap.toggleTask}
                    onAddTask={roadmap.addTask}
                    onUpdateTaskTitle={roadmap.updateTaskTitle}
                    onDeleteTask={roadmap.deleteTask}
                    onToggleSubtask={roadmap.toggleSubtask}
                    onAddSubtask={roadmap.addSubtask}
                    onUpdateSubtaskTitle={roadmap.updateSubtaskTitle}
                    onDeleteSubtask={roadmap.deleteSubtask}
                    onAddNote={roadmap.addNote}
                    onUpdateNote={roadmap.updateNote}
                    onDeleteNote={roadmap.deleteNote}
                  />
                  </React.Fragment>
                );
              })
            )}
          </div>
        </div>
      </main>

      <RightScrubber goals={displayGoals} activeGoalId={roadmap.expandedGoalId || activeGoalId} isAtTop={isAtTop} scrollPercentage={scrollPercentage} onScrollToGoal={scrollToGoal} onScrollToTop={scrollToTop} />
      <CreateGoalModal
          goals={roadmap.goals} isOpen={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)} categories={categories} onAddGoal={roadmap.addGoal} />
      <ManageCategoriesModal isOpen={isCategoriesModalOpen} onClose={() => setIsCategoriesModalOpen(false)} categories={categories} onAddCategory={handleAddCategory} onDeleteCategory={handleDeleteCategory} onUpdateCategory={handleUpdateCategory} />
      <HotkeysModal isOpen={isHotkeysModalOpen} onClose={() => setIsHotkeysModalOpen(false)} />
    </div>
  );
};
