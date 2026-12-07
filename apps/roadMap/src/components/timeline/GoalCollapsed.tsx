import React from 'react';
import { Goal, CategoryItem } from '@/types/roadmap';
import { MessageSquare } from 'lucide-react';

interface GoalCollapsedProps {
  goal: Goal;
  progressPercent: number;
  categories: CategoryItem[];
  onExpand: () => void;
}

export const GoalCollapsed: React.FC<GoalCollapsedProps> = ({
  goal,
  progressPercent,
  categories,
  onExpand,
}) => {
  const catItem = categories.find((c) => c.name === goal.category) || {
    color: 'text-neutral-500',
    name: goal.category,
  };

  const getRelativeTimeBadge = (targetDate: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(targetDate);
    target.setHours(0, 0, 0, 0);
    const diffDays = Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    if (goal.completed) return { text: 'завершено', styles: 'text-emerald-600 bg-emerald-50 border-emerald-100 dark:bg-emerald-950 dark:text-emerald-400 dark:border-emerald-900' };
    if (diffDays < 0) return { text: 'просрочено', styles: 'text-rose-600 bg-rose-50 border-rose-100 dark:bg-rose-950 dark:text-rose-400 dark:border-rose-900' };
    if (diffDays === 0) return { text: 'сегодня', styles: 'text-amber-600 bg-amber-50 border-amber-100 dark:bg-amber-950 dark:text-amber-400 dark:border-amber-900' };
    if (diffDays < 7) return { text: `через ${diffDays} дн.`, styles: 'text-amber-600 bg-amber-50 border-amber-100 dark:bg-amber-950 dark:text-amber-400 dark:border-amber-900' };
    
    const weeks = Math.floor(diffDays / 7);
    if (weeks < 4) return { text: `через ${weeks} нед.`, styles: 'text-neutral-500 bg-neutral-100 border-neutral-200 dark:bg-neutral-800 dark:text-neutral-400 dark:border-neutral-700' };
    
    const months = Math.round(diffDays / 30);
    return { text: `через ${months} мес.`, styles: 'text-neutral-500 bg-neutral-100 border-neutral-200 dark:bg-neutral-800 dark:text-neutral-400 dark:border-neutral-700' };
  };

  const badge = getRelativeTimeBadge(goal.targetDate);

  return (
    <div
      onClick={onExpand}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onExpand(); } }}
      className="group w-full py-2.5 px-4 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white/90 dark:bg-neutral-900/90 backdrop-blur-sm hover:border-neutral-300 dark:hover:border-neutral-600 transition-all duration-200 cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm hover:shadow-md relative z-10"
    >
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <span className={`flex items-center justify-center shrink-0 ${catItem.color}`}>
          <div className="w-2.5 h-2.5 rounded-full bg-current" />
        </span>
        <span className="font-medium text-sm text-neutral-800 dark:text-neutral-200 break-all whitespace-pre-wrap min-w-0">
          {goal.title}
        </span>
      </div>

      <div className="flex items-center gap-4 shrink-0">
        <span className="text-[11px] font-mono text-neutral-400 dark:text-neutral-500">
          {goal.targetDate}
        </span>
        
        <span className={`px-2 py-0.5 rounded text-[10px] font-mono border ${badge.styles}`}>
          {badge.text}
        </span>

        <span className="text-[11px] font-mono text-neutral-400 dark:text-neutral-500 w-8 text-right">
          {progressPercent}%
        </span>

        {goal.notes.length > 0 && (
          <span className="flex items-center gap-1 px-2 py-0.5 rounded border border-neutral-100 dark:border-neutral-800 text-[10px] font-mono text-neutral-400 bg-neutral-50 dark:bg-neutral-800/50">
            <MessageSquare className="w-3 h-3" />
            {goal.notes.length}
          </span>
        )}
      </div>
    </div>
  );
};
