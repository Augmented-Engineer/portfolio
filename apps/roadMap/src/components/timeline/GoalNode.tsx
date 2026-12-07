import React from 'react';
import { Check } from 'lucide-react';

interface GoalNodeProps {
  completed: boolean;
  isActive: boolean;
  isExpanded: boolean;
}

export const GoalNode: React.FC<GoalNodeProps> = ({ completed, isActive, isExpanded }) => {
  return (
    <div
      className={`absolute left-6 top-6 -translate-x-1/2 flex items-center justify-center rounded-full transition-all duration-300 z-10 ${
        completed
          ? 'w-5 h-5 bg-emerald-500 text-white shadow-sm'
          : isExpanded
          ? 'w-5 h-5 bg-neutral-900 text-neutral-100 dark:bg-neutral-100 dark:text-neutral-900 ring-4 ring-neutral-200 dark:ring-neutral-800'
          : isActive
          ? 'w-4 h-4 bg-neutral-700 dark:bg-neutral-300 ring-2 ring-neutral-400/40'
          : 'w-4 h-4 bg-neutral-100 dark:bg-neutral-900 border-2 border-neutral-300 dark:border-neutral-600 hover:border-neutral-500'
      }`}
    >
      {completed ? (
        <Check className="w-3 h-3 stroke-[3]" />
      ) : isExpanded ? (
        <div className="w-1.5 h-1.5 rounded-full bg-current" />
      ) : null}
    </div>
  );
};
