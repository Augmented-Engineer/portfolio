import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Clock } from 'lucide-react';
import { DocVersion } from '../../types';
import { useModalShortcuts } from '../../hooks/useModalShortcuts';
import { DateTimePicker } from '../common/DateTimePicker';

interface NewVersionModalProps {
  isOpen: boolean;
  docTitle: string;
  previousVersion: DocVersion;
  onClose: () => void;
  onSubmit: (versionData: Omit<DocVersion, 'id'>) => void;
}

const getCurrentDateTimeFormatted = () => {
  const now = new Date();
  const dateStr = now.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
  const timeStr = now.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
  return `${dateStr}, ${timeStr}`;
};

export const NewVersionModal: React.FC<NewVersionModalProps> = ({
  isOpen,
  docTitle,
  previousVersion,
  onClose,
  onSubmit,
}) => {
  const [version, setVersion] = useState('');
  const [title, setTitle] = useState('');
  const [changelog, setChangelog] = useState('');
  const [content, setContent] = useState('');
  const [createdAt, setCreatedAt] = useState('');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isOpen) {
      setTitle(previousVersion.title);
      setContent(previousVersion.content);
      setChangelog('');
      setCreatedAt(getCurrentDateTimeFormatted());

      const match = previousVersion.version.match(/v?(\d+)\.(\d+)/);
      if (match) {
        const major = match[1];
        const minor = parseInt(match[2], 10) + 1;
        setVersion(`v${major}.${minor}`);
      } else {
        setVersion(previousVersion.version + '.1');
      }
    }
  }, [isOpen, previousVersion]);

  const handleSubmit = () => {
    if (!version.trim() || !title.trim()) return;

    onSubmit({
      version: version.trim(),
      title: title.trim(),
      changelog: changelog.trim(),
      content: content.trim(),
      createdAt: createdAt.trim() || getCurrentDateTimeFormatted(),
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
            <h3 className="text-base font-bold text-slate-900 dark:text-white truncate max-w-xs sm:max-w-md">
              Новая редакция: {docTitle}
            </h3>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-400 font-mono">
              ESC — отмена
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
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
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Версия <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={version}
                onChange={(e) => setVersion(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] text-xs text-slate-900 dark:text-white font-mono"
              />
            </div>

            <div className="col-span-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Заголовок релиза <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] text-xs text-slate-900 dark:text-white"
              />
            </div>
          </div>

          {/* Дата и время внесения изменений */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Дата и точное время изменений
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
              Список изменений (Changelog)
            </label>
            <textarea
              rows={3}
              value={changelog}
              onChange={(e) => setChangelog(e.target.value)}
              placeholder="- Исправлена работа горячих клавиш..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] text-xs text-slate-900 dark:text-white resize-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Обновленный текст спецификации (Ctrl + Enter для сохранения)
            </label>
            <textarea
              rows={5}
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
              <span>Сохранить версию</span>
              <span className="text-[10px] opacity-75 font-mono">(Enter)</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};
