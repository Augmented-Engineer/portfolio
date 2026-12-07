import React, { useState } from 'react';
import { Plus, CheckSquare, Calendar, Code2, Archive, Trash2, Edit2 } from 'lucide-react';
import { Project, Task, NavigationTab } from '../types';
import { ProjectModal } from '../components/projects/ProjectModal';
import { ConfirmModal } from '../components/common/ConfirmModal';

interface ProjectsViewProps {
  projects: Project[];
  tasks?: Task[];
  onCreateProject: (projectData: Omit<Project, 'id' | 'progress' | 'totalTasks'>) => void;
  onUpdateProject: (projectId: string, projectData: Partial<Project>) => void;
  onArchiveProject: (projectId: string) => void;
  onDeleteProject: (projectId: string) => void;
  onNavigate: (tab: NavigationTab, projectId?: string) => void;
}

export const ProjectsView: React.FC<ProjectsViewProps> = ({
  projects,
  tasks = [],
  onCreateProject,
  onUpdateProject,
  onArchiveProject,
  onDeleteProject,
  onNavigate,
}) => {
  const [filter, setFilter] = useState<'all' | 'active' | 'archived'>('active');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [deletingProjectId, setDeletingProjectId] = useState<string | null>(null);

    const activeCount = projects.filter((p) => p.status !== 'archived').length;
  const allCount = projects.length;
  const archivedCount = projects.filter((p) => p.status === 'archived').length;

  const filteredProjects = projects.filter((p) => {
    if (filter === 'all') return true;
    if (filter === 'active') return p.status !== 'archived';
    if (filter === 'archived') return p.status === 'archived';
    return true;
  });

  const projectToDelete = projects.find((p) => p.id === deletingProjectId);

  const handleOpenCreate = () => {
    setEditingProject(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (proj: Project) => {
    setEditingProject(proj);
    setIsModalOpen(true);
  };

  const handleSubmitModal = (data: Omit<Project, 'id' | 'progress' | 'totalTasks'>) => {
    if (editingProject) {
      onUpdateProject(editingProject.id, data);
    } else {
      onCreateProject(data);
    }
    setIsModalOpen(false);
    setEditingProject(null);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Проекты
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Управление активными и архивными рабочими пространствами
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-1 text-xs">
            <button
              type="button"
              onClick={() => setFilter('active')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                filter === 'active'
                  ? 'bg-slate-100 dark:bg-slate-800 font-semibold text-slate-900 dark:text-white'
                  : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
              }`}
            >
              <span>Активные</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                  filter === 'active'
                    ? 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 font-bold'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                }`}
              >
                {activeCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                filter === 'all'
                  ? 'bg-slate-100 dark:bg-slate-800 font-semibold text-slate-900 dark:text-white'
                  : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
              }`}
            >
              <span>Все</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                  filter === 'all'
                    ? 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 font-bold'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                }`}
              >
                {allCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setFilter('archived')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                filter === 'archived'
                  ? 'bg-slate-100 dark:bg-slate-800 font-semibold text-slate-900 dark:text-white'
                  : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
              }`}
            >
              <span>Архив</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                  filter === 'archived'
                    ? 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 font-bold'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                }`}
              >
                {archivedCount}
              </span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleOpenCreate}
            className="flex items-center gap-1.5 px-3.5 py-2 text-white rounded-xl text-xs font-medium transition-opacity hover:opacity-90 cursor-pointer shadow-xs"
            style={{ backgroundColor: 'var(--primary)' }}
          >
            <Plus className="w-4 h-4" />
            <span>Новый проект</span>
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filteredProjects.map((project) => {
          const pTasks = tasks.filter((t) => t.projectId === project.id);
          const actualTotal = tasks.length > 0 ? pTasks.length : (project.totalTasks || 0);

          let completedScore = 0;
          pTasks.forEach((t) => {
            if (t.subtasks && t.subtasks.length > 0) {
              completedScore += t.subtasks.filter((s) => s.isCompleted).length / t.subtasks.length;
            } else if (t.status === 'completed') {
              completedScore += 1;
            }
          });

          const actualProgress = pTasks.length > 0
            ? Math.round((completedScore / pTasks.length) * 100)
            : (project.progress || 0);

          return (
            <div
              key={project.id}
              className="p-5 rounded-2xl border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: `${project.color || 'var(--primary)'}1a`, color: project.color || 'var(--primary)' }}
                  >
                    <Code2 className="w-5 h-5" />
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(project)}
                      title="Редактировать проект"
                      className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onArchiveProject(project.id)}
                      title={project.status === 'archived' ? 'Восстановить' : 'В архив'}
                      className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    >
                      <Archive className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingProjectId(project.id)}
                      title="Удалить проект"
                      className="p-1 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-4 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-semibold text-slate-900 dark:text-white tracking-tight truncate">
                      {project.name}
                    </h3>
                    {project.category && (
                      <span className="text-[10px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500 font-medium shrink-0">
                        {project.category}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 min-h-[2rem]">
                    {project.description || 'Описание проекта пока не добавлено'}
                  </p>
                </div>
              </div>

              <div className="mt-6">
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

                <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onNavigate('tasks', project.id)}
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
        })}
      </div>

      <ProjectModal
        isOpen={isModalOpen}
        projectToEdit={editingProject}
        onClose={() => {
          setIsModalOpen(false);
          setEditingProject(null);
        }}
        onSubmit={handleSubmitModal}
      />

      <ConfirmModal
        isOpen={Boolean(deletingProjectId)}
        title="Удаление проекта"
        message={`Вы действительно хотите удалить проект «${projectToDelete?.name || ''}»? Все связанные с ним задачи, заметки и версии документации будут удалены безвозвратно.`}
        confirmText="Удалить проект"
        onConfirm={() => {
          if (deletingProjectId) {
            onDeleteProject(deletingProjectId);
          }
          setDeletingProjectId(null);
        }}
        onClose={() => setDeletingProjectId(null)}
      />
    </div>
  );
};
