import React, { useState } from 'react';
import { Subtask } from '@/types/roadmap';
import { Check, Trash2, Edit2 } from 'lucide-react';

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
        <div className="group/st flex items-center justify-between gap-2 py-1 pl-6 pr-2 rounded-lg hover:bg-neutral-50 dark:hover:bg-neutral-800/40 transition-colors">
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <button
                    type="button"
                    onClick={onToggle}
                    className={`w-3.5 h-3.5 rounded flex items-center justify-center border transition-all ${
                        subtask.completed
                            ? 'bg-neutral-900 border-neutral-900 text-white dark:bg-neutral-100 dark:border-neutral-100 dark:text-neutral-900'
                            : 'border-neutral-300 dark:border-neutral-700 hover:border-neutral-400'
                    }`}
                >
                    {subtask.completed && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                </button>

                {isEditing ? (
                    <input
                        type="text"
                        value={titleValue}
                        onChange={(e) => setTitleValue(e.target.value)}
                        onBlur={handleSubmit}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') handleSubmit();
                            if (e.key === 'Escape') {
                                setTitleValue(subtask.title);
                                setIsEditing(false);
                            }
                        }}
                        autoFocus
                        className="flex-1 text-xs bg-white dark:bg-neutral-900 px-1.5 py-0.5 rounded border border-neutral-300 dark:border-neutral-700 outline-none text-neutral-900 dark:text-neutral-100"
                    />
                ) : (
                    <span
                        onClick={() => setIsEditing(true)}
                        className={`text-xs break-all whitespace-pre-wrap min-w-0 cursor-pointer transition-colors ${
                            subtask.completed
                                ? 'line-through text-neutral-400 dark:text-neutral-600'
                                : 'text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-neutral-100'
                        }`}
                    >
            {subtask.title}
          </span>
                )}
            </div>

            <div className="flex items-center gap-1 opacity-0 group-hover/st:opacity-100 transition-opacity">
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
                    title="Удалить подзадачу"
                >
                    <Trash2 className="w-3 h-3" />
                </button>
            </div>
        </div>
    );
};