import React, { useState, useRef, useEffect } from 'react';
import { 
  CheckSquare, FileText, Lightbulb, CheckCircle2, Circle, 
  Plus, X, ChevronRight, CheckSquare2, Clock 
} from 'lucide-react';
import { Task, Note, Idea, Project } from '../../types';
import { Badge } from '../common/Badge';

interface QuickTasksTabProps {
  tasks: Task[];
  notes: Note[];
  ideas: Idea[];
  projects: Project[];
  selectedProjectId: string | null;
  onClearProjectFilter: () => void;
  onToggleTask: (id: string) => void;
  onToggleSubTask?: (taskId: string, subTaskId: string) => void;
  onAddTask: (title: string, projectId: string) => void;
  onAddNote?: (title: string, content: string, projectId: string) => void;
  onAddIdea?: (title: string, projectId: string) => void;
  onNavigateTasks: () => void;
  onNavigateNotes: () => void;
  onNavigateIdeas: () => void;
}

type TabType = 'tasks' | 'notes' | 'ideas';

export const QuickTasksTab: React.FC<QuickTasksTabProps> = ({
  tasks,
  notes,
  ideas,
  projects,
  selectedProjectId,
  onClearProjectFilter,
  onToggleTask,
  onToggleSubTask,
  onAddTask,
  onAddNote,
  onAddIdea,
  onNavigateTasks,
  onNavigateNotes,
  onNavigateIdeas }) => {
  const [activeTab, setActiveTab] = useState<TabType>('tasks');
  const [quickInput, setQuickInput] = useState('');
  const [expandedTaskIds, setExpandedTaskIds] = useState<{ [id: string]: boolean }>({});

  const [indicatorStyle, setIndicatorStyle] = useState({ left: 0, width: 0 });
  const tabRefs = useRef<{ [key in TabType]: HTMLButtonElement | null }>({
    tasks: null,
    notes: null,
    ideas: null });

  useEffect(() => {
    const currentTabEl = tabRefs.current[activeTab];
    if (currentTabEl) {
      setIndicatorStyle({
        left: currentTabEl.offsetLeft,
        width: currentTabEl.offsetWidth });
    }
  }, [activeTab]);

  const toggleExpand = (id: string) => {
    setExpandedTaskIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickInput.trim()) return;

    const targetProjectId = selectedProjectId || projects[0]?.id || 'proj-1';

    if (activeTab === 'tasks') {
      onAddTask(quickInput.trim(), targetProjectId);
    } else if (activeTab === 'notes' && onAddNote) {
      onAddNote(quickInput.trim(), '', targetProjectId);
    } else if (activeTab === 'ideas' && onAddIdea) {
      onAddIdea(quickInput.trim(), targetProjectId);
    }

    setQuickInput('');
  };

  const getProjectName = (projectId: string) => {
    const p = projects.find((item) => item.id === projectId);
    return p ? p.name : 'Общее';
  };

  const selectedProject = projects.find((p) => p.id === selectedProjectId);

  return (
    <section aria-labelledby="quick-section-heading" className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
      {/* Шапка табов */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3 gap-3">
        <div className="relative flex gap-6 text-sm">
          <button
            ref={(el) => { tabRefs.current.tasks = el; }}
            type="button"
            onClick={() => setActiveTab('tasks')}
            className={`pb-2 font-medium transition-colors cursor-pointer flex items-center gap-2 ${
              activeTab === 'tasks'
                ? 'text-slate-900 dark:text-white font-semibold'
                : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            <CheckSquare className="w-4 h-4" />
            <span>Задачи и модули ({tasks.length})</span>
          </button>

          <button
            ref={(el) => { tabRefs.current.notes = el; }}
            type="button"
            onClick={() => setActiveTab('notes')}
            className={`pb-2 font-medium transition-colors cursor-pointer flex items-center gap-2 ${
              activeTab === 'notes'
                ? 'text-slate-900 dark:text-white font-semibold'
                : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Заметки ({notes.length})</span>
          </button>

          <button
            ref={(el) => { tabRefs.current.ideas = el; }}
            type="button"
            onClick={() => setActiveTab('ideas')}
            className={`pb-2 font-medium transition-colors cursor-pointer flex items-center gap-2 ${
              activeTab === 'ideas'
                ? 'text-slate-900 dark:text-white font-semibold'
                : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            <Lightbulb className="w-4 h-4" />
            <span>Идеи ({ideas.length})</span>
          </button>

          <span
            className="absolute -bottom-[13px] h-0.5 rounded-full transition-all duration-300 ease-out pointer-events-none"
            style={{
              left: `${indicatorStyle.left}px`,
              width: `${indicatorStyle.width}px`,
              backgroundColor: 'var(--primary)' }}
          />
        </div>

        {selectedProjectId && (
          <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-xl text-xs">
            <span className="text-slate-500">Проект:</span>
            <span className="font-semibold text-slate-800 dark:text-white">{selectedProject?.name}</span>
            <button
              type="button"
              onClick={onClearProjectFilter}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer ml-1"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Форма быстрого добавления */}
      <form onSubmit={handleQuickAdd} className="mt-4 flex gap-2">
        <input
          type="text"
          value={quickInput}
          onChange={(e) => setQuickInput(e.target.value)}
          placeholder={
            activeTab === 'tasks'
              ? `Быстрая задача в «${selectedProject?.name || 'Общее'}»...`
              : activeTab === 'notes'
              ? 'Новая быстрая заметка...'
              : 'Новая идея...'
          }
          className="flex-1 px-3.5 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] text-slate-800 dark:text-white"
        />
        <button
          type="submit"
          className="px-4 py-2 rounded-xl text-xs font-semibold text-white transition-opacity hover:opacity-90 flex items-center gap-1.5 cursor-pointer shrink-0"
          style={{ backgroundColor: 'var(--primary)' }}
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Добавить</span>
        </button>
      </form>

      {/* Список контента с подзадачами */}
      <div className="mt-4">
        {activeTab === 'tasks' && (
          <div className="space-y-2">
            {tasks.slice(0, 6).map((task) => {
              const isDone = task.status === 'completed';
              const hasSubs = task.subtasks && task.subtasks.length > 0;
              const completedSubs = task.subtasks?.filter((s) => s.isCompleted).length || 0;
              const isExpanded = expandedTaskIds[task.id];

              return (
                <div
                  key={task.id}
                  className="p-3 rounded-xl border border-slate-100 dark:border-slate-800/80 hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5 min-w-0 pr-3">
                      {hasSubs && (
                        <button
                          type="button"
                          onClick={() => toggleExpand(task.id)}
                          className="p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                        >
                          <ChevronRight className={`w-3.5 h-3.5 transition-transform duration-200 ease-in-out ${isExpanded ? 'rotate-90 text-slate-700 dark:text-slate-200' : ''}`} />
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => onToggleTask(task.id)}
                        className="text-slate-400 hover:opacity-80 transition-opacity cursor-pointer shrink-0"
                      >
                        {isDone ? (
                          <CheckCircle2 className="w-4 h-4" style={{ color: 'var(--primary)' }} />
                        ) : (
                          <Circle className="w-4 h-4 text-slate-400" />
                        )}
                      </button>

                      <span
                        className={`text-xs font-medium truncate ${
                          isDone
                            ? 'line-through text-slate-400 dark:text-slate-500'
                            : 'text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        {task.title}
                      </span>

                      <Badge label={getProjectName(task.projectId)} variant="blue" />

                      {hasSubs && (
                        <span className="flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.2 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                          <CheckSquare2 className="w-3 h-3" />
                          <span>{completedSubs}/{task.subtasks!.length}</span>
                        </span>
                      )}
                    </div>

                    {task.dueDate && (
                      <span className="text-[11px] text-slate-400 shrink-0 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {task.dueDate}
                      </span>
                    )}
                  </div>

                  {/* Раскрывающийся список подзадач на главной */}
                  {hasSubs && isExpanded && (
                    <div className="mt-2.5 ml-7 pl-3 border-l-2 border-slate-200 dark:border-slate-800 space-y-1.5 animate-in fade-in duration-100">
                      {task.subtasks!.map((sub) => (
                        <div
                          key={sub.id}
                          onClick={() => onToggleSubTask && onToggleSubTask(task.id, sub.id)}
                          className="flex items-center gap-2 p-1 rounded hover:bg-slate-100/50 dark:hover:bg-slate-800/40 cursor-pointer text-xs"
                        >
                          {sub.isCompleted ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                          ) : (
                            <Circle className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          )}
                          <span
                            className={`truncate ${
                              sub.isCompleted
                                ? 'line-through text-slate-400'
                                : 'text-slate-700 dark:text-slate-300'
                            }`}
                          >
                            {sub.title}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            <div className="pt-2 text-right">
              <button
                type="button"
                onClick={onNavigateTasks}
                className="text-xs font-medium hover:underline cursor-pointer"
                style={{ color: 'var(--primary)' }}
              >
                Все задачи ({tasks.length}) &rarr;
              </button>
            </div>
          </div>
        )}

        {activeTab === 'notes' && (
          <div className="space-y-2">
            {notes.slice(0, 4).map((note) => (
              <div
                key={note.id}
                className="p-3 rounded-xl border border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs"
              >
                <div className="min-w-0 pr-2">
                  <h4 className="font-semibold text-slate-800 dark:text-slate-200 truncate">{note.title}</h4>
                  <p className="text-[11px] text-slate-400 truncate mt-0.5">{note.content || 'Пустая заметка'}</p>
                </div>
                <div className="shrink-0"><Badge label={getProjectName(note.projectId || '')} variant="blue" /></div>
              </div>
            ))}
            <div className="pt-2 text-right">
              <button
                type="button"
                onClick={onNavigateNotes}
                className="text-xs font-medium hover:underline cursor-pointer"
                style={{ color: 'var(--primary)' }}
              >
                Все заметки ({notes.length}) &rarr;
              </button>
            </div>
          </div>
        )}

        {activeTab === 'ideas' && (
          <div className="space-y-2">
            {ideas.slice(0, 4).map((idea) => (
              <div
                key={idea.id}
                className="p-3 rounded-xl border border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs"
              >
                <div className="min-w-0 pr-2">
                  <h4 className="font-semibold text-slate-800 dark:text-slate-200 truncate">{idea.title}</h4>
                  <p className="text-[11px] text-slate-400 truncate mt-0.5">{idea.description || 'Без описания'}</p>
                </div>
                <Badge label={getProjectName(idea.projectId)} variant="blue" />
              </div>
            ))}
            <div className="pt-2 text-right">
              <button
                type="button"
                onClick={onNavigateIdeas}
                className="text-xs font-medium hover:underline cursor-pointer"
                style={{ color: 'var(--primary)' }}
              >
                Все идеи ({ideas.length}) &rarr;
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
