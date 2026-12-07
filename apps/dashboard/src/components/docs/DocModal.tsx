import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Clock } from 'lucide-react';
import { Project, ProjectDoc } from '../../types';
import { useModalShortcuts } from '../../hooks/useModalShortcuts';
import { DateTimePicker } from '../common/DateTimePicker';

interface DocModalProps {
  isOpen: boolean;
  projects: Project[];
  defaultProjectId?: string;
  onClose: () => void;
  onCreate: (docData: Omit<ProjectDoc, 'id' | 'updatedAt'>) => void;
}

const getCurrentDateTimeFormatted = () => {
  const now = new Date();
  const dateStr = now.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' });
  const timeStr = now.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
  return `${dateStr}, ${timeStr}`;
};

export const DocModal: React.FC<DocModalProps> = ({
  isOpen,
  projects,
  defaultProjectId,
  onClose,
  onCreate,
}) => {
  const [title, setTitle] = useState('');
  const [projectId, setProjectId] = useState('');
  const [category, setCategory] = useState('Архитектура');
  const [content, setContent] = useState('');
  const [version, setVersion] = useState('v1.0');
  const [createdAt, setCreatedAt] = useState('');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isOpen) {
      setTitle('');
      setProjectId(defaultProjectId || (projects[0]?.id ?? ''));
      setCategory('Архитектура');
      setContent('### Обзор спецификации\n\n1. Основные требования: ...');
      setVersion('v1.0');
      setCreatedAt(getCurrentDateTimeFormatted());
    }
  }, [isOpen, defaultProjectId, projects]);

  const handleSubmit = () => {
    if (!title.trim() || !projectId) return;

    const formattedTime = createdAt.trim() || getCurrentDateTimeFormatted();

    onCreate({
      title: title.trim(),
      projectId,
      category: category.trim() || 'Общее',
      currentVersion: version.trim() || 'v1.0',
      versions: [
        {
          id: 'ver-' + Date.now(),
          version: version.trim() || 'v1.0',
          title: title.trim(),
          changelog: 'Первоначальная редакция документа.',
          content: content.trim(),
          createdAt: formattedTime,
        },
      ],
    });
    onClose();
  };

  useModalShortcuts({
    isOpen,
    onClose,
    onSubmit: handleSubmit,
  });

  if (!isOpen || !mounted) return null;

  const modalContent = (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[150] flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4 animate-modal-overlay"
    >
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden animate-modal-content">
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Новый документ
            </h3>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-400 font-mono">
              ESC — отмена
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSubmit();
          }}
          className="p-6 space-y-4 max-h-[80vh] overflow-y-auto"
        >
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Название документа <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Например, Спецификация REST API v1..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] text-xs text-slate-900 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Проект <span className="text-rose-500">*</span>
              </label>
              <select
                required
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] text-xs text-slate-900 dark:text-white"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Категория
              </label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] text-xs text-slate-900 dark:text-white"
              />
            </div>
          </div>

          {/* Дата и время создания */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Дата и точное время создания
            </label>
            <div className="flex gap-2">
              <div className="flex-1">
                <DateTimePicker
                  value={createdAt}
                  onChange={(val) => setCreatedAt(val)}
                  placeholder="Выберите дату и время..."
                />
              </div>
              <button
                type="button"
                onClick={() => setCreatedAt(getCurrentDateTimeFormatted())}
                className="px-3 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-xl text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer"
                title="Поставить текущее время"
              >
                <Clock className="w-3.5 h-3.5" />
                <span>Сейчас</span>
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Текст спецификации (Ctrl + Enter для сохранения)
            </label>
            <textarea
              rows={6}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] text-xs font-mono text-slate-900 dark:text-white resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              data-cancel-btn="true"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
            >
              Отмена
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white rounded-xl transition-opacity hover:opacity-90 cursor-pointer shadow-xs flex items-center gap-1.5"
              style={{ backgroundColor: 'var(--primary)' }}
            >
              <span>Создать документ</span>
              <span className="text-[10px] opacity-75 font-mono">(Enter)</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};
