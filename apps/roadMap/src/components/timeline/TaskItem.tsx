import React, { useState } from 'react';
import { Task } from '@/types/roadmap';
import { SubtaskItem } from '@/components/timeline/SubtaskItem';
import { CheckSquare, Square, Trash2, Plus, CornerDownRight, Edit2, Check } from 'lucide-react';

interface TaskItemProps {
  task: Task;
  onToggle: () => void;
  onUpdateTitle: (title: string) => void;
  onDelete: () => void;
  onToggleSubtask: (subtaskId: string) => void;
  onAddSubtask: (title: string) => void;
  onUpdateSubtaskTitle: (subtaskId: string, title: string) => void;
  onDeleteSubtask: (subtaskId: string) => void;
}

export const TaskItem: React.FC<TaskItemProps> = ({
  task,
  onToggle,
  onUpdateTitle,
  onDelete,
  onToggleSubtask,
  onAddSubtask,
  onUpdateSubtaskTitle,
  onDeleteSubtask,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [titleValue, setTitleValue] = useState(task.title);
  const [isAddingSubtask, setIsAddingSubtask] = useState(false);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');

  const handleSubmit = () => {
    if (titleValue.trim()) {
      onUpdateTitle(titleValue.trim());
    } else {
      setTitleValue(task.title);
    }
    setIsEditing(false);
  };

  const handleCreateSubtask = (e: React.FormEvent) => {
    e.preventDefault();
    if (newSubtaskTitle.trim()) {
      onAddSubtask(newSubtaskTitle.trim());
      setNewSubtaskTitle('');
      setIsAddingSubtask(false);
    }
  };

  return (
    <div className="space-y-1 py-1">
      <div className="group flex items-center justify-between gap-2 py-1 px-2 rounded-lg hover:bg-neutral-100/70 dark:hover:bg-neutral-800/50 transition-colors">
        <div className="flex items-center gap-2.5 flex-1 min-w-0">
          {/* Чекбокс */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggle();
            }}
            className="text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors shrink-0 cursor-pointer"
          >
            {task.completed ? (
              <CheckSquare className="w-4 h-4 text-neutral-900 dark:text-neutral-100" />
            ) : (
              <Square className="w-4 h-4" />
            )}
          </button>

          {/* Режим ввода или текст с кликом для переключения */}
          {isEditing ? (
            <div className="flex items-center gap-1.5 flex-1" onClick={(e) => e.stopPropagation()}>
              <input
                type="text"
                value={titleValue}
                onChange={(e) => setTitleValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSubmit();
                  if (e.key === 'Escape') {
                    setTitleValue(task.title);
                    setIsEditing(false);
                  }
                }}
                autoFocus
                className="w-full text-xs font-medium bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 rounded px-2 py-1 outline-none text-neutral-900 dark:text-neutral-100 shadow-sm"
              />
              <button
                type="button"
                onClick={handleSubmit}
                className="p-1 rounded text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 cursor-pointer"
                title="Сохранить"
              >
                <Check className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <span
              onClick={(e) => {
                e.stopPropagation();
                onToggle();
              }}
              className={`text-xs font-medium select-none cursor-pointer break-all whitespace-pre-wrap min-w-0 transition-all flex-1 ${
                task.completed
                  ? 'line-through text-neutral-400 dark:text-neutral-500'
                  : 'text-neutral-800 dark:text-neutral-200 hover:text-neutral-950 dark:hover:text-neutral-100'
              }`}
              title="Нажмите, чтобы отметить выполненной"
            >
              {task.title}
            </span>
          )}
        </div>

        {/* Панель действий: появляется при наведении */}
        {!isEditing && (
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsEditing(true);
              }}
              className="p-1 rounded text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 transition-colors cursor-pointer"
              title="Редактировать название задачи" aria-label={`Редактировать задачу: ${task.title}`}
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsAddingSubtask(true);
              }}
              className="p-1 rounded text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 transition-colors cursor-pointer"
              title="Добавить подзадачу" aria-label={`Добавить подзадачу к: ${task.title}`}
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDelete();
              }}
              className="p-1 rounded text-neutral-400 hover:text-rose-500 transition-colors cursor-pointer"
              title="Удалить задачу" aria-label={`Удалить задачу: ${task.title}`}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Список подзадач */}
      {task.subtasks.length > 0 && (
        <div className="pl-6 space-y-0.5 border-l border-neutral-200/60 dark:border-neutral-800/60 ml-4">
          {task.subtasks.map((st) => (
            <SubtaskItem
              key={st.id}
              subtask={st}
              onToggle={() => onToggleSubtask(st.id)}
              onUpdateTitle={(title) => onUpdateSubtaskTitle(st.id, title)}
              onDelete={() => onDeleteSubtask(st.id)}
            />
          ))}
        </div>
      )}

      {/* Форма добавления новой подзадачи */}
      {isAddingSubtask && (
        <form onSubmit={handleCreateSubtask} className="flex items-center gap-2 pl-6 ml-4 py-1">
          <CornerDownRight className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
          <input
            type="text"
            value={newSubtaskTitle}
            onChange={(e) => setNewSubtaskTitle(e.target.value)}
            placeholder="Название подзадачи..."
            autoFocus
            className="flex-1 text-xs bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700 rounded px-2 py-1 outline-none text-neutral-900 dark:text-neutral-100"
          />
          <button
            type="submit"
            className="px-2.5 py-1 text-xs rounded bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 font-medium cursor-pointer"
          >
            Добавить
          </button>
          <button
            type="button"
            onClick={() => {
              setIsAddingSubtask(false);
              setNewSubtaskTitle('');
            }}
            className="px-2 py-1 text-xs text-neutral-400 hover:text-neutral-600 cursor-pointer"
          >
            Отмена
          </button>
        </form>
      )}
    </div>
  );
};
