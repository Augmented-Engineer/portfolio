import React from 'react';
import { Clock, FolderKanban, Lightbulb, TrendingUp, AlertTriangle, CheckSquare } from 'lucide-react';
import { AppData } from '../types';
import { ProgressBar } from '../components/common/ProgressBar';
import { Badge } from '../components/common/Badge';

interface AnalyticsViewProps {
  data: AppData;
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({ data }) => {
  const { projects, tasks, ideas = [] } = data;

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.status === 'completed').length;
  const pendingTasks = totalTasks - completedTasks;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const highPriorityTasks = tasks.filter((t) => t.priority === 'high' && t.status === 'pending').length;
  const mediumPriorityTasks = tasks.filter((t) => t.priority === 'medium' && t.status === 'pending').length;
  const lowPriorityTasks = tasks.filter((t) => t.priority === 'low' && t.status === 'pending').length;

  const activeProjects = projects.filter((p) => p.status === 'active');
  const avgProjectProgress = activeProjects.length > 0
    ? Math.round(activeProjects.reduce((acc, p) => acc + p.progress, 0) / activeProjects.length)
    : 0;

  const completedIdeas = ideas.filter((i) => i.status === 'completed').length;
  const inProgressIdeas = ideas.filter((i) => i.status === 'in-progress').length;
  const newIdeas = ideas.filter((i) => i.status === 'new').length;

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
          Аналитика и Продуктивность
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Сводные показатели по всем проектам, динамика выполнения задач и распределение нагрузки.
        </p>
      </header>

      {/* Верхние KPI метрики */}
      <section aria-label="Ключевые показатели" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Общий прогресс</span>
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{completionRate}%</h3>
            <span className="text-[11px] text-slate-400 mt-0.5 block">{completedTasks} из {totalTasks} задач</span>
          </div>
          <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: 'var(--primary-light)', color: 'var(--primary)' }}
          >
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Активных задач</span>
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{pendingTasks}</h3>
            <span className="text-[11px] text-slate-400 mt-0.5 block">В очереди на выполнение</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Высокий приоритет</span>
            <h3 className="text-2xl font-bold text-rose-600 dark:text-rose-400 mt-1">{highPriorityTasks}</h3>
            <span className="text-[11px] text-slate-400 mt-0.5 block">Требуют внимания</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Идеи в работе</span>
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{inProgressIdeas}</h3>
            <span className="text-[11px] text-slate-400 mt-0.5 block">Всего идей: {ideas.length}</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-violet-50 dark:bg-violet-950/40 text-violet-600 dark:text-violet-400 flex items-center justify-center shrink-0">
            <Lightbulb className="w-6 h-6" />
          </div>
        </div>
      </section>

      {/* Детальный прогресс проектов */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section aria-labelledby="analytics-projects-heading" className="lg:col-span-2 p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h2 id="analytics-projects-heading" className="text-base font-semibold text-slate-800 dark:text-white flex items-center gap-2">
              <FolderKanban className="w-4 h-4 text-slate-400" />
              <span>Прогресс проектов</span>
            </h2>
            <span className="text-xs text-slate-400">Средний: {avgProjectProgress}%</span>
          </div>

          <div className="space-y-4 pt-2">
            {projects.map((proj) => {
              const projTasks = tasks.filter((t) => t.projectId === proj.id);
              const done = projTasks.filter((t) => t.status === 'completed').length;
              return (
                <div key={proj.id} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
                  <div className="flex items-center justify-between text-sm mb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-800 dark:text-white">{proj.name}</span>
                      {proj.status === 'archived' && <Badge label="В архиве" variant="gray" />}
                    </div>
                    <span className="text-xs font-semibold" style={{ color: 'var(--primary)' }}>
                      {proj.progress}%
                    </span>
                  </div>
                  <ProgressBar progress={proj.progress} color={proj.color} />
                  <div className="flex items-center justify-between text-xs text-slate-400 mt-2">
                    <span className="flex items-center gap-1">
                      <CheckSquare className="w-3.5 h-3.5" />
                      {done} из {projTasks.length} задач
                    </span>
                    {proj.deadline && <span>{proj.deadline}</span>}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Структура задач и идей */}
        <div className="space-y-6">
          {/* Распределение по приоритетам */}
          <section aria-labelledby="analytics-priority-heading" className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
            <h2 id="analytics-priority-heading" className="text-base font-semibold text-slate-800 dark:text-white">
              Приоритеты активных задач
            </h2>
            <div className="space-y-3 pt-1">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-rose-500 inline-block" />
                    Высокий
                  </span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{highPriorityTasks}</span>
                </div>
                <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-rose-500 rounded-full"
                    style={{ width: `${pendingTasks > 0 ? (highPriorityTasks / pendingTasks) * 100 : 0}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-amber-500 inline-block" />
                    Средний
                  </span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{mediumPriorityTasks}</span>
                </div>
                <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-amber-500 rounded-full"
                    style={{ width: `${pendingTasks > 0 ? (mediumPriorityTasks / pendingTasks) * 100 : 0}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-slate-400 inline-block" />
                    Низкий
                  </span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{lowPriorityTasks}</span>
                </div>
                <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-slate-400 rounded-full"
                    style={{ width: `${pendingTasks > 0 ? (lowPriorityTasks / pendingTasks) * 100 : 0}%` }}
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Воронка идей */}
          <section aria-labelledby="analytics-ideas-heading" className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
            <h2 id="analytics-ideas-heading" className="text-base font-semibold text-slate-800 dark:text-white flex items-center gap-2">
              <Lightbulb className="w-4 h-4 text-slate-400" />
              <span>Воронка идей</span>
            </h2>
            <div className="grid grid-cols-3 gap-2 text-center pt-1">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                <span className="text-[11px] text-slate-400 block">Новые</span>
                <span className="text-lg font-bold text-slate-800 dark:text-white mt-0.5 block">{newIdeas}</span>
              </div>
              <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30">
                <span className="text-[11px] text-amber-600 dark:text-amber-400 block">В планах</span>
                <span className="text-lg font-bold text-amber-600 dark:text-amber-400 mt-0.5 block">{inProgressIdeas}</span>
              </div>
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30">
                <span className="text-[11px] text-emerald-600 dark:text-emerald-400 block">Готово</span>
                <span className="text-lg font-bold text-emerald-600 dark:text-emerald-400 mt-0.5 block">{completedIdeas}</span>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
