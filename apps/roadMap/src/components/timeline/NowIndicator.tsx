import React from 'react';
import { Clock } from 'lucide-react';

interface NowIndicatorProps {
  onScrollToTop: () => void;
}

export const NowIndicator: React.FC<NowIndicatorProps> = ({ onScrollToTop }) => {
  return (
    <div className="relative pl-14 mb-10 mt-2">
      {/* Иконка оси */}
      <div className="absolute left-6 top-1/2 -translate-y-1/2 -translate-x-1/2 flex items-center justify-center w-7 h-7 rounded-full bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 z-10 shadow-md">
        <Clock className="w-4 h-4" />
      </div>

      <button
        type="button"
        onClick={onScrollToTop}
        className="flex items-center gap-3 hover:opacity-80 transition-opacity"
      >
        <span className="font-bold text-sm text-neutral-900 dark:text-neutral-100 tracking-wide">
          СЕЙЧАС • СЕГОДНЯ
        </span>
        <span className="px-2 py-0.5 rounded border border-neutral-200 dark:border-neutral-700 text-[10px] font-mono text-neutral-500 bg-white dark:bg-neutral-900 shadow-sm">
          Точка старта
        </span>
      </button>
    </div>
  );
};
