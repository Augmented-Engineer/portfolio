import React from 'react';
import { CheckSquare, FolderDot, FileText } from 'lucide-react';

interface OverallProgressFooterProps {
  progressPercentage: number;
  activeTasksCount: number;
  projectsCount: number;
  notesCount: number;
}

export const OverallProgressFooter: React.FC<OverallProgressFooterProps> = ({
  progressPercentage,
  activeTasksCount,
  projectsCount,
  notesCount,
}) => {
  return (
    <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 grid grid-cols-4 gap-6 items-center">
      <div className="flex items-center gap-4">
        <div
          className="w-12 h-12 rounded-full border-4 flex items-center justify-center font-bold text-sm shrink-0"
          style={{ borderColor: 'var(--primary)', color: 'var(--primary)' }}
        >
          {progressPercentage}%
        </div>
        <div>
          <div className="text-sm font-semibold text-slate-800 dark:text-white">Общий прогресс</div>
          <div className="text-xs text-slate-400">по активным проектам</div>
        </div>
      </div>

      <div className="flex items-center gap-3 border-l border-slate-100 dark:border-slate-800 pl-6">
        <div className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600">
          <CheckSquare className="w-5 h-5" />
        </div>
        <div>
          <div className="text-base font-bold text-slate-800 dark:text-white">{activeTasksCount}</div>
          <div className="text-xs text-slate-400">Активные задачи</div>
        </div>
      </div>

      <div className="flex items-center gap-3 border-l border-slate-100 dark:border-slate-800 pl-6">
        <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600">
          <FolderDot className="w-5 h-5" />
        </div>
        <div>
          <div className="text-base font-bold text-slate-800 dark:text-white">{projectsCount}</div>
          <div className="text-xs text-slate-400">Проекта</div>
        </div>
      </div>

      <div className="flex items-center gap-3 border-l border-slate-100 dark:border-slate-800 pl-6">
        <div className="p-2 rounded-xl bg-purple-50 dark:bg-purple-950/40 text-purple-600">
          <FileText className="w-5 h-5" />
        </div>
        <div>
          <div className="text-base font-bold text-slate-800 dark:text-white">{notesCount}</div>
          <div className="text-xs text-slate-400">Заметок и идей</div>
        </div>
      </div>
    </div>
  );
};