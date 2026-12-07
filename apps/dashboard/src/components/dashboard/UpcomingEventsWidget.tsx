import React, { useState } from 'react';
import { Flame, Circle, Clock, Trash2, CheckSquare } from 'lucide-react';
import { Task, Project } from '../../types';
import { Badge } from '../common/Badge';
import { ConfirmModal } from '../common/ConfirmModal';

interface UpcomingTasksWidgetProps {
  tasks: Task[];
  projects: Project[];
  onToggleTask: (id: string) => void;
  onDeleteTask?: (id: string) => void;
  onNavigateTasks?: () => void;
}

const MONTHS_MAP: { [key: string]: number } = {
  янв: 0, фев: 1, мар: 2, апр: 3, май: 4, июн: 5,
  июл: 6, авг: 7, сен: 8, окт: 9, ноя: 10, дек: 11
};

type UrgencyStatus = 'overdue' | 'today' | 'tomorrow' | 'soon';

function getTaskUrgency(dueDate?: string): UrgencyStatus | null {
  if (!dueDate) return null;
  const clean = dueDate.toLowerCase().trim();

  if (clean.includes('просроч')) return 'overdue';
  if (clean.includes('сегодня')) return 'today';
  if (clean.includes('завтра')) return 'tomorrow';

  const parts = clean.replace('до', '').trim().split(' ');
  if (parts.length >= 2) {
    const day = parseInt(parts[0], 10);
    const month = MONTHS_MAP[parts[1]?.slice(0, 3)];

    if (!isNaN(day) && month !== undefined) {
      const now = new Date();
      const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
      const targetDate = new Date(now.getFullYear(), month, day).getTime();
      const diffDays = Math.ceil((targetDate - todayStart) / (1000 * 60 * 60 * 24));

      if (diffDays < 0) return 'overdue';
      if (diffDays === 0) return 'today';
      if (diffDays === 1) return 'tomorrow';
      if (diffDays <= 3) return 'soon';
    }
  }

  return null;
}

export const UpcomingEventsWidget: React.FC<UpcomingTasksWidgetProps> = ({
  tasks = [],
  projects = [],
  onToggleTask,
  onDeleteTask,
  onNavigateTasks,
}) => {
  const [deletingTaskId, setDeletingTaskId] = useState<string | null>(null);

  // Берём только незавершённые задачи со сроком
  const urgentTasks = tasks
    .filter((t) => t.status === 'pending')
    .map((task) => ({
      ...task,
      urgency: getTaskUrgency(task.dueDate),
    }))
    .filter((task) => task.urgency !== null)
    .sort((a, b) => {
      const order: { [key in UrgencyStatus]: number } = {
        overdue: 0,
        today: 1,
        tomorrow: 2,
        soon: 3,
      };
      return (order[a.urgency!] ?? 4) - (order[b.urgency!] ?? 4);
    })
    .slice(0, 5);

  const getProjectName = (projectId: string) => {
    const p = projects.find((item) => item.id === projectId);
    return p ? p.name : 'Общее';
  };

  const getUrgencyBadge = (urgency: UrgencyStatus) => {
    switch (urgency) {
      case 'overdue':
        return <Badge label="Просрочено" variant="orange" />;
      case 'today':
        return <Badge label="Сегодня" variant="orange" />;
      case 'tomorrow':
        return <Badge label="Завтра" variant="blue" />;
      default:
        return <Badge label="Скоро" variant="gray" />;
    }
  };

  return (
    <section
      aria-labelledby="urgent-tasks-widget-heading"
      className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 flex items-center justify-center">
            <Flame className="w-4 h-4" />
          </div>
          <h3 id="urgent-tasks-widget-heading" className="font-semibold text-slate-800 dark:text-white text-base">
            Горящие сроки
          </h3>
        </div>

        {onNavigateTasks && (
          <button
            type="button"
            onClick={onNavigateTasks}
            className="text-xs font-medium hover:underline cursor-pointer"
            style={{ color: 'var(--primary)' }}
          >
            Все задачи &rarr;
          </button>
        )}
      </div>

      <div className="space-y-2.5">
        {urgentTasks.length > 0 ? (
          urgentTasks.map((task) => (
            <div
              key={task.id}
              className={`flex items-center justify-between p-3 rounded-xl border transition-colors group ${
                task.urgency === 'overdue'
                  ? 'border-rose-200/70 dark:border-rose-950/50 bg-rose-50/30 dark:bg-rose-950/10'
                  : 'border-slate-100 dark:border-slate-800/80 hover:bg-slate-50 dark:hover:bg-slate-800/40'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0 pr-2">
                <button
                  type="button"
                  onClick={() => onToggleTask(task.id)}
                  className="text-slate-400 hover:opacity-80 transition-opacity cursor-pointer shrink-0"
                  aria-label={`Выполнить задачу ${task.title}`}
                >
                  <Circle className="w-4 h-4 text-slate-400 hover:text-emerald-500" />
                </button>

                <div className="min-w-0">
                  <h4 className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                    {task.title}
                  </h4>
                  <div className="flex items-center gap-1.5 text-[10px] text-slate-400 mt-0.5">
                    <span>{getProjectName(task.projectId)}</span>
                    <span>&bull;</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {task.dueDate}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {getUrgencyBadge(task.urgency!)}

                {onDeleteTask && (
                  <button
                    type="button"
                    onClick={() => setDeletingTaskId(task.id)}
                    aria-label="Удалить задачу"
                    className="opacity-0 group-hover:opacity-100 p-1 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-all cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="py-8 text-center text-xs text-slate-400">
            <CheckSquare className="w-6 h-6 mx-auto mb-1.5 text-slate-300 dark:text-slate-600" />
            Горящих дедлайнов нет
          </div>
        )}
      </div>

      <ConfirmModal
        isOpen={Boolean(deletingTaskId)}
        title="Удаление задачи"
        message="Вы уверены, что хотите удалить эту задачу из горящего списка?"
        confirmText="Удалить"
        onConfirm={() => {
          if (deletingTaskId && onDeleteTask) onDeleteTask(deletingTaskId);
          setDeletingTaskId(null);
        }}
        onClose={() => setDeletingTaskId(null)}
      />
    </section>
  );
};
