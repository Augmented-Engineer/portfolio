import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Calendar as CalendarIcon } from 'lucide-react';
import { EventItem } from '../../types';
import { DateTimePicker } from '../common/DateTimePicker';

interface EventModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (eventData: Omit<EventItem, 'id'>) => void;
}

export const EventModal: React.FC<EventModalProps> = ({
  isOpen,
  onClose,
  onCreate,
}) => {
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('');
  const [type, setType] = useState<EventItem['type']>('meeting');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  if (!isOpen || !mounted || typeof document === 'undefined') return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !time.trim()) return;

    onCreate({
      title: title.trim(),
      time: time.trim(),
      date: new Date().toISOString().split('T')[0],
      type,
    });

    setTitle('');
    setTime('');
    setType('meeting');
    onClose();
  };

  const modalContent = (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="event-modal-title"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 backdrop-blur-md p-4 w-screen h-screen m-0 animate-modal-overlay"
    >
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full max-w-md rounded-2xl shadow-2xl overflow-visible animate-modal-content">
        <header className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: 'var(--primary-light)', color: 'var(--primary)' }}
            >
              <CalendarIcon className="w-4 h-4" />
            </div>
            <h2 id="event-modal-title" className="font-semibold text-base text-slate-800 dark:text-white">
              Новое событие
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть"
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label htmlFor="event-title-input" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Название события *
            </label>
            <input
              id="event-title-input"
              type="text"
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Например: Демо спринта для заказчика"
              className="w-full px-3.5 py-2 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
            />
          </div>

          <div>
            <label htmlFor="event-type-select" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Тип события
            </label>
            <select
              id="event-type-select"
              value={type}
              onChange={(e) => setType(e.target.value as EventItem['type'])}
              className="w-full px-3 py-2 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
            >
              <option value="meeting">Встреча / Созвон</option>
              <option value="deadline">Дедлайн</option>
              <option value="review">Ревью кода / Презентация</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Дата и время *
            </label>
            <DateTimePicker
              value={time}
              onChange={setTime}
              placeholder="Выберите дату и время"
            />
          </div>

          <footer className="pt-4 flex justify-end gap-2 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
            >
              Отмена
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white rounded-xl transition-opacity hover:opacity-90 cursor-pointer"
              style={{ backgroundColor: 'var(--primary)' }}
            >
              Добавить событие
            </button>
          </footer>
        </form>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};
