import React, { useState } from 'react';
import { Task } from '@/types/roadmap';
import { SubtaskItem } from './SubtaskItem';
import { Check, Plus, Trash2, Edit2, CornerDownRight } from 'lucide-react';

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
    const [subtaskTitle, setSubtaskTitle] = useState('');

    const handleTitleSubmit = () => {
        if (titleValue.trim()) {
            onUpdateTitle(titleValue.trim());
        } else {
            setTitleValue(task.title);
        }
        setIsEditing(false);
    };

    const handleAddSubtaskSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (subtaskTitle.trim()) {
            onAddSubtask(subtaskTitle.trim());
            setSubtaskTitle('');
            setIsAddingSubtask(false);
        }
    };

    return (
        <div className="rounded-xl border border-neutral-100 dark:border-neutral-800/80 bg-neutral-50/50 dark:bg-neutral-900/40 p-2.5 transition-all">
            {/* Основная строка задачи */}
            <div className="group/item flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <button
                        type="button"
                        onClick={onToggle}
                        className={`w-4 h-4 rounded-md flex items-center justify-center border transition-all ${
                            task.completed
                                ? 'bg-neutral-900 border-neutral-900 text-white dark:bg-neutral-100 dark:border-neutral-100 dark:text-neutral-900'
                                : 'border-neutral-300 dark:border-neutral-600 hover:border-neutral-500'
                        }`}
                    >
                        {task.completed && <Check className="w-3 h-3 stroke-[3]" />}
                    </button>

                    {isEditing ? (
                        <input
                            type="text"
                            value={titleValue}
                            onChange={(e) => setTitleValue(e.target.value)}
                            onBlur={handleTitleSubmit}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') handleTitleSubmit();
                                if (e.key === 'Escape') {
                                    setTitleValue(task.title);
                                    setIsEditing(false);
                                }
                            }}
                            autoFocus
                            className="flex-1 text-xs bg-white dark:bg-neutral-800 px-2 py-0.5 rounded border border-neutral-300 dark:border-neutral-700 outline-none text-neutral-900 dark:text-neutral-100"
                        />
                    ) : (
                        <span
                            onClick={() => setIsEditing(true)}
                            className={`text-xs font-medium break-all whitespace-pre-wrap min-w-0 cursor-pointer transition-colors ${
                                task.completed
                                    ? 'line-through text-neutral-400 dark:text-neutral-500'
                                    : 'text-neutral-800 dark:text-neutral-200 hover:text-neutral-950 dark:hover:text-white'
                            }`}
                        >
              {task.title}
            </span>
                    )}
                </div>

                <div className="flex items-center gap-1 opacity-0 group-hover/item:opacity-100 transition-opacity">
                    <button
                        type="button"
                        onClick={() => setIsAddingSubtask(true)}
                        className="p-1 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200"
                        title="Добавить подзадачу"
                    >
                        <CornerDownRight className="w-3 h-3" />
                    </button>
                    <button
                        type="button"
                        onClick={() => setIsEditing(true)}
                        className="p-1 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200"
                        title="Редактировать"
                    >
                        <Edit2 className="w-3 h-3" />
                    </button>
                    <button
                        type="button"
                        onClick={onDelete}
                        className="p-1 text-neutral-400 hover:text-rose-500"
                        title="Удалить задачу"
                    >
                        <Trash2 className="w-3 h-3" />
                    </button>
                </div>
            </div>

            {/* Список подзадач */}
            {task.subtasks.length > 0 && (
                <div className="mt-1 space-y-0.5 border-l border-neutral-200 dark:border-neutral-800 ml-2 pl-1">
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

            {/* Инлайн-добавление подзадачи */}
            {isAddingSubtask && (
                <form onSubmit={handleAddSubtaskSubmit} className="mt-2 ml-6 flex items-center gap-1.5">
                    <input
                        type="text"
                        value={subtaskTitle}
                        onChange={(e) => setSubtaskTitle(e.target.value)}
                        placeholder="Название подзадачи..."
                        autoFocus
                        className="flex-1 text-xs bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-md px-2 py-1 outline-none text-neutral-900 dark:text-neutral-100"
                    />
                    <button
                        type="submit"
                        className="p-1 rounded bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900"
                    >
                        <Plus className="w-3 h-3" />
                    </button>
                    <button
                        type="button"
                        onClick={() => setIsAddingSubtask(false)}
                        className="text-xs text-neutral-400 hover:text-neutral-600 px-1"
                    >
                        Отмена
                    </button>
                </form>
            )}
        </div>
    );
};