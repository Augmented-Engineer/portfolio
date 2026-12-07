import React, { useState } from 'react';
import { Subtask } from '@/types/roadmap';
import { CheckSquare, Square, Trash2, Edit2, Check } from 'lucide-react';

interface SubtaskItemProps {
  subtask: Subtask;
  onToggle: () => void;
  onUpdateTitle: (title: string) => void;
  onDelete: () => void;
}

export const SubtaskItem: React.FC<SubtaskItemProps> = ({
  subtask,
  onToggle,
  onUpdateTitle,
  onDelete,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [titleValue, setTitleValue] = useState(subtask.title);

  const handleSubmit = () => {
    if (titleValue.trim()) {
      onUpdateTitle(titleValue.trim());
    } else {
      setTitleValue(subtask.title);
    }
    setIsEditing(false);
  };

  return (
    <div className="group flex items-center justify-between gap-2 py-1 px-2 rounded-lg hover:bg-neutral-100/60 dark:hover:bg-neutral-800/40 transition-colors">
      <div className="flex items-center gap-2 flex-1 min-w-0">
        <button
          type="button"
          onClick={onToggle}
          className="text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors shrink-0 cursor-pointer"
        >
          {subtask.completed ? (
            <CheckSquare className="w-3.5 h-3.5 text-neutral-900 dark:text-neutral-100" />
          ) : (
            <Square className="w-3.5 h-3.5" />
          )}
        </button>

        {isEditing ? (
          <div className="flex items-center gap-1.5 flex-1">
            <input
              type="text"
              value={titleValue}
              onChange={(e) => setTitleValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSubmit();
                if (e.key === 'Escape') {
                  setTitleValue(subtask.title);
                  setIsEditing(false);
                }
              }}
              autoFocus
              className="w-full text-xs bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 rounded px-2 py-0.5 outline-none text-neutral-900 dark:text-neutral-100"
            />
            <button
              type="button"
              onClick={handleSubmit}
              className="p-1 rounded text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
              title="Сохранить"
            >
              <Check className="w-3 h-3" />
            </button>
          </div>
        ) : (
          <span
            onClick={onToggle}
            className={`text-xs select-none cursor-pointer break-all whitespace-pre-wrap min-w-0 transition-all ${
              subtask.completed
                ? 'line-through text-neutral-400 dark:text-neutral-500'
                : 'text-neutral-700 dark:text-neutral-300 hover:text-neutral-950 dark:hover:text-neutral-100'
            }`}
            title="Нажмите, чтобы отметить"
          >
            {subtask.title}
          </span>
        )}
      </div>

      {!isEditing && (
        <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="p-1 rounded text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 transition-colors cursor-pointer"
            title="Редактировать подзадачу"
          >
            <Edit2 className="w-3 h-3" />
          </button>
          <button
            type="button"
            onClick={onDelete}
            className="p-1 rounded text-neutral-400 hover:text-rose-500 transition-colors cursor-pointer"
            title="Удалить подзадачу"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>
      )}
    </div>
  );
};
