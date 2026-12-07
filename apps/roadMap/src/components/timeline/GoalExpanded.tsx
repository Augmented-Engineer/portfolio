import React, { useState } from 'react';
import { ConfirmModal } from '@/components/modals/ConfirmModal';
import { Goal, CategoryItem } from '@/types/roadmap';
import { TaskList } from '@/components/timeline/TaskList';
import { NotesJournal } from '@/components/goal-details/NotesJournal';
import { CustomSelect } from '@/components/ui/CustomSelect';
import { 
  ChevronUp, 
  Trash2, 
  Calendar, 
  Clock, 
  CheckCircle2, 
  Circle 
} from 'lucide-react';

interface GoalExpandedProps {
  goal: Goal;
  progressPercent: number;
  totalSubtasksCount: number;
  completedSubtasksCount: number;
  categories: CategoryItem[];
  onCollapse: () => void;
  onDelete: () => void;
  onUpdateField: <K extends keyof Goal>(field: K, value: Goal[K]) => void;
  onToggleTask: (taskId: string) => void;
  onAddTask: (title: string) => void;
  onUpdateTaskTitle: (taskId: string, title: string) => void;
  onDeleteTask: (taskId: string) => void;
  onToggleSubtask: (taskId: string, subtaskId: string) => void;
  onAddSubtask: (taskId: string, title: string) => void;
  onUpdateSubtaskTitle: (taskId: string, subtaskId: string, title: string) => void;
  onDeleteSubtask: (taskId: string, subtaskId: string) => void;
  onAddNote: (text: string) => void;
  onUpdateNote: (noteId: string, text: string) => void;
  onDeleteNote: (noteId: string) => void;
}

