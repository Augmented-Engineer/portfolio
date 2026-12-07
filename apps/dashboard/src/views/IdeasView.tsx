import React, { useState } from 'react';
import { Plus, FolderKanban, Columns3, LayoutGrid } from 'lucide-react';
import { Idea, Project } from '../types';
import { KanbanColumn } from '../components/ideas/KanbanColumn';
import { IdeaModal } from '../components/ideas/IdeaModal';
import { ConfirmModal } from '../components/common/ConfirmModal';
import { Badge } from '../components/common/Badge';
import { ArrowRight, Edit2, Trash2 } from 'lucide-react';

interface IdeasViewProps {
  ideas: Idea[];
  projects: Project[];
  onCreateIdeaDetailed: (ideaData: Omit<Idea, 'id'>) => void;
  onUpdateIdea: (id: string, updates: Partial<Omit<Idea, 'id'>>) => void;
  onUpdateIdeaStatus: (id: string, status: Idea['status']) => void;
  onDeleteIdea: (id: string) => void;
}

export const IdeasView: React.FC<IdeasViewProps> = ({
  ideas,
  projects,
  onCreateIdeaDetailed,
  onUpdateIdea,
  onUpdateIdeaStatus,
  onDeleteIdea,
}) => {
  const [selectedProjectId, setSelectedProjectId] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'kanban' | 'grid'>('kanban');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingIdea, setEditingIdea] = useState<Idea | null>(null);
  const [deletingIdeaId, setDeletingIdeaId] = useState<string | null>(null);

  const getProjectName = (projectId: string) => {
    const p = projects.find((item) => item.id === projectId);
    return p ? p.name : 'Общее';
  };

  const filteredIdeas = (ideas || []).filter((idea) => {
    if (selectedProjectId !== 'all' && idea.projectId !== selectedProjectId) {
      return false;
    }
    return true;
  });

  const currentProject = projects.find((p) => p.id === selectedProjectId);

  const newIdeas = filteredIdeas.filter((i) => i.status === 'new');
  const inProgressIdeas = filteredIdeas.filter((i) => i.status === 'in-progress');
  const completedIdeas = filteredIdeas.filter((i) => i.status === 'completed');

  const nextStatus = (current: Idea['status']): Idea['status'] => {
    if (current === 'new') return 'in-progress';
    if (current === 'in-progress') return 'completed';
    return 'new';
  };

  const handleOpenCreate = () => {
    setEditingIdea(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (idea: Idea) => {
    setEditingIdea(idea);
    setIsModalOpen(true);
  };

  const handleSubmitModal = (data: Omit<Idea, 'id'>) => {
    if (editingIdea) {
      onUpdateIdea(editingIdea.id, data);
    } else {
      onCreateIdeaDetailed(data);
    }
  };

  return (
    <div className="space-y-6">
      {/* Шапка страницы */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Банк идей
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {selectedProjectId === 'all'
              ? `Всего идей: ${ideas?.length || 0}`
              : `Проект «${currentProject?.name}»: ${filteredIdeas.length} идей`}
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          {/* Переключатель Доска / Сетка */}
          <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setViewMode('kanban')}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                viewMode === 'kanban'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs'
                  : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
              }`}
              title="Канбан-доска"
            >
              <Columns3 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs'
                  : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
              }`}
              title="Сетка карточек"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleOpenCreate}
            className="flex items-center gap-2 px-4 py-2 text-white rounded-xl text-sm font-medium transition-opacity hover:opacity-90 cursor-pointer shadow-xs"
            style={{ backgroundColor: 'var(--primary)' }}
          >
            <Plus className="w-4 h-4" />
            <span>{selectedProjectId !== 'all' ? `Идея в ${currentProject?.name}` : 'Новая идея'}</span>
          </button>
        </div>
      </header>

      {/* Панель выбора проекта */}
      <section aria-label="Выбор проекта" className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        <button
          type="button"
          onClick={() => setSelectedProjectId('all')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-medium transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
            selectedProjectId === 'all'
              ? 'text-white shadow-xs'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
          }`}
          style={selectedProjectId === 'all' ? { backgroundColor: 'var(--primary)' } : undefined}
        >
          <span>Все проекты</span>
          <span
            className={`text-[10px] px-1.5 py-0.2 rounded-full ${
              selectedProjectId === 'all'
                ? 'bg-white/20 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
            }`}
          >
            {ideas?.length || 0}
          </span>
        </button>

        {projects.map((proj) => {
          const count = (ideas || []).filter((i) => i.projectId === proj.id).length;
          const isSelected = selectedProjectId === proj.id;

          return (
            <button
              key={proj.id}
              type="button"
              onClick={() => setSelectedProjectId(proj.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-medium transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
                isSelected
                  ? 'text-white shadow-xs'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
              style={isSelected ? { backgroundColor: 'var(--primary)' } : undefined}
            >
              <FolderKanban className="w-3.5 h-3.5 opacity-70" />
              <span>{proj.name}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                  isSelected
                    ? 'bg-white/20 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </section>

      {/* 1. Режим Канбан-доски */}
      {viewMode === 'kanban' ? (
        <section aria-label="Канбан-доска идей" className="grid grid-cols-1 md:grid-cols-3 gap-5 items-start">
          <KanbanColumn
            status="new"
            title="Новые идеи"
            count={newIdeas.length}
            ideas={newIdeas}
            projects={projects}
            onDropIdea={onUpdateIdeaStatus}
            onEditIdea={handleOpenEdit}
            onDeleteIdea={(id) => setDeletingIdeaId(id)}
            onNextStatus={(id, cur) => onUpdateIdeaStatus(id, nextStatus(cur))}
          />
          <KanbanColumn
            status="in-progress"
            title="В планах / В работе"
            count={inProgressIdeas.length}
            ideas={inProgressIdeas}
            projects={projects}
            onDropIdea={onUpdateIdeaStatus}
            onEditIdea={handleOpenEdit}
            onDeleteIdea={(id) => setDeletingIdeaId(id)}
            onNextStatus={(id, cur) => onUpdateIdeaStatus(id, nextStatus(cur))}
          />
          <KanbanColumn
            status="completed"
            title="Реализовано"
            count={completedIdeas.length}
            ideas={completedIdeas}
            projects={projects}
            onDropIdea={onUpdateIdeaStatus}
            onEditIdea={handleOpenEdit}
            onDeleteIdea={(id) => setDeletingIdeaId(id)}
            onNextStatus={(id, cur) => onUpdateIdeaStatus(id, nextStatus(cur))}
          />
        </section>
      ) : (
        /* 2. Режим сетки карточек */
        <section aria-label="Сетка идей" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredIdeas.map((idea) => (
            <article
              key={idea.id}
              className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition-all flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <Badge label={getProjectName(idea.projectId)} variant="blue" />
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(idea)}
                      aria-label="Редактировать идею"
                      className="p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingIdeaId(idea.id)}
                      aria-label="Удалить идею"
                      className="p-1 rounded text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <h3 className="font-semibold text-slate-800 dark:text-white text-base mb-1.5">
                  {idea.title}
                </h3>

                {idea.description ? (
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3 mb-4">
                    {idea.description}
                  </p>
                ) : (
                  <p className="text-xs text-slate-400 italic mb-4">Без описания</p>
                )}
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
                <span className="text-[11px] font-semibold text-slate-500">
                  {idea.status === 'completed' ? 'Реализовано' : idea.status === 'in-progress' ? 'В планах' : 'Новая'}
                </span>
                <button
                  type="button"
                  onClick={() => onUpdateIdeaStatus(idea.id, nextStatus(idea.status))}
                  className="flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
                >
                  <span>След. статус</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </article>
          ))}
        </section>
      )}

      {/* Модальные окна */}
      <IdeaModal
        isOpen={isModalOpen}
        projects={projects}
        ideaToEdit={editingIdea}
        defaultProjectId={selectedProjectId !== 'all' ? selectedProjectId : undefined}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSubmitModal}
      />

      <ConfirmModal
        isOpen={Boolean(deletingIdeaId)}
        title="Удаление идеи"
        message="Вы уверены, что хотите удалить эту идею из банка идей?"
        confirmText="Удалить идею"
        onConfirm={() => {
          if (deletingIdeaId) onDeleteIdea(deletingIdeaId);
          setDeletingIdeaId(null);
        }}
        onClose={() => setDeletingIdeaId(null)}
      />
    </div>
  );
};
