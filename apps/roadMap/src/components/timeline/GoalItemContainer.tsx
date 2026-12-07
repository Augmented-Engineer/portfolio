import React from 'react';
import { Goal, CategoryItem } from '@/types/roadmap';
import { GoalNode } from '@/components/timeline/GoalNode';
import { GoalCollapsed } from '@/components/timeline/GoalCollapsed';
import { GoalExpanded } from '@/components/timeline/GoalExpanded';

interface GoalItemContainerProps {
  goal: Goal;
  idx: number;
  isExpanded: boolean;
  isFocusActive: boolean;
  categories: CategoryItem[];
  onToggleGoal: (id: string) => void;
  onDeleteGoal: (id: string) => void;
  onUpdateGoalField: <K extends keyof Goal>(goalId: string, field: K, value: Goal[K]) => void;
  onToggleTask: (goalId: string, taskId: string) => void;
  onAddTask: (goalId: string, title: string) => void;
  onUpdateTaskTitle: (goalId: string, taskId: string, title: string) => void;
  onDeleteTask: (goalId: string, taskId: string) => void;
  onToggleSubtask: (goalId: string, taskId: string, subtaskId: string) => void;
  onAddSubtask: (goalId: string, taskId: string, title: string) => void;
  onUpdateSubtaskTitle: (goalId: string, taskId: string, subtaskId: string, title: string) => void;
  onDeleteSubtask: (goalId: string, taskId: string, subtaskId: string) => void;
  onAddNote: (goalId: string, text: string) => void;
  onUpdateNote: (goalId: string, noteId: string, text: string) => void;
  onDeleteNote: (goalId: string, noteId: string) => void;
}

const GoalItemContainerBase: React.FC<GoalItemContainerProps> = ({
  goal,
  isExpanded,
  isFocusActive,
  categories,
  onToggleGoal,
  onDeleteGoal,
  onUpdateGoalField,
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
      const { progressPercent, totalSubtasks, completedSubtasks } = React.useMemo(() => {
    let total = 0, completed = 0;
    goal.tasks.forEach((t) => {
      total += t.subtasks.length > 0 ? t.subtasks.length : 1;
      if (t.subtasks.length > 0) completed += t.subtasks.filter((st) => st.completed).length;
      else if (t.completed) completed += 1;
    });
    return {
      totalSubtasks: total,
      completedSubtasks: completed,
      progressPercent: total > 0 ? Math.round((completed / total) * 100) : 0,
    };
  }, [goal.tasks, goal.completed]);

  const getDifficultyBorder = (diff?: string) => {
    switch (diff) {
      case 'easy': return 'border-emerald-400 dark:border-emerald-500/60 shadow-emerald-500/10 hover:border-emerald-500';
      case 'medium': return 'border-amber-400 dark:border-amber-500/60 shadow-amber-500/10 hover:border-amber-500';
      case 'hard': return 'border-rose-400 dark:border-rose-500/60 shadow-rose-500/10 hover:border-rose-500';
      default: return 'border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700';
    }
  };

  return (
    <div
      id={`goal-${goal.id}`}
      className={`relative pl-14 transition-all duration-300 ${
        isFocusActive ? 'ring-2 ring-neutral-400/20 rounded-2xl' : ''
      }`}
    >
      <GoalNode
        completed={goal.completed}
        isActive={isFocusActive}
        isExpanded={isExpanded}
      />

      <div className={`relative z-10 w-full mb-3 rounded-2xl border bg-white/95 dark:bg-neutral-900/95 shadow-sm overflow-hidden transition-all duration-300 ${getDifficultyBorder(goal.difficulty)}`}>
          {/* Свернутое состояние (плавно схлопывается) */}
          <div
            className={`grid transition-all duration-300 ease-in-out will-change-[grid-template-rows,opacity] ${
              isExpanded ? 'grid-rows-[0fr] opacity-0' : 'grid-rows-[1fr] opacity-100'
            }`}
          >
            <div className="overflow-hidden">
              {/* Сбрасываем фоны и рамки внутри свернутой карточки, чтобы работал общий контейнер */}
              <div className="[&>div]:border-transparent [&>div]:bg-transparent [&>div]:shadow-none hover:[&>div]:border-transparent [&>div]:backdrop-blur-none hover:[&>div]:translate-y-0">
                <GoalCollapsed
                  goal={goal}
                  progressPercent={progressPercent}
                  categories={categories}
                  onExpand={() => onToggleGoal(goal.id)}
                />
              </div>
            </div>
          </div>

          {/* Развернутое состояние (плавно вырастает) */}
          <div
            className={`grid transition-all duration-300 ease-in-out will-change-[grid-template-rows,opacity] ${
              isExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
            }`}
          >
            <div className="overflow-hidden">
              {/* Сбрасываем фоны и рамки внутри развернутой карточки */}
              <div className="[&>article]:border-transparent [&>article]:bg-transparent [&>article]:shadow-none [&>article]:backdrop-blur-none">
                <GoalExpanded
                  goal={goal}
                  progressPercent={progressPercent}
                  totalSubtasksCount={totalSubtasks}
                  completedSubtasksCount={completedSubtasks}
                  categories={categories}
                  onCollapse={() => onToggleGoal(goal.id)}
                  onDelete={() => onDeleteGoal(goal.id)}
                  onUpdateField={(f, v) => onUpdateGoalField(goal.id, f, v)}
                  onToggleTask={(tId) => onToggleTask(goal.id, tId)}
                  onAddTask={(tTitle) => onAddTask(goal.id, tTitle)}
                  onUpdateTaskTitle={(tId, tTitle) => onUpdateTaskTitle(goal.id, tId, tTitle)}
                  onDeleteTask={(tId) => onDeleteTask(goal.id, tId)}
                  onToggleSubtask={(tId, stId) => onToggleSubtask(goal.id, tId, stId)}
                  onAddSubtask={(tId, stTitle) => onAddSubtask(goal.id, tId, stTitle)}
                  onUpdateSubtaskTitle={(tId, stId, stTitle) => onUpdateSubtaskTitle(goal.id, tId, stId, stTitle)}
                  onDeleteSubtask={(tId, stId) => onDeleteSubtask(goal.id, tId, stId)}
                  onAddNote={(text) => onAddNote(goal.id, text)}
                  onUpdateNote={(nId, text) => onUpdateNote(goal.id, nId, text)}
                  onDeleteNote={(nId) => onDeleteNote(goal.id, nId)}
                />
              </div>
            </div>
          </div>
        </div>
    </div>
  );
};

export const GoalItemContainer = React.memo(GoalItemContainerBase, (prev, next) => {
  return (
    prev.goal === next.goal &&
    prev.isExpanded === next.isExpanded &&
    prev.isFocusActive === next.isFocusActive &&
    prev.idx === next.idx
  );
});
