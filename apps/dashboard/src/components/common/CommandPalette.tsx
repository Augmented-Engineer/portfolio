import React, { useState, useEffect, useRef, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { 
  Search, FolderKanban, CheckSquare, FileText, Lightbulb, 
  BookOpen, ArrowRight, CornerDownLeft, X 
} from 'lucide-react';
import { AppData, NavigationTab } from '../../types';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  data: AppData;
  onNavigate: (tab: NavigationTab) => void;
}

interface SearchResult {
  id: string;
  type: 'project' | 'task' | 'note' | 'idea' | 'doc';
  title: string;
  subtitle: string;
  tab: NavigationTab;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  data,
  onNavigate,
}) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [mounted, setMounted] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  const results: SearchResult[] = useMemo(() => {
    if (!query.trim() || !data) return [];
    const q = query.toLowerCase().trim();
    const list: SearchResult[] = [];

    // 1. Проекты
    (data.projects || []).forEach((p) => {
      const name = p?.name?.toLowerCase() || '';
      const desc = p?.description?.toLowerCase() || '';
      if (name.includes(q) || desc.includes(q)) {
        list.push({
          id: p.id,
          type: 'project',
          title: p.name || 'Без названия',
          subtitle: `Проект • Прогресс: ${p.progress ?? 0}%`,
          tab: 'projects',
        });
      }
    });

    // 2. Задачи
    (data.tasks || []).forEach((t) => {
      const title = t?.title?.toLowerCase() || '';
      if (title.includes(q)) {
        const proj = (data.projects || []).find((p) => p.id === t.projectId);
        list.push({
          id: t.id,
          type: 'task',
          title: t.title || 'Без названия',
          subtitle: `Задача • ${proj ? proj.name : 'Общее'} • ${t.status === 'completed' ? 'Выполнено' : t.dueDate || 'Без срока'}`,
          tab: 'tasks',
        });
      }
    });

    // 3. Заметки
    (data.notes || []).forEach((n) => {
      const title = n?.title?.toLowerCase() || '';
      const content = n?.content?.toLowerCase() || '';
      const tagsMatch = n?.tags?.some((t) => t?.toLowerCase().includes(q));

      if (title.includes(q) || content.includes(q) || tagsMatch) {
        list.push({
          id: n.id,
          type: 'note',
          title: n.title || 'Без названия',
          subtitle: `Заметка • ${n.tags && n.tags.length ? n.tags.join(', ') : 'Без тегов'}`,
          tab: 'notes',
        });
      }
    });

    // 4. Идеи
    (data.ideas || []).forEach((i) => {
      const title = i?.title?.toLowerCase() || '';
      const desc = i?.description?.toLowerCase() || '';
      if (title.includes(q) || desc.includes(q)) {
        list.push({
          id: i.id,
          type: 'idea',
          title: i.title || 'Без названия',
          subtitle: `Идея • Статус: ${i.status || 'new'}`,
          tab: 'ideas',
        });
      }
    });

    // 5. Документы
    (data.docs || []).forEach((d) => {
      const title = d?.title?.toLowerCase() || '';
      const category = d?.category?.toLowerCase() || '';
      if (title.includes(q) || category.includes(q)) {
        list.push({
          id: d.id,
          type: 'doc',
          title: d.title || 'Без названия',
          subtitle: `Документ • Версия ${d.currentVersion || 'v1.0'} • ${d.category || 'Общее'}`,
          tab: 'docs',
        });
      }
    });

    return list.slice(0, 15);
  }, [query, data]);

  // Навигация с клавиатуры
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev < results.length - 1 ? prev + 1 : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : results.length - 1));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (results[selectedIndex]) {
          handleSelect(results[selectedIndex]);
        }
      } else if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, results, selectedIndex]);

  const handleSelect = (item: SearchResult) => {
    onNavigate(item.tab);
    onClose();
  };

  const getIcon = (type: SearchResult['type']) => {
    switch (type) {
      case 'project':
        return <FolderKanban className="w-4 h-4 text-indigo-500" />;
      case 'task':
        return <CheckSquare className="w-4 h-4 text-emerald-500" />;
      case 'note':
        return <FileText className="w-4 h-4 text-amber-500" />;
      case 'idea':
        return <Lightbulb className="w-4 h-4 text-violet-500" />;
      case 'doc':
        return <BookOpen className="w-4 h-4 text-blue-500" />;
    }
  };

  if (!isOpen || !mounted || typeof document === 'undefined') return null;

  const content = (
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      className="fixed inset-0 z-[200] flex items-start justify-center pt-20 sm:pt-28 px-4 bg-slate-950/60 backdrop-blur-sm animate-modal-overlay"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden animate-modal-content flex flex-col max-h-[70vh]"
      >
        {/* Поле ввода */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-100 dark:border-slate-800">
          <Search className="w-5 h-5 text-slate-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Поиск по задачам, проектам, заметкам, идеям и документам..."
            className="w-full bg-transparent text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <kbd className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-mono text-slate-400 bg-slate-100 dark:bg-slate-800 rounded border border-slate-200 dark:border-slate-700">
            ESC
          </kbd>
        </div>

        {/* Результаты поиска */}
        <div className="flex-1 overflow-y-auto p-2">
          {query.trim() === '' ? (
            <div className="p-8 text-center text-xs text-slate-400">
              <p>Начните вводить название задачи, проекта, заметки или спецификации...</p>
              <div className="flex justify-center gap-2 mt-4 text-[11px]">
                <span className="px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded-md">Проекты</span>
                <span className="px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded-md">Задачи</span>
                <span className="px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded-md">Заметки</span>
                <span className="px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded-md">Идеи</span>
                <span className="px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded-md">Документы</span>
              </div>
            </div>
          ) : results.length > 0 ? (
            <ul className="space-y-1">
              {results.map((item, index) => {
                const isCurrent = index === selectedIndex;
                return (
                  <li
                    key={`${item.type}-${item.id}`}
                    onClick={() => handleSelect(item)}
                    onMouseEnter={() => setSelectedIndex(index)}
                    className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl cursor-pointer transition-colors ${
                      isCurrent
                        ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0 pr-2">
                      <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                        {getIcon(item.type)}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold truncate">{item.title}</p>
                        <p className="text-[11px] text-slate-400 truncate mt-0.5">{item.subtitle}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {isCurrent && (
                        <span className="hidden sm:flex items-center gap-1 text-[10px] text-slate-400">
                          <span>Перейти</span>
                          <CornerDownLeft className="w-3 h-3" />
                        </span>
                      )}
                      <ArrowRight className="w-4 h-4 text-slate-400" />
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="p-8 text-center text-xs text-slate-400">
              Ничего не найдено по запросу «{query}»
            </div>
          )}
        </div>

        {/* Подвал */}
        <footer className="px-4 py-2.5 bg-slate-50 dark:bg-slate-800/40 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-400 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded">↑</kbd>
              <kbd className="px-1.5 py-0.5 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded">↓</kbd>
              <span>навигация</span>
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded">↵</kbd>
              <span>выбрать</span>
            </span>
          </div>
          <span>Найдено: {results.length}</span>
        </footer>
      </div>
    </div>
  );

  return createPortal(content, document.body);
};