export const GoalExpanded: React.FC<GoalExpandedProps> = ({
  goal,
  progressPercent,
  totalSubtasksCount,
  completedSubtasksCount,
  categories,
  onCollapse,
  onDelete,
  onUpdateField,
  onToggleTask,
  onAddTask,
  onUpdateTaskTitle,
  onDeleteTask,
  onToggleSubtask,
  onAddSubtask,
  onUpdateSubtaskTitle,
  onDeleteSubtask,
  onAddNote,
  onUpdateNote,
  onDeleteNote,
}) => {
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [isEditingDesc, setIsEditingDesc] = useState(false);
  const [titleValue, setTitleValue] = useState(goal.title);
  const [descValue, setDescValue] = useState(goal.description);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  
  const getDeadlineBadge = (targetDate: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(targetDate);
    target.setHours(0, 0, 0, 0);
    const diffDays = Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return { text: `просрочено на ${Math.abs(diffDays)} дн.`, isOverdue: true };
    if (diffDays === 0) return { text: 'сегодня', isOverdue: false };
    if (diffDays === 1) return { text: 'завтра', isOverdue: false };
    if (diffDays < 30) return { text: `через ${diffDays} дн.`, isOverdue: false };
    const months = Math.round(diffDays / 30);
    return { text: `через ${months} мес.`, isOverdue: false };
  };

  const deadline = getDeadlineBadge(goal.targetDate);

  const handleTitleSubmit = () => {
    if (titleValue.trim()) {
      onUpdateField('title', titleValue.trim());
    } else {
      setTitleValue(goal.title);
    }
    setIsEditingTitle(false);
  };

  const handleDescSubmit = () => {
    onUpdateField('description', descValue.trim());
    setIsEditingDesc(false);
  };

  return (
    <article className="w-full rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white/95 dark:bg-neutral-900/95 backdrop-blur-md p-6 shadow-md transition-all">
      <div className="flex items-start justify-between gap-4 pb-5 border-b border-neutral-100 dark:border-neutral-800">
        <div className="space-y-2 flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="w-32">
              <CustomSelect
                value={goal.category}
                onChange={(val) => onUpdateField('category', val)}
                options={categories.map(c => ({ value: c.name, label: c.name, dotClass: c.color.replace('text-', 'bg-') }))}
              />
            </div>

            <div className="flex items-center gap-1.5 text-xs font-mono text-neutral-500 dark:text-neutral-400">
              <Calendar className="w-3.5 h-3.5 text-neutral-400" />
              <input
                type="date"
                value={goal.targetDate}
                onChange={(e) => onUpdateField('targetDate', e.target.value)}
                className="bg-transparent border-none outline-none cursor-pointer p-0 font-mono text-xs text-neutral-700 dark:text-neutral-300 [color-scheme:light] dark:[color-scheme:dark]"
              />
            </div>

            <span
              className={`flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded-full ${
                deadline.isOverdue && !goal.completed
                  ? 'bg-rose-50 text-rose-600 border border-rose-200 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-900/50'
                  : 'bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400'
              }`}
            >
              <Clock className="w-3 h-3" />
              {deadline.text}
            </span>
          </div>

          {isEditingTitle ? (
            <input
              type="text"
              value={titleValue}
              onChange={(e) => setTitleValue(e.target.value)}
              onBlur={handleTitleSubmit}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleTitleSubmit();
                if (e.key === 'Escape') {
                  setTitleValue(goal.title);
                  setIsEditingTitle(false);
                }
              }}
              autoFocus
              className="w-full text-lg font-semibold bg-neutral-100 dark:bg-neutral-800 px-2 py-1 rounded outline-none text-neutral-900 dark:text-neutral-100 border border-neutral-300 dark:border-neutral-700"
            />
          ) : (
            <h2
              onClick={() => setIsEditingTitle(true)}
              className="text-lg font-semibold text-neutral-900 dark:text-neutral-100 hover:text-neutral-600 dark:hover:text-neutral-300 cursor-pointer transition-colors"
              title="Кликните для редактирования"
            >
              {goal.title}
            </h2>
          )}

          {isEditingDesc ? (
            <textarea
              value={descValue}
              onChange={(e) => setDescValue(e.target.value)}
              onBlur={handleDescSubmit}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) handleDescSubmit();
                if (e.key === 'Escape') {
                  setDescValue(goal.description);
                  setIsEditingDesc(false);
                }
              }}
              autoFocus
              rows={2}
              className="w-full text-xs text-neutral-600 dark:text-neutral-400 bg-neutral-100 dark:bg-neutral-800 p-2 rounded outline-none border border-neutral-300 dark:border-neutral-700"
            />
          ) : (
            <p
              onClick={() => setIsEditingDesc(true)}
              className="text-xs text-neutral-500 dark:text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-300 cursor-pointer transition-colors"
              title="Кликните для редактирования описания"
            >
              {goal.description || 'Добавить описание...'}
            </p>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => onUpdateField('completed', !goal.completed)}
            className={`p-1.5 rounded-lg border transition-colors ${
              goal.completed
                ? 'bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800'
                : 'text-neutral-400 border-neutral-200 dark:border-neutral-800 hover:text-neutral-600'
            }`}
            title={goal.completed ? 'Отметить как незавершенную' : 'Завершить цель'}
          >
            {goal.completed ? <CheckCircle2 className="w-4 h-4" /> : <Circle className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => setShowDeleteConfirm(true)}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-rose-500 border border-neutral-200 dark:border-neutral-800 hover:border-rose-200 dark:hover:border-rose-900 transition-colors"
            title="Удалить цель"
          >
            <Trash2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onCollapse}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 border border-neutral-200 dark:border-neutral-800 transition-colors"
            title="Свернуть"
          >
            <ChevronUp className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="py-4 border-b border-neutral-100 dark:border-neutral-800">
        <div className="flex items-center justify-between text-xs font-mono text-neutral-500 mb-1.5">
          <span>Прогресс выполнения</span>
          <div className="flex items-center gap-2 shrink-0">
            {totalSubtasksCount > 0 && (
              <span className="text-[11px] text-neutral-400">
                ({completedSubtasksCount} из {totalSubtasksCount})
              </span>
            )}
            <span className="font-semibold text-neutral-900 dark:text-neutral-100">{progressPercent}%</span>
          </div>
        </div>
        <div className="w-full h-2 rounded-full bg-neutral-100 dark:bg-neutral-800 overflow-hidden">
          <div
            className="h-full bg-neutral-900 dark:bg-neutral-100 rounded-full transition-all duration-700 ease-spring will-change-[width] gpu-accelerate"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-6 pt-5">
        <div className="md:col-span-3">
          <TaskList
            goalId={goal.id}
            tasks={goal.tasks}
            onToggleTask={onToggleTask}
            onAddTask={onAddTask}
            onUpdateTaskTitle={onUpdateTaskTitle}
            onDeleteTask={onDeleteTask}
            onToggleSubtask={onToggleSubtask}
            onAddSubtask={onAddSubtask}
            onUpdateSubtaskTitle={onUpdateSubtaskTitle}
            onDeleteSubtask={onDeleteSubtask}
          />
        </div>
        <div className="md:col-span-2 border-t md:border-t-0 md:border-l border-neutral-100 dark:border-neutral-800 md:pl-6 pt-4 md:pt-0">
          <NotesJournal
            notes={goal.notes}
            onAddNote={onAddNote}
            onUpdateNote={onUpdateNote}
            onDeleteNote={onDeleteNote}
          />
        </div>
      </div>
      <ConfirmModal isOpen={showDeleteConfirm} title="Удалить цель?" message={`Удалить веху "${goal.title}" и все её задачи? Это действие необратимо.`} confirmText="Удалить" onConfirm={onDelete} onCancel={() => setShowDeleteConfirm(false)} />
    </article>
  );
};
