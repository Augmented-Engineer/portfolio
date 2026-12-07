import React, { useState, useEffect, useRef } from 'react';
import {
  CheckSquare,
  FileText,
  Lightbulb,
  Plus,
  ArrowRight,
  ChevronRight,
  Clock,
  CheckCircle2,
  Circle,
} from 'lucide-react';
import { AppData, NavigationTab } from '../types';
import { ProjectCard } from '../components/dashboard/ProjectCard';
import { CalendarWidget } from '../components/dashboard/CalendarWidget';
import { UpcomingEventsWidget } from '../components/dashboard/UpcomingEventsWidget';

interface DashboardViewProps {
  data: AppData;
  onToggleTask: (id: string) => void;
  onToggleSubTask: (taskId: string, subTaskId: string) => void;
  onAddTask: (title: string, projectId: string) => void;
  onAddNote: (title: string, content: string, projectId?: string) => void;
  onAddIdea: (title: string, projectId: string) => void;
  onNavigate: (tab: NavigationTab, projectId?: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  data,
  onToggleTask,
  onToggleSubTask,
  onAddTask,
  onAddNote: _onAddNote,
  onAddIdea: _onAddIdea,
  onNavigate }) => {
  const [activeTab, setActiveTab] = useState<'tasks' | 'notes' | 'ideas'>('tasks');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [quickTaskTitle, setQuickTaskTitle] = useState('');
  const [expandedTasks, setExpandedTasks] = useState<Record<string, boolean>>({});

  // Состояния для разворачивания календаря и создания событий

  const projectsRowRef = useRef<HTMLDivElement | null>(null);

  // Исключаем архивированные проекты
  const activeProjects = data.projects.filter((p) => p.status !== 'archived');
  const activeProjectIds = new Set(activeProjects.map((p) => p.id));

  // Исключаем задачи, заметки и идеи архивированных проектов
  const activeTasks = data.tasks.filter((t) => !t.projectId || activeProjectIds.has(t.projectId));
  const activeNotes = data.notes.filter((n) => !n.projectId || activeProjectIds.has(n.projectId));
  const activeIdeas = (data.ideas || []).filter((i) => !i.projectId || activeProjectIds.has(i.projectId));

  // Плавная прокрутка строки проектов колесиком мыши
  useEffect(() => {
    const el = projectsRowRef.current;
    if (!el) return;

    const onWheelNative = (e: WheelEvent) => {
      if (e.deltaY !== 0) {
        e.preventDefault();
        el.scrollBy({
          left: e.deltaY * 1.5,
          behavior: 'smooth' });
      }
    };

    el.addEventListener('wheel', onWheelNative, { passive: false });
    return () => el.removeEventListener('wheel', onWheelNative);
  }, []);

  const handleSelectProject = (projectId: string) => {
    setSelectedProjectId((prev) => (prev === projectId ? null : projectId));
  };

  const handleQuickTaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTaskTitle.trim()) return;
    onAddTask(quickTaskTitle.trim(), selectedProjectId || (activeProjects[0]?.id || ''));
    setQuickTaskTitle('');
  };

  const toggleTaskExpand = (taskId: string) => {
    setExpandedTasks((prev) => ({ ...prev, [taskId]: !prev[taskId] }));
  };

  // Фильтрация элементов по выбранному проекту
  const displayedTasks = selectedProjectId
    ? activeTasks.filter((t) => t.projectId === selectedProjectId)
    : activeTasks;

  const displayedNotes = selectedProjectId
    ? activeNotes.filter((n) => n.projectId === selectedProjectId)
    : activeNotes;

  const displayedIdeas = selectedProjectId
    ? activeIdeas.filter((i) => i.projectId === selectedProjectId)
    : activeIdeas;

  return (
    <div className="space-y-8">
      {/* Приветственный блок */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
          Привет, это твоя панель проектов
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Здесь ты можешь отслеживать прогресс, вести заметки, сохранять идеи и держать всё важное в одном месте.
        </p>
      </div>

      {/* Горизонтальная лента проектов */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-baseline gap-2">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Проекты
            </h2>
            <span className="hidden sm:inline text-xs text-slate-400">
              (нажмите для фильтрации)
            </span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('projects')}
            className="text-xs text-indigo-500 hover:text-indigo-400 flex items-center gap-1 transition-colors cursor-pointer shrink-0 ml-auto"
          >
            <span>Все проекты</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {activeProjects.length === 0 ? (
          <div className="p-8 text-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 text-slate-400 text-xs">
            Нет активных проектов. Создайте новый или восстановите из архива.
          </div>
        ) : (
          <div
            ref={projectsRowRef}
            className="flex gap-4 overflow-x-auto pb-1 scroll-smooth overscroll-x-contain scrollbar-none [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
          >
            {activeProjects.map((project) => (
              <div key={project.id} className="w-[300px] shrink-0">
                <ProjectCard
                  project={project}
                  tasks={activeTasks}
                  isSelected={selectedProjectId === project.id}
                  onSelect={() => handleSelectProject(project.id)}
                  onNavigateTasks={(pId) => onNavigate('tasks', pId)}
                />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Основной двухколоночный контент */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
        {/* Левая колонка: Задачи / Заметки / Идеи */}
        <section className="xl:col-span-2 min-w-0 bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-5 shadow-xs space-y-5">
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800/80 pb-3 overflow-x-auto no-scrollbar">
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setActiveTab('tasks')}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                  activeTab === 'tasks'
                    ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white ring-1 ring-slate-200 dark:ring-slate-700'
                    : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                }`}
              >
                <CheckSquare className="w-4 h-4" />
                <span>Задачи ({activeTasks.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('notes')}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                  activeTab === 'notes'
                    ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white ring-1 ring-slate-200 dark:ring-slate-700'
                    : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                }`}
              >
                <FileText className="w-4 h-4" />
                <span>Заметки ({activeNotes.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('ideas')}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                  activeTab === 'ideas'
                    ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white ring-1 ring-slate-200 dark:ring-slate-700'
                    : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                }`}
              >
                <Lightbulb className="w-4 h-4" />
                <span>Идеи ({activeIdeas.length})</span>
              </button>
            </div>

            {selectedProjectId && (
              <button
                type="button"
                onClick={() => setSelectedProjectId(null)}
                className="text-xs text-rose-500 hover:text-rose-400 transition-colors cursor-pointer shrink-0 font-medium whitespace-nowrap"
              >
                Сбросить фильтр
              </button>
            )}
          </div>

          {activeTab === 'tasks' && (
            <div className="space-y-4">
              <form onSubmit={handleQuickTaskSubmit} className="flex gap-2">
                <input
                  type="text"
                  value={quickTaskTitle}
                  onChange={(e) => setQuickTaskTitle(e.target.value)}
                  placeholder={
                    selectedProjectId
                      ? `Быстрая задача в «${activeProjects.find((p) => p.id === selectedProjectId)?.name}»...`
                      : 'Быстрая задача в «Общее»...'
                  }
                  className="flex-1 px-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/80 rounded-xl text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
                />
                <button
                  type="submit"
                  className="flex items-center gap-1.5 px-4 py-2.5 text-white rounded-xl text-xs font-medium transition-opacity hover:opacity-90 cursor-pointer shrink-0 shadow-xs"
                  style={{ backgroundColor: 'var(--primary)' }}
                >
                  <Plus className="w-4 h-4" />
                  <span>Добавить</span>
                </button>
              </form>

              <div className="space-y-2">
                {displayedTasks.length === 0 ? (
                  <div className="py-8 text-center text-xs text-slate-400">
                    Нет актуальных задач
                  </div>
                ) : (
                  displayedTasks.map((task) => {
                    const proj = activeProjects.find((p) => p.id === task.projectId);
                    const isCompleted = task.status === 'completed';
                    const hasSubtasks = task.subtasks && task.subtasks.length > 0;
                    const isExpanded = Boolean(expandedTasks[task.id]);
                    const doneSubs = (task.subtasks || []).filter((s) => s.isCompleted).length;

                      return (
                        <div
                          key={task.id}
                          className="p-3 rounded-xl border border-slate-100 dark:border-slate-800/80 hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors"
                        >
                          <div className="flex items-start gap-2.5 min-w-0">
                            {/* Левый блок: шеврон + чекбокс */}
                            <div className="flex items-center gap-1 shrink-0 pt-0.5">
                              {hasSubtasks ? (
                                <button
                                  type="button"
                                  onClick={() => toggleTaskExpand(task.id)}
                                  className="p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors cursor-pointer"
                                >
                                  <ChevronRight className={`w-4 h-4 transition-transform duration-200 ease-in-out ${isExpanded ? 'rotate-90 text-slate-700 dark:text-slate-200' : ''}`} />
                                </button>
                              ) : (
                                <span className="w-6" />
                              )}

                              <button
                                type="button"
                                onClick={() => onToggleTask(task.id)}
                                className="transition-transform hover:scale-110 active:scale-95 cursor-pointer shrink-0"
                              >
                                {isCompleted ? (
                                  <CheckCircle2
                                    className="w-5 h-5 transition-colors"
                                    style={{ color: 'var(--primary)' }}
                                  />
                                ) : (
                                  <Circle className="w-5 h-5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors" />
                                )}
                              </button>
                            </div>

                            {/* Правый блок: заголовок + мета-информация */}
                            <div className="flex-1 min-w-0">
                              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-2">
                                <span
                                  onClick={() => onToggleTask(task.id)}
                                  className={`text-xs font-medium leading-snug break-words cursor-pointer select-none hover:opacity-80 transition-opacity ${
                                    isCompleted
                                      ? 'line-through text-slate-400 dark:text-slate-500'
                                      : 'text-slate-800 dark:text-slate-200'
                                  }`}
                                >
                                  {task.title}
                                </span>

                                {/* Мета-бейджи и дата */}
                                <div className="flex items-center gap-2 flex-wrap shrink-0 mt-0.5 sm:mt-0">
                                  {proj && (
                                    <span
                                      onClick={() => onNavigate('tasks', proj.id)}
                                      className="inline-flex items-center text-[10px] px-1.5 py-0.5 rounded-md font-medium shrink-0 cursor-pointer hover:underline"
                                      style={{
                                        backgroundColor: `${proj.color || 'var(--primary)'}15`,
                                        color: proj.color || 'var(--primary)',
                                      }}
                                    >
                                      {proj.name}
                                    </span>
                                  )}

                                  {hasSubtasks && (
                                    <span className="text-[10px] text-slate-400 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded shrink-0">
                                      {doneSubs}/{task.subtasks!.length}
                                    </span>
                                  )}

                                  {task.dueDate && (
                                    <div className="flex items-center gap-1 text-[11px] text-slate-400 shrink-0">
                                      <Clock className="w-3 h-3" />
                                      <span>{task.dueDate}</span>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Плавный аккордеон подзадач */}
                          {hasSubtasks && (
                            <div
                              style={{
                                display: 'grid',
                                gridTemplateRows: isExpanded ? '1fr' : '0fr',
                                transition: 'grid-template-rows 200ms ease-in-out, opacity 180ms ease-in-out, margin-top 200ms ease-in-out',
                                opacity: isExpanded ? 1 : 0,
                                marginTop: isExpanded ? '0.625rem' : '0',
                              }}
                            >
                              <div className="overflow-hidden">
                                <div className="pl-8 space-y-1.5 border-t border-slate-100 dark:border-slate-800/50 pt-2">
                                  {task.subtasks!.map((sub) => (
                                    <div
                                      key={sub.id}
                                      onClick={() => onToggleSubTask(task.id, sub.id)}
                                      className="flex items-center gap-2 text-xs cursor-pointer select-none hover:opacity-85 transition-opacity"
                                    >
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          onToggleSubTask(task.id, sub.id);
                                        }}
                                        className="transition-transform hover:scale-110 active:scale-95 cursor-pointer shrink-0"
                                      >
                                        {sub.isCompleted ? (
                                          <CheckCircle2
                                            className="w-4 h-4 transition-colors"
                                            style={{ color: 'var(--primary)' }}
                                          />
                                        ) : (
                                          <Circle className="w-4 h-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors" />
                                        )}
                                      </button>
                                      <span
                                        className={`truncate ${
                                          sub.isCompleted
                                            ? 'line-through text-slate-400 dark:text-slate-500'
                                            : 'text-slate-700 dark:text-slate-300'
                                        }`}
                                      >
                                        {sub.title}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                  })
                )}
              </div>

              <div className="pt-2 text-right">
                <button
                  type="button"
                  onClick={() => onNavigate('tasks', selectedProjectId || undefined)}
                  className="text-xs text-indigo-500 hover:text-indigo-400 font-medium cursor-pointer inline-flex items-center gap-1"
                >
                  <span>Все задачи ({activeTasks.length}) &rarr;</span>
                </button>
              </div>
            </div>
          )}

          {activeTab === 'notes' && (
            <div className="space-y-3">
              {displayedNotes.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-400">
                  Нет заметок для отображения
                </div>
              ) : (
                displayedNotes.map((note) => (
                  <div
                    key={note.id}
                    className="p-3.5 bg-slate-50/50 dark:bg-slate-800/30 border border-slate-200/80 dark:border-slate-800/60 rounded-xl"
                  >
                    <h4 className="text-xs font-semibold text-slate-900 dark:text-white">
                      {note.title}
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                      {note.content}
                    </p>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'ideas' && (
            <div className="space-y-3">
              {displayedIdeas.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-400">
                  Нет идей для отображения
                </div>
              ) : (
                displayedIdeas.map((idea) => (
                  <div
                    key={idea.id}
                    className="p-3.5 bg-slate-50/50 dark:bg-slate-800/30 border border-slate-200/80 dark:border-slate-800/60 rounded-xl flex items-center justify-between gap-3"
                  >
                    <span className="text-xs font-medium text-slate-800 dark:text-slate-200">
                      {idea.title}
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-md bg-slate-200/60 dark:bg-slate-700/60 text-slate-600 dark:text-slate-300 uppercase font-mono">
                      {idea.status}
                    </span>
                  </div>
                ))
              )}
            </div>
          )}
        </section>

        {/* Правая колонка: Календарь с разворачиванием и виджет событий */}
        <section className="space-y-5">
          <CalendarWidget
            tasks={activeTasks}
            projects={activeProjects}
            onToggleTask={onToggleTask}
            
          />

          <UpcomingEventsWidget
            tasks={activeTasks}
            projects={activeProjects}
            onToggleTask={onToggleTask}
            onNavigateTasks={(pId?: string) => onNavigate('tasks', pId)}
          />
        </section>
      </div>

    </div>
  );
};