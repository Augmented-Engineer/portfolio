import React, { useState } from 'react';
import { Task } from '@/types/roadmap';
import { Plus, Trash2, CheckSquare, Square, CornerDownRight, Pencil, Check, X } from 'lucide-react';
import { ConfirmModal } from '@/components/modals/ConfirmModal';

interface TaskListProps {
  goalId?: string;
  tasks: Task[];
  onToggleTask: (taskId: string) => void;
  onAddTask: (title: string) => void;
  onUpdateTaskTitle?: (taskId: string, title: string) => void;
  onDeleteTask: (taskId: string) => void;
  onToggleSubtask: (taskId: string, subtaskId: string) => void;
  onAddSubtask: (taskId: string, title: string) => void;
  onUpdateSubtaskTitle?: (taskId: string, subtaskId: string, title: string) => void;
  onDeleteSubtask: (taskId: string, subtaskId: string) => void;
}

export const TaskList: React.FC<TaskListProps> = ({
                                                    tasks,
                                                    onToggleTask,
                                                    onAddTask,
                                                    onUpdateTaskTitle,
                                                    onDeleteTask,
                                                    onToggleSubtask,
                                                    onAddSubtask,
                                                    onUpdateSubtaskTitle,
                                                    onDeleteSubtask,
                                                  }) => {
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [subtaskInputs, setSubtaskInputs] = useState<Record<string, string>>({});

  // Редактирование задачи
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editingTaskText, setEditingTaskText] = useState('');

  // Редактирование подзадачи
  const [editingSubtaskId, setEditingSubtaskId] = useState<string | null>(null);
  const [editingSubtaskText, setEditingSubtaskText] = useState('');

  // Модалка подтверждения удаления
  const [deleteTarget, setDeleteTarget] = useState<{
    type: 'task' | 'subtask';
    taskId: string;
    subtaskId?: string;
    title: string;
  } | null>(null);

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    onAddTask(newTaskTitle.trim());
    setNewTaskTitle('');
  };

  const handleAddSubtask = (taskId: string) => {
    const title = subtaskInputs[taskId]?.trim();
    if (!title) return;
    onAddSubtask(taskId, title);
    setSubtaskInputs((prev) => ({ ...prev, [taskId]: '' }));
  };

  const handleSaveTaskTitle = (taskId: string) => {
    if (editingTaskText.trim() && onUpdateTaskTitle) {
      onUpdateTaskTitle(taskId, editingTaskText.trim());
    }
    setEditingTaskId(null);
  };

  const handleSaveSubtaskTitle = (taskId: string, subtaskId: string) => {
    if (editingSubtaskText.trim() && onUpdateSubtaskTitle) {
      onUpdateSubtaskTitle(taskId, subtaskId, editingSubtaskText.trim());
    }
    setEditingSubtaskId(null);
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    if (deleteTarget.type === 'task') {
      onDeleteTask(deleteTarget.taskId);
    } else if (deleteTarget.type === 'subtask' && deleteTarget.subtaskId) {
      onDeleteSubtask(deleteTarget.taskId, deleteTarget.subtaskId);
    }
    setDeleteTarget(null);
  };

  return (
      <div className="space-y-3">
        {tasks.length > 0 && (
            <div className="space-y-2">
              {tasks.map((task) => {
                const isEditingThisTask = editingTaskId === task.id;

                return (
                    <div
                        key={task.id}
                        className="group/task rounded-xl border border-neutral-100 dark:border-neutral-800/60 bg-neutral-50/50 dark:bg-neutral-800/30 p-2.5 transition-colors"
                    >
                      {/* Основная задача */}
                      <div className="flex items-start gap-2.5">
                        <button
                            type="button"
                            onClick={() => onToggleTask(task.id)}
                            className="mt-0.5 text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 transition-colors shrink-0 cursor-pointer"
                        >
                          {task.completed ? (
                              <CheckSquare className="w-4 h-4 text-emerald-500" />
                          ) : (
                              <Square className="w-4 h-4" />
                          )}
                        </button>

                        <div className="flex-1 min-w-0">
                          {isEditingThisTask ? (
                              <div className="flex items-center gap-1.5">
                                <input
                                    type="text"
                                    value={editingTaskText}
                                    onChange={(e) => setEditingTaskText(e.target.value)}
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter') handleSaveTaskTitle(task.id);
                                      if (e.key === 'Escape') setEditingTaskId(null);
                                    }}
                                    autoFocus
                                    className="w-full text-xs bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 rounded px-2 py-0.5 outline-none focus:border-neutral-500 text-neutral-900 dark:text-neutral-100"
                                />
                                <button
                                    type="button"
                                    onClick={() => handleSaveTaskTitle(task.id)}
                                    className="p-1 text-emerald-600 hover:text-emerald-700 cursor-pointer shrink-0"
                                    title="Сохранить"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setEditingTaskId(null)}
                                    className="p-1 text-neutral-400 hover:text-neutral-600 cursor-pointer shrink-0"
                                    title="Отмена"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </div>
                          ) : (
                              <span
                                  className={`text-xs block break-words break-all whitespace-normal leading-relaxed ${
                                      task.completed
                                          ? 'line-through text-neutral-400 dark:text-neutral-500'
                                          : 'text-neutral-800 dark:text-neutral-200'
                                  }`}
                              >
                        {task.title}
                      </span>
                          )}
                        </div>

                        {!isEditingThisTask && (
                            <div className="flex items-center gap-0.5 opacity-0 group-hover/task:opacity-100 transition-opacity shrink-0">
                              {onUpdateTaskTitle && (
                                  <button
                                      type="button"
                                      onClick={() => {
                                        setEditingTaskId(task.id);
                                        setEditingTaskText(task.title);
                                      }}
                                      className="text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 p-0.5 transition-colors cursor-pointer"
                                      title="Редактировать задачу"
                                  >
                                    <Pencil className="w-3.5 h-3.5" />
                                  </button>
                              )}
                              <button
                                  type="button"
                                  onClick={() =>
                                      setDeleteTarget({
                                        type: 'task',
                                        taskId: task.id,
                                        title: task.title,
                                      })
                                  }
                                  className="text-neutral-400 hover:text-rose-500 p-0.5 transition-colors cursor-pointer"
                                  title="Удалить задачу"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                        )}
                      </div>

                      {/* Подзадачи */}
                      {task.subtasks && task.subtasks.length > 0 && (
                          <div className="mt-2 ml-6 space-y-1.5 border-l-2 border-neutral-200/50 dark:border-neutral-700/50 pl-3">
                            {task.subtasks.map((sub) => {
                              const isEditingThisSub = editingSubtaskId === sub.id;

                              return (
                                  <div key={sub.id} className="group/sub flex items-start gap-2">
                                    <button
                                        type="button"
                                        onClick={() => onToggleSubtask(task.id, sub.id)}
                                        className="mt-0.5 text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 transition-colors shrink-0 cursor-pointer"
                                    >
                                      {sub.completed ? (
                                          <CheckSquare className="w-3.5 h-3.5 text-emerald-500" />
                                      ) : (
                                          <Square className="w-3.5 h-3.5" />
                                      )}
                                    </button>

                                    <div className="flex-1 min-w-0">
                                      {isEditingThisSub ? (
                                          <div className="flex items-center gap-1.5">
                                            <input
                                                type="text"
                                                value={editingSubtaskText}
                                                onChange={(e) => setEditingSubtaskText(e.target.value)}
                                                onKeyDown={(e) => {
                                                  if (e.key === 'Enter') handleSaveSubtaskTitle(task.id, sub.id);
                                                  if (e.key === 'Escape') setEditingSubtaskId(null);
                                                }}
                                                autoFocus
                                                className="w-full text-[11px] bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 rounded px-2 py-0.5 outline-none focus:border-neutral-500 text-neutral-900 dark:text-neutral-100"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => handleSaveSubtaskTitle(task.id, sub.id)}
                                                className="p-0.5 text-emerald-600 hover:text-emerald-700 cursor-pointer shrink-0"
                                                title="Сохранить"
                                            >
                                              <Check className="w-3 h-3" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setEditingSubtaskId(null)}
                                                className="p-0.5 text-neutral-400 hover:text-neutral-600 cursor-pointer shrink-0"
                                                title="Отмена"
                                            >
                                              <X className="w-3 h-3" />
                                            </button>
                                          </div>
                                      ) : (
                                          <span
                                              className={`text-[11px] block break-words break-all whitespace-normal leading-relaxed ${
                                                  sub.completed
                                                      ? 'line-through text-neutral-400 dark:text-neutral-500'
                                                      : 'text-neutral-700 dark:text-neutral-300'
                                              }`}
                                          >
                                {sub.title}
                              </span>
                                      )}
                                    </div>

                                    {!isEditingThisSub && (
                                        <div className="flex items-center gap-0.5 opacity-0 group-hover/sub:opacity-100 transition-opacity shrink-0">
                                          {onUpdateSubtaskTitle && (
                                              <button
                                                  type="button"
                                                  onClick={() => {
                                                    setEditingSubtaskId(sub.id);
                                                    setEditingSubtaskText(sub.title);
                                                  }}
                                                  className="text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 p-0.5 transition-colors cursor-pointer"
                                                  title="Редактировать подзадачу"
                                              >
                                                <Pencil className="w-3 h-3" />
                                              </button>
                                          )}
                                          <button
                                              type="button"
                                              onClick={() =>
                                                  setDeleteTarget({
                                                    type: 'subtask',
                                                    taskId: task.id,
                                                    subtaskId: sub.id,
                                                    title: sub.title,
                                                  })
                                              }
                                              className="text-neutral-400 hover:text-rose-500 p-0.5 transition-colors cursor-pointer"
                                              title="Удалить подзадачу"
                                          >
                                            <Trash2 className="w-3 h-3" />
                                          </button>
                                        </div>
                                    )}
                                  </div>
                              );
                            })}
                          </div>
                      )}

                      {/* Инпут добавления подзадачи */}
                      <div className="mt-2 ml-6 flex items-center gap-1.5 pl-3 border-l-2 border-transparent">
                        <CornerDownRight className="w-3 h-3 text-neutral-400 shrink-0" />
                        <input
                            type="text"
                            value={subtaskInputs[task.id] || ''}
                            onChange={(e) =>
                                setSubtaskInputs((prev) => ({ ...prev, [task.id]: e.target.value }))
                            }
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                handleAddSubtask(task.id);
                              }
                            }}
                            placeholder="Добавить подзадачу..."
                            className="flex-1 text-[11px] bg-transparent border-b border-neutral-200 dark:border-neutral-700/80 px-1 py-0.5 outline-none focus:border-neutral-400 text-neutral-800 dark:text-neutral-200 placeholder:text-neutral-400"
                        />
                        <button
                            type="button"
                            onClick={() => handleAddSubtask(task.id)}
                            className="p-1 rounded text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 transition-colors shrink-0 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                );
              })}
            </div>
        )}

        {/* Форма добавления новой задачи */}
        <form onSubmit={handleAddTask} className="flex items-center gap-2">
          <input
              type="text"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder="Добавить новую задачу..."
              className="flex-1 text-xs bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-200 dark:border-neutral-700 rounded-lg px-3 py-2 outline-none focus:border-neutral-400 text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400"
          />
          <button
              type="submit"
              className="p-2 rounded-lg bg-neutral-200 dark:bg-neutral-800 hover:bg-neutral-300 dark:hover:bg-neutral-700 transition-colors text-neutral-700 dark:text-neutral-300 shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
          </button>
        </form>

        {/* Модалка подтверждения удаления задачи/подзадачи */}
        <ConfirmModal
            isOpen={Boolean(deleteTarget)}
            title={deleteTarget?.type === 'task' ? 'Удалить задачу?' : 'Удалить подзадачу?'}
            message={
              deleteTarget?.type === 'task'
                  ? `Вы уверены, что хотите удалить задачу "${deleteTarget.title}" вместе со всеми подзадачами?`
                  : `Вы уверены, что хотите удалить подзадачу "${deleteTarget?.title}"?`
            }
            confirmText="Удалить"
            onConfirm={handleConfirmDelete}
            onCancel={() => setDeleteTarget(null)}
        />
      </div>
  );
};