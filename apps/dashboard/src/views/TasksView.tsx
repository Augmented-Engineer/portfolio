import React, { useState, useRef, useEffect } from 'react';
import { Plus, CheckCircle2, Circle, Trash2, FolderKanban, Edit2, ChevronRight, CheckSquare2 } from 'lucide-react';
import { Task, Project, Priority, SubTask } from '../types';
import { Badge } from '../components/common/Badge';
import { TaskModal } from '../components/tasks/TaskModal';
import { ConfirmModal } from '../components/common/ConfirmModal';

interface TasksViewProps {
  initialProjectId?: string;
  tasks: Task[];
  projects: Project[];
  onToggleTask: (id: string) => void;
  onAddTaskDetailed: (
    title: string,
    projectId: string,
    priority: Priority,
    dueDate?: string,
    subtasks?: SubTask[]
  ) => void;
  onUpdateTask: (id: string, updates: Partial<Omit<Task, 'id'>>) => void;
  onToggleSubTask?: (taskId: string, subTaskId: string) => void;
  onDeleteTask: (id: string) => void;
}

type FilterType = 'all' | 'today' | 'week' | 'month' | 'nodate';

export const TasksView: React.FC<TasksViewProps> = ({
  initialProjectId = 'all',
  tasks,
  projects,
  onToggleTask,
  onAddTaskDetailed,
  onUpdateTask,
  onToggleSubTask,
  onDeleteTask }) => {
  // Исключаем проекты со статусом 'archived'
  const activeProjects = projects.filter((p) => p.status !== 'archived');
  const activeProjectIds = new Set(activeProjects.map((p) => p.id));

  // Оставляем только задачи активных проектов (или общие без проекта)
  const availableTasks = tasks.filter(
    (t) => !t.projectId || activeProjectIds.has(t.projectId)
  );
  const [filter, setFilter] = useState<FilterType>('all');
  const [selectedProjectId, setSelectedProjectId] = useState<string>(initialProjectId);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deletingTaskId, setDeletingTaskId] = useState<string | null>(null);
    useEffect(() => {
    if (initialProjectId) {
      setSelectedProjectId(initialProjectId);
    }
  }, [initialProjectId]);
  const [expandedTaskIds, setExpandedTaskIds] = useState<{ [id: string]: boolean }>({});

  const [indicatorStyle, setIndicatorStyle] = useState({ left: 0, width: 0 });
  const filterRefs = useRef<{ [key: string]: HTMLButtonElement | null }>({});

  useEffect(() => {
    const el = filterRefs.current[filter];
    if (el) {
      setIndicatorStyle({
        left: el.offsetLeft,
        width: el.offsetWidth });
    }
  }, [filter]);

  const toggleExpand = (id: string) => {
    setExpandedTaskIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const getProjectName = (projectId: string) => {
    const p = projects.find((item) => item.id === projectId);
    return p ? p.name : 'Общее';
  };

  const priorityLabel = (p: Priority) => {
    switch (p) {
      case 'high':
        return 'Высокий';
      case 'medium':
        return 'Средний';
      default:
        return 'Низкий';
    }
  };

  const priorityVariant = (p: Priority) => {
    switch (p) {
      case 'high':
        return 'orange';
      case 'medium':
        return 'blue';
      default:
        return 'gray';
    }
  };

  const filteredTasks = availableTasks.filter((t) => {
    if (selectedProjectId !== 'all' && t.projectId !== selectedProjectId) {
      return false;
    }
    if (filter === 'today') return t.dueDate?.toLowerCase().includes('сегодня');
    if (filter === 'week') return t.dueDate && !t.dueDate.toLowerCase().includes('без');
    if (filter === 'nodate') return !t.dueDate || t.dueDate.toLowerCase().includes('без');
    return true;
  });

  const currentProject = projects.find((p) => p.id === selectedProjectId);

  const handleOpenCreate = () => {
    setEditingTask(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (task: Task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const handleSubmitModal = (
    title: string,
    projectId: string,
    priority: Priority,
    dueDate?: string,
    subtasks?: SubTask[]
  ) => {
    if (editingTask) {
      onUpdateTask(editingTask.id, { title, projectId, priority, dueDate, subtasks });
    } else {
      onAddTaskDetailed(title, projectId, priority, dueDate, subtasks);
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Все задачи и модули
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {selectedProjectId === 'all'
              ? `Всего задач: ${tasks.length} · Активных: ${availableTasks.filter((t) => t.status === 'pending').length}`
              : `Проект «${currentProject?.name}»: ${filteredTasks.length} задач`}
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreate}
          className="flex items-center gap-2 px-4 py-2 text-white rounded-xl text-sm font-medium transition-opacity hover:opacity-90 cursor-pointer self-start sm:self-auto shadow-xs"
          style={{ backgroundColor: 'var(--primary)' }}
        >
          <Plus className="w-4 h-4" />
          <span>{selectedProjectId !== 'all' ? `Модуль в ${currentProject?.name}` : 'Новый модуль / задача'}</span>
        </button>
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
          >{availableTasks.length}</span>
        </button>

        {projects.map((proj) => {
          const count = availableTasks.filter((t) => t.projectId === proj.id).length;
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

      {/* Фильтры дат */}
      <nav aria-label="Фильтры задач" className="relative border-b border-slate-200 dark:border-slate-800 pb-2">
        <div className="flex gap-6 text-sm">
          {(
            [
              { id: 'all', label: 'Все' },
              { id: 'today', label: 'Сегодня' },
              { id: 'week', label: 'Неделя' },
              { id: 'month', label: 'Месяц' },
              { id: 'nodate', label: 'Без срока' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              ref={(el) => { filterRefs.current[item.id] = el; }}
              type="button"
              onClick={() => setFilter(item.id)}
              className={`pb-2 font-medium transition-colors duration-200 cursor-pointer ${
                filter === item.id
                  ? 'text-slate-900 dark:text-white font-semibold'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
              style={filter === item.id ? { color: 'var(--primary)' } : undefined}
            >
              {item.label}
            </button>
          ))}
        </div>

        <span
          className="absolute -bottom-[1px] h-0.5 rounded-full transition-all duration-300 ease-out pointer-events-none"
          style={{
            left: `${indicatorStyle.left}px`,
            width: `${indicatorStyle.width}px`,
            backgroundColor: 'var(--primary)' }}
        />
      </nav>

      {/* Список задач с аккордеоном подзадач */}
      <section aria-labelledby="tasks-list-heading" className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-2">
        <h2 id="tasks-list-heading" className="sr-only">Список задач</h2>

        {filteredTasks.length > 0 ? (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800/60">
            {filteredTasks.map((task) => {
              const isDone = task.status === 'completed';
              const hasSubs = task.subtasks && task.subtasks.length > 0;
              const completedSubs = task.subtasks?.filter((s) => s.isCompleted).length || 0;
              const isExpanded = expandedTaskIds[task.id];

              return (
                <li key={task.id} className="p-3 sm:p-3.5 rounded-xl hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors group">
                  <div className="flex items-start gap-2.5 sm:gap-3 min-w-0">
                    {/* Кнопка подзадач */}
                    {hasSubs ? (
                      <button
                        type="button"
                        onClick={() => toggleExpand(task.id)}
                        className="p-1 -ml-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 shrink-0 mt-0.5"
                        title={isExpanded ? 'Свернуть подзадачи' : 'Раскрыть подзадачи'}
                      >
                        <ChevronRight className={`w-4 h-4 transition-transform duration-200 ease-in-out ${isExpanded ? 'rotate-90 text-slate-700 dark:text-slate-200' : ''}`} />
                      </button>
                    ) : (
                      <span className="w-2 shrink-0" />
                    )}

                    {/* Чекбокс выполнения */}
                    <button
                      type="button"
                      onClick={() => onToggleTask(task.id)}
                      className="text-slate-400 hover:opacity-80 transition-opacity cursor-pointer shrink-0 mt-0.5"
                    >
                      {isDone ? (
                        <CheckCircle2 className="w-5 h-5 text-indigo-500" style={{ color: 'var(--primary)' }} />
                      ) : (
                        <Circle className="w-5 h-5 text-slate-400" />
                      )}
                    </button>

                    {/* Контент задачи */}
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <span
                          onClick={() => onToggleTask(task.id)}
                          className={`text-xs sm:text-sm font-medium leading-snug break-words cursor-pointer select-none hover:opacity-80 transition-opacity ${
                            isDone
                              ? 'line-through text-slate-400 dark:text-slate-500'
                              : 'text-slate-800 dark:text-slate-200'
                          }`}
                        >
                          {task.title}
                        </span>

                        <div className="flex items-center gap-1 sm:opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(task)}
                            aria-label="Редактировать модуль"
                            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingTaskId(task.id)}
                            aria-label="Удалить модуль"
                            className="p-1 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-all cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Мета-бейджи на отдельной адаптивной строке */}
                      <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap text-xs">
                        <Badge label={getProjectName(task.projectId)} variant="blue" />

                        <Badge
                          label={priorityLabel(task.priority)}
                          variant={priorityVariant(task.priority)}
                        />

                        {hasSubs && (
                          <span className="flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 shrink-0">
                            <CheckSquare2 className="w-3 h-3" />
                            <span>{completedSubs}/{task.subtasks!.length}</span>
                          </span>
                        )}

                        {task.dueDate && (
                          <span className="text-[11px] text-slate-400 dark:text-slate-500 shrink-0 ml-auto sm:ml-0">
                            {task.dueDate}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                                      {/* Раскрывающийся список подзадач с плавной анимацией */}
                    {hasSubs && (
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateRows: isExpanded ? '1fr' : '0fr',
                          transition: 'grid-template-rows 200ms ease-in-out, opacity 180ms ease-in-out, margin-top 200ms ease-in-out',
                          opacity: isExpanded ? 1 : 0,
                          marginTop: isExpanded ? '0.5rem' : '0' }}
                      >
                        <div className="overflow-hidden">
                          <div className="ml-8 pl-4 border-l-2 border-slate-200 dark:border-slate-800 space-y-1.5 pt-1 pb-0.5">
                            {task.subtasks!.map((sub) => (
                              <div
                                key={sub.id}
                                onClick={() => onToggleSubTask && onToggleSubTask(task.id, sub.id)}
                                className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-slate-100/60 dark:hover:bg-slate-800/40 transition-colors cursor-pointer text-xs select-none"
                              >
                                {sub.isCompleted ? (
                                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                                ) : (
                                  <Circle className="w-4 h-4 text-slate-400 shrink-0" />
                                )}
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
                  </li>
                );
              })}
            </ul>
        ) : (
          <div className="p-12 text-center">
            <p className="text-sm text-slate-500">Задач в этой категории нет</p>
          </div>
        )}
      </section>

      <TaskModal
        isOpen={isModalOpen}
        projects={activeProjects}
        taskToEdit={editingTask}
        defaultProjectId={selectedProjectId !== 'all' ? selectedProjectId : undefined}
        onClose={() => setIsModalOpen(false)}
        onSubmit={(data) => handleSubmitModal(data.title, data.projectId, data.priority, data.dueDate, data.subtasks)}
      />

      <ConfirmModal
        isOpen={Boolean(deletingTaskId)}
        title="Удаление задачи / модуля"
        message="Вы уверены, что хотите удалить эту задачу со всеми подзадачами? Это действие необратимо."
        confirmText="Удалить"
        onConfirm={() => {
          if (deletingTaskId) onDeleteTask(deletingTaskId);
          setDeletingTaskId(null);
        }}
        onClose={() => setDeletingTaskId(null)}
      />
    </div>
  );
};
