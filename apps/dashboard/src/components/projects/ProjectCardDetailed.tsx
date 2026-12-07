import React from 'react';
import { 
  Code2, 
  BarChart3, 
  User, 
  Briefcase, 
  MoreHorizontal, 
  CheckSquare, 
  Calendar,
  Archive,
  Trash2
} from 'lucide-react';
import { Project } from '../../types';
import { ProgressBar } from '../common/ProgressBar';

interface ProjectCardDetailedProps {
  project: Project;
  onArchive: (id: string) => void;
  onDelete: (id: string) => void;
}

export const ProjectCardDetailed: React.FC<ProjectCardDetailedProps> = ({
  project,
  onArchive,
  onDelete,
}) => {
  const [menuOpen, setMenuOpen] = React.useState(false);

  const renderIcon = () => {
    switch (project.category) {
      case 'data':
        return <BarChart3 className="w-5 h-5 text-emerald-500" />;
      case 'personal':
        return <User className="w-5 h-5 text-purple-500" />;
      case 'freelance':
        return <Briefcase className="w-5 h-5 text-amber-500" />;
      default:
        return <Code2 className="w-5 h-5 text-blue-500" />;
    }
  };

  return (
    <article className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col justify-between hover:shadow-md transition-shadow relative">
      <div>
        <div className="flex items-start justify-between mb-3">
          <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center">
            {renderIcon()}
          </div>
          
          <div className="relative">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Опции проекта"
            >
              <MoreHorizontal className="w-5 h-5" />
            </button>

            {menuOpen && (
              <div className="absolute right-0 top-8 w-40 py-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg z-20 text-xs">
                <button
                  onClick={() => {
                    onArchive(project.id);
                    setMenuOpen(false);
                  }}
                  className="w-full px-3 py-2 text-left flex items-center gap-2 hover:bg-slate-50 dark:hover:bg-slate-700/60 text-slate-600 dark:text-slate-300"
                >
                  <Archive className="w-3.5 h-3.5" />
                  <span>{project.status === 'active' ? 'В архив' : 'Восстановить'}</span>
                </button>
                <button
                  onClick={() => {
                    onDelete(project.id);
                    setMenuOpen(false);
                  }}
                  className="w-full px-3 py-2 text-left flex items-center gap-2 hover:bg-red-50 dark:hover:bg-red-950/40 text-red-600 dark:text-red-400"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Удалить</span>
                </button>
              </div>
            )}
          </div>
        </div>

        <h2 className="font-semibold text-slate-900 dark:text-white text-base mb-1">
          {project.name}
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 line-clamp-2">
          {project.description}
        </p>
      </div>

      <div>
        <div className="mb-4">
          <div className="flex justify-between items-center text-xs text-slate-400 mb-1.5">
            <span>Прогресс</span>
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              {project.progress}%
            </span>
          </div>
          <ProgressBar progress={project.progress} color={project.color} />
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800/80 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <CheckSquare className="w-3.5 h-3.5" />
              {project.totalTasks} задач
            </span>
            {project.deadline && (
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                {project.deadline}
              </span>
            )}
          </div>

          <span
            className="px-2 py-0.5 rounded-full text-[11px] font-medium border"
            style={project.status === 'active' ? { backgroundColor: 'var(--primary-light)', color: 'var(--primary)', borderColor: 'var(--primary)' } : undefined}
          >
            {project.status === 'active' ? 'В работе' : 'Архив'}
          </span>
        </div>
      </div>
    </article>
  );
};