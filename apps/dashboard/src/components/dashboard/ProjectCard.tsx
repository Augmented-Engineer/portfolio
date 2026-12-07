import React from 'react';
import { CheckSquare, Calendar, Code2 } from 'lucide-react';
import { Project, Task } from '../../types';

export interface ProjectCardProps {
  project: Project;
  tasks?: Task[];
  isSelected?: boolean;
  onSelect?: () => void;
  onNavigateTasks?: (projectId: string) => void;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  tasks = [],
  isSelected = false,
  onSelect,
  onNavigateTasks,
}) => {
  const projectTasks = (tasks || []).filter((t) => t.projectId === project.id);
  const actualTotal = tasks && tasks.length > 0 ? projectTasks.length : (project.totalTasks || 0);

  let completedScore = 0;
  projectTasks.forEach((t) => {
    if (t.subtasks && t.subtasks.length > 0) {
      const doneSubs = t.subtasks.filter((s) => s.isCompleted).length;
      completedScore += doneSubs / t.subtasks.length;
    } else {
      if (t.status === 'completed') completedScore += 1;
    }
  });

  const actualProgress = projectTasks.length > 0
    ? Math.round((completedScore / projectTasks.length) * 100)
    : (project.progress || 0);

  return (
    <div
      onClick={onSelect}
      className={`h-[220px] p-5 rounded-2xl border transition-all duration-200 cursor-pointer flex flex-col justify-between ${
        isSelected
          ? 'bg-slate-50 dark:bg-slate-800/90 border-indigo-500 dark:border-indigo-500 ring-2 ring-indigo-500/20 shadow-md shadow-indigo-500/5'
          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-xs'
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-4">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: `${project.color || 'var(--primary)'}1a`, color: project.color || 'var(--primary)' }}
          >
            <Code2 className="w-5 h-5" />
          </div>
        </div>

        <div className="mt-3 space-y-1">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-semibold text-slate-900 dark:text-white tracking-tight truncate">
              {project.name}
            </h3>
            {project.category && (
              <span className={`text-[10px] px-2 py-0.5 rounded-md shrink-0 font-medium truncate max-w-[110px] ${
                isSelected
                  ? 'bg-white dark:bg-slate-700/80 text-slate-600 dark:text-slate-300 border border-slate-200/60 dark:border-slate-600/60'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
              }`}>
                {project.category}
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 min-h-[2rem]" title={project.description}>
            {project.description || 'Описание не указано'}
          </p>
        </div>
      </div>

      <div>
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Прогресс</span>
            <span className="font-medium text-slate-700 dark:text-slate-300">{actualProgress}%</span>
          </div>
          <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${actualProgress}%`,
                backgroundColor: project.color || 'var(--primary)',
              }}
            />
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (onNavigateTasks) {
                onNavigateTasks(project.id);
              }
            }}
            className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 hover:text-indigo-500 dark:hover:text-indigo-400 transition-colors cursor-pointer group/tasks"
            title="Перейти к задачам проекта"
          >
            <CheckSquare className="w-3.5 h-3.5 group-hover/tasks:scale-110 transition-transform" />
            <span className="group-hover/tasks:underline">{actualTotal} задач &rarr;</span>
          </button>

          {project.deadline && (
            <div className="flex items-center gap-1.5 text-xs text-slate-400 dark:text-slate-500">
              <Calendar className="w-3.5 h-3.5" />
              <span>{project.deadline}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
