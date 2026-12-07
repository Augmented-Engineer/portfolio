import { useState, useMemo } from 'react';
import { ChevronDown, Check } from 'lucide-react';

const extractDate = (title: string) => {
  const match = title.match(/\((\d{4}-\d{2})\)/);
  return match ? match[1] : null;
};
const cleanTitle = (title: string) => title.replace(/\(\d{4}-\d{2}\)/, '').trim();

export const ViewToggle = ({ viewMode, setViewMode }: any) => (
  <div className="flex flex-wrap gap-2 mb-6 p-1 bg-neutral-200/60 dark:bg-neutral-800/60 rounded-xl w-max shadow-inner">
    <button
      onClick={() => setViewMode('roadmap')}
      className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition ${
        viewMode === 'roadmap'
          ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 shadow-sm'
          : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100'
      }`}
    >
      Список целей
    </button>
    <button
      onClick={() => setViewMode('timeline')}
      className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition ${
        viewMode === 'timeline'
          ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 shadow-sm'
          : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100'
      }`}
    >
      Дорожная карта
    </button>
  </div>
);

export const UpcomingWidget = ({ goals }: any) => {
  const currentMonth = new Date().toISOString().slice(0, 7);
  const upcoming: any[] = [];
  
  goals.forEach((g: any) => {
    g.tasks.forEach((t: any) => {
      if (!t.completed && extractDate(t.title) === currentMonth) {
        upcoming.push({ goal: g.name || g.title, task: t.title });
      }
    });
  });

  if (upcoming.length === 0) return null;

  return (
    <div className="mb-8 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl">
      <div className="flex items-center gap-2 mb-3">
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
        <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
          В фокусе на текущий месяц ({currentMonth})
        </h3>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {upcoming.map((u, i) => (
          <div key={i} className="flex items-center gap-2 text-sm p-2.5 bg-white/60 dark:bg-neutral-900/60 border border-emerald-500/10 rounded-xl shadow-sm">
            <span className="font-medium text-neutral-900 dark:text-neutral-100 flex-1 break-all whitespace-pre-wrap min-w-0">{cleanTitle(u.task)}</span>
            <span className="text-[10px] uppercase text-neutral-500 break-all whitespace-pre-wrap min-w-0 max-w-[120px]">{u.goal}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export const TimelineView = ({ goals, onToggleTask }: any) => {
  const currentMonth = new Date().toISOString().slice(0, 7);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const toggleExpand = (id: string) => setExpanded(prev => ({ ...prev, [id]: !prev[id] }));

  // Группируем задачи: Месяц -> Цель -> Массив задач
  const monthlyGroups = useMemo(() => {
    const groups: Record<string, { goal: any, tasks: any[] }[]> = {};
    goals.forEach((g: any) => {
      const tasksByMonth: Record<string, any[]> = {};
      g.tasks.forEach((t: any) => {
        const m = extractDate(t.title);
        if (m) {
          if (!tasksByMonth[m]) tasksByMonth[m] = [];
          tasksByMonth[m].push(t);
        }
      });
      
      Object.entries(tasksByMonth).forEach(([month, tasks]) => {
        if (!groups[month]) groups[month] = [];
        groups[month].push({ goal: g, tasks });
      });
    });
    return groups;
  }, [goals]);

  const sortedMonths = Object.keys(monthlyGroups).sort();

  if (sortedMonths.length === 0) {
    return <p className="text-neutral-500 text-sm">Нет запланированных задач. Добавь в название задачи тег месяца, например <b>({currentMonth})</b>.</p>;
  }

  return (
    <div className="relative pl-6 sm:pl-10 pb-12 mt-4">
      {/* Вертикальная направляющая */}
      <div className="absolute left-[13px] sm:left-[17px] top-3 bottom-0 w-0.5 bg-neutral-200 dark:bg-neutral-800" />

      <div className="space-y-10">
        {sortedMonths.map(month => {
          const isCurrent = month === currentMonth;
          const isPast = month < currentMonth;
          const monthItems = monthlyGroups[month];
          const allMonthDone = monthItems.every(item => item.tasks.every((t: any) => t.completed));

          return (
            <div key={month} className="relative">
              {/* Узел на полосе */}
              <div
                className={`absolute -left-[25px] sm:-left-[29px] top-1.5 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-transform ${
                  isCurrent
                    ? 'bg-emerald-500 border-white dark:border-neutral-900 ring-4 ring-emerald-500/20 shadow-md scale-110'
                    : allMonthDone
                    ? 'bg-neutral-900 dark:bg-neutral-100 border-white dark:border-neutral-900'
                    : 'bg-white dark:bg-neutral-950 border-neutral-300 dark:border-neutral-700'
                }`}
              >
                {isCurrent && <div className="w-2 h-2 rounded-full bg-white animate-pulse" />}
                {allMonthDone && !isCurrent && <Check className="w-3 h-3 text-white dark:text-neutral-900" />}
              </div>

              {/* Заголовок месяца */}
              <div className="flex items-center gap-3 mb-4">
                <span className={`font-mono text-base font-bold tracking-tight ${isCurrent ? 'text-emerald-600 dark:text-emerald-400' : isPast ? 'text-neutral-400' : ''}`}>
                  {month}
                </span>
                {isCurrent && (
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-500 text-white uppercase tracking-wider">
                    Текущий
                  </span>
                )}
                <span className="text-xs text-neutral-400">
                  {monthItems.length} {monthItems.length === 1 ? 'веха' : 'вех'}
                </span>
              </div>

              {/* Список целей (как вехи) в этом месяце */}
              <div className="space-y-4">
                {monthItems.map(({ goal, tasks }) => {
                  const completedCount = tasks.filter((t: any) => t.completed).length;
                  const progress = Math.round((completedCount / tasks.length) * 100);
                  const isDone = progress === 100;
                  const expandId = `${month}-${goal.id}`;
                  // Раскрываем по умолчанию, если это текущий месяц и веха не закрыта
                  const isExpanded = expanded[expandId] !== undefined ? expanded[expandId] : (isCurrent && !isDone);

                  return (
                    <div
                      key={goal.id}
                      className={`bg-white dark:bg-neutral-900 border rounded-2xl shadow-sm transition-all overflow-hidden ${
                        isDone 
                          ? 'border-neutral-200 dark:border-neutral-800 opacity-75 hover:opacity-100' 
                          : isCurrent
                          ? 'border-neutral-300 dark:border-neutral-700 ring-1 ring-neutral-200 dark:ring-neutral-800'
                          : 'border-neutral-200 dark:border-neutral-800'
                      }`}
                    >
                      <div
                        onClick={() => toggleExpand(expandId)}
                        className="p-4 sm:p-5 cursor-pointer hover:bg-neutral-50/70 dark:hover:bg-neutral-850/50 transition flex flex-col gap-3"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1.5">
                              <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-neutral-100 dark:bg-neutral-800 text-neutral-500">
                                {goal.category}
                              </span>
                              {isDone && (
                                <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                                  ✓ Завершено
                                </span>
                              )}
                            </div>
                            <h3 className={`text-sm sm:text-base font-semibold leading-tight ${isDone ? 'line-through text-neutral-400' : ''}`}>
                              {goal.name || goal.title}
                            </h3>
                          </div>

                          <div className="flex items-center gap-3 shrink-0">
                            <span className="font-mono text-xs font-bold text-neutral-600 dark:text-neutral-400">
                              {progress}%
                            </span>
                            <button className="text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 transition">
                              <ChevronDown className={`w-4 h-4 transform transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                            </button>
                          </div>
                        </div>

                        {/* Прогресс-бар */}
                        <div className="w-full h-1.5 bg-neutral-100 dark:bg-neutral-800 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${isDone ? 'bg-emerald-500' : 'bg-neutral-900 dark:bg-neutral-100'}`}
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      </div>

                      {/* Задачи */}
                      {isExpanded && (
                        <div className="px-4 sm:px-5 pb-5 pt-2 border-t border-neutral-100 dark:border-neutral-800/80 bg-neutral-50/50 dark:bg-neutral-950/30 space-y-3">
                          <div className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400 mb-2">
                            Задачи на {month}:
                          </div>
                          <div className="space-y-2.5">
                            {tasks.map((task: any) => (
                              <label key={task.id} className="p-3 bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 rounded-xl flex items-start gap-2.5 cursor-pointer hover:border-neutral-300 dark:hover:border-neutral-700 transition">
                                <input
                                  type="checkbox"
                                  checked={task.completed}
                                  onChange={() => onToggleTask && onToggleTask(goal.id, task.id)}
                                  className="mt-0.5 rounded accent-neutral-900 dark:accent-neutral-100 cursor-pointer"
                                />
                                <span className={`text-xs font-medium leading-snug flex-1 ${task.completed ? 'line-through text-neutral-400' : 'text-neutral-800 dark:text-neutral-200'}`}>
                                  {cleanTitle(task.title)}
                                </span>
                              </label>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
