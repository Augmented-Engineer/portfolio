import React from 'react';
import { Goal } from '@/types/roadmap';

interface RightScrubberProps {
  goals: Goal[];
  activeGoalId: string | null;
  isAtTop: boolean;
  scrollPercentage: number;
  onScrollToGoal: (goalId: string) => void;
  onScrollToTop: () => void;
}

export const RightScrubber: React.FC<RightScrubberProps> = ({
  goals,
  activeGoalId,
  scrollPercentage,
  onScrollToGoal,
}) => {
  // Находим актуальную веху: текущую выполняемую или ближайшую предстоящую
  const getNearestGoalId = () => {
    if (!goals || goals.length === 0) return null;
    const now = new Date().getTime();

    // 1. Приоритет: незавершенная цель, чей интервал дат включает сегодняшний день
    const ongoing = goals.find((g) => {
      if (g.completed) return false;
      const start = g.startDate ? new Date(g.startDate).getTime() : 0;
      const target = g.targetDate ? new Date(g.targetDate).getTime() : 0;
      return now >= start && now <= target + 86400000;
    });
    if (ongoing) return ongoing.id;

    // 2. Иначе: ближайшая будущая незавершенная цель
    const upcoming = goals
      .filter((g) => !g.completed && g.targetDate && new Date(g.targetDate).getTime() >= now)
      .sort((a, b) => new Date(a.targetDate).getTime() - new Date(b.targetDate).getTime())[0];
    if (upcoming) return upcoming.id;

    // 3. Fallback: ближайшая по времени к сегодняшнему дню среди оставшихся
    let closestId = goals[0].id;
    let minDiff = Infinity;
    for (const g of goals) {
      if (!g.targetDate) continue;
      const target = new Date(g.targetDate).getTime();
      const diff = Math.abs(target - now);
      if (diff < minDiff) {
        minDiff = diff;
        closestId = g.id;
      }
    }
    return closestId;
  };

  const nearestGoalId = getNearestGoalId();

  return (
    <aside
      aria-label="Навигация по таймлайну"
      className="hidden xl:flex fixed left-[calc(50%+37rem)] 2xl:left-[calc(50%+38rem)] top-36 bottom-16 w-44 flex-col items-end justify-between pointer-events-none z-20 select-none"
    >
      <div className="relative w-full h-full flex flex-col justify-center py-2 pointer-events-auto">
        {/* Вертикальная направляющая */}
        <div className="absolute right-1 top-0 bottom-0 w-0.5 bg-neutral-200 dark:bg-neutral-800 rounded-full">
          <div
            className="w-1.5 -left-0.5 relative rounded-full bg-neutral-900 dark:bg-neutral-100 transition-all duration-300 ease-out shadow-sm"
            style={{
              height: '18px',
              top: `calc(${scrollPercentage}% - 9px)`,
            }}
          />
        </div>

        {/* Список целей */}
        <div className="space-y-4 pr-4 w-full">
          {goals.map((goal) => {
            const isActive = activeGoalId === goal.id;
            const isNearest = nearestGoalId === goal.id;

            return (
              <button
                key={goal.id}
                type="button"
                onClick={() => onScrollToGoal(goal.id)}
                className={`group flex items-center justify-end gap-2 text-right transition-all duration-200 w-full cursor-pointer py-1 ${
                  isActive
                    ? 'font-bold text-neutral-950 dark:text-white'
                    : 'text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200'
                }`}
                title={goal.title}
              >
                {/* Метка "СЕЙЧАС" напротив ближайшей вехи */}
                {isNearest && (
                  <span className="text-[9px] font-mono font-bold tracking-widest uppercase px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 mr-1 animate-pulse">
                    СЕЙЧАС
                  </span>
                )}

                {/* Название при наведении */}
                <span className="text-[10px] font-sans break-all whitespace-pre-wrap min-w-0 max-w-[85px] opacity-0 group-hover:opacity-100 transition-opacity text-neutral-500 dark:text-neutral-400">
                  {goal.title}
                </span>

                <span
                  className={`text-[11px] font-mono tracking-tight shrink-0 ${
                    isActive
                      ? 'scale-105 underline underline-offset-4 decoration-neutral-400 font-bold'
                      : ''
                  }`}
                >
                  {goal.targetDate ? goal.targetDate.slice(5) : ''}
                </span>

                {/* Точка на шкале */}
                <span
                  className={`w-2 h-2 rounded-full shrink-0 transition-all duration-300 ${
                    isActive
                      ? 'bg-neutral-900 dark:bg-neutral-100 ring-4 ring-neutral-300 dark:ring-neutral-700 scale-125'
                      : isNearest
                      ? 'bg-emerald-500 ring-4 ring-emerald-500/25 scale-110'
                      : 'bg-neutral-300 dark:bg-neutral-700 group-hover:bg-neutral-500'
                  }`}
                />
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
};
