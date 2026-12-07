import React, { useState } from 'react';
import { Lightbulb, Edit2, Trash2, ArrowRight } from 'lucide-react';
import { Idea, Project } from '../../types';
import { Badge } from '../common/Badge';

interface KanbanColumnProps {
  status: Idea['status'];
  title: string;
  count: number;
  ideas: Idea[];
  projects: Project[];
  onDropIdea: (ideaId: string, targetStatus: Idea['status']) => void;
  onEditIdea: (idea: Idea) => void;
  onDeleteIdea: (id: string) => void;
  onNextStatus: (id: string, current: Idea['status']) => void;
}

export const KanbanColumn: React.FC<KanbanColumnProps> = ({
  status,
  title,
  count,
  ideas,
  projects,
  onDropIdea,
  onEditIdea,
  onDeleteIdea,
  onNextStatus,
}) => {
  const [isOver, setIsOver] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (!isOver) setIsOver(true);
  };

  const handleDragLeave = () => {
    setIsOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsOver(false);
    const ideaId = e.dataTransfer.getData('text/plain');
    if (ideaId) {
      onDropIdea(ideaId, status);
    }
  };

  const getProjectName = (projectId: string) => {
    const p = projects.find((item) => item.id === projectId);
    return p ? p.name : 'Общее';
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`flex flex-col min-h-[480px] rounded-2xl p-3.5 border transition-all duration-150 ${
        isOver
          ? 'bg-slate-100/80 dark:bg-slate-800/80 border-dashed border-[var(--primary)] ring-2 ring-[var(--primary)]/20'
          : 'bg-slate-50/50 dark:bg-slate-900/40 border-slate-200/80 dark:border-slate-800'
      }`}
    >
      {/* Шапка колонки */}
      <div className="flex items-center justify-between px-1.5 mb-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
            {title}
          </span>
          <span className="text-[11px] font-semibold px-2 py-0.2 rounded-full bg-slate-200/60 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
            {count}
          </span>
        </div>
      </div>

      {/* Список перетаскиваемых карточек */}
      <div className="space-y-3 flex-1 overflow-y-auto pr-0.5">
        {ideas.map((idea) => (
          <div
            key={idea.id}
            draggable
            onDragStart={(e) => {
              e.dataTransfer.setData('text/plain', idea.id);
              e.dataTransfer.effectAllowed = 'move';
            }}
            className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 shadow-2xs hover:shadow-xs transition-all cursor-grab active:cursor-grabbing group select-none"
          >
            <div className="flex items-start justify-between gap-2 mb-2">
              <Badge label={getProjectName(idea.projectId)} variant="blue" />

              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  type="button"
                  onClick={() => onEditIdea(idea)}
                  className="p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  title="Редактировать"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteIdea(idea.id)}
                  className="p-1 rounded text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                  title="Удалить"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-100 mb-1.5 leading-snug">
              {idea.title}
            </h4>

            {idea.description ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-3 mb-3 leading-relaxed">
                {idea.description}
              </p>
            ) : (
              <p className="text-xs text-slate-400 italic mb-3">Без описания</p>
            )}

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
              <span className="flex items-center gap-1 text-[10px] text-slate-400">
                <Lightbulb className="w-3 h-3" />
                <span>Идея</span>
              </span>

              {status !== 'completed' && (
                <button
                  type="button"
                  onClick={() => onNextStatus(idea.id, idea.status)}
                  className="flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white cursor-pointer transition-colors"
                >
                  <span>Далее</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>
        ))}

        {ideas.length === 0 && (
          <div className="h-32 flex flex-col items-center justify-center border-2 border-dashed border-slate-200/60 dark:border-slate-800/60 rounded-xl text-slate-400 text-xs">
            <span>Перетащите идею сюда</span>
          </div>
        )}
      </div>
    </div>
  );
};
