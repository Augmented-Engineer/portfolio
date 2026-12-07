import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X, Calendar as CalendarIcon, ChevronLeft, ChevronRight, Clock, Check } from 'lucide-react';
import { Project } from '../../types';

interface ProjectModalProps {
  isOpen: boolean;
  projectToEdit?: Project | null;
  onClose: () => void;
  onSubmit: (projectData: Omit<Project, 'id' | 'progress' | 'totalTasks'>) => void;
}

const PRESET_COLORS = [
  '#6366f1', // Indigo
  '#8b5cf6', // Violet
  '#0ea5e9', // Sky
  '#10b981', // Emerald
  '#f43f5e', // Rose
  '#f59e0b', // Amber
];

const MONTH_NAMES = [
  'Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн',
  'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек'
];

export const ProjectModal: React.FC<ProjectModalProps> = ({
  isOpen,
  projectToEdit,
  onClose,
  onSubmit,
}) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [rootPath, setRootPath] = useState('');
  const [color, setColor] = useState(PRESET_COLORS[0]);
  const [deadline, setDeadline] = useState('');

  // Календарь
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [calendarDate, setCalendarDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [selectedHour, setSelectedHour] = useState('20');
  const [selectedMinute, setSelectedMinute] = useState('00');

  const calendarRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (projectToEdit) {
      setName(projectToEdit.name || '');
      setCategory(projectToEdit.category || '');
      setDescription(projectToEdit.description || '');
      setRootPath(projectToEdit.rootPath || '');
      setColor(projectToEdit.color || PRESET_COLORS[0]);
      setDeadline(projectToEdit.deadline || '');
    } else {
      setName('');
      setCategory('');
      setDescription('');
      setRootPath('');
      setColor(PRESET_COLORS[0]);
      setDeadline('');
    }
    setIsCalendarOpen(false);
  }, [projectToEdit, isOpen]);

  // Закрытие календаря по клику снаружи
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (calendarRef.current && !calendarRef.current.contains(e.target as Node)) {
        setIsCalendarOpen(false);
      }
    };
    if (isCalendarOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isCalendarOpen]);

  // Горячие клавиши: Escape для отмены, Ctrl+Enter (или Cmd+Enter) для сохранения
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (isCalendarOpen) {
          setIsCalendarOpen(false);
        } else {
          onClose();
        }
      }

      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        if (name.trim()) {
          onSubmit({
            name: name.trim(),
            category: category.trim() || undefined,
      description: description.trim() || undefined,
      rootPath: rootPath.trim() || undefined,
            color,
            deadline: deadline.trim() || undefined,
            status: projectToEdit ? projectToEdit.status : 'active',
          });
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isCalendarOpen, name, category, description, color, deadline, projectToEdit, onClose, onSubmit]);

  if (!isOpen) return null;

  const currentYear = calendarDate.getFullYear();
  const currentMonth = calendarDate.getMonth();
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayIndex = (new Date(currentYear, currentMonth, 1).getDay() + 6) % 7;

  const handlePrevMonth = () => {
    setCalendarDate(new Date(currentYear, currentMonth - 1, 1));
  };

  const handleNextMonth = () => {
    setCalendarDate(new Date(currentYear, currentMonth + 1, 1));
  };

  const handlePreset = (type: 'today' | 'tomorrow' | 'nodate') => {
    const now = new Date();
    if (type === 'nodate') {
      setDeadline('');
      setIsCalendarOpen(false);
      return;
    }
    if (type === 'tomorrow') {
      now.setDate(now.getDate() + 1);
    }
    const monthShort = MONTH_NAMES[now.getMonth()].toLowerCase();
    setDeadline(`${now.getDate()} ${monthShort}, ${selectedHour}:${selectedMinute}`);
    setIsCalendarOpen(false);
  };

  const handleApplyCustomDate = () => {
    if (selectedDay !== null) {
      const monthShort = MONTH_NAMES[currentMonth].toLowerCase();
      setDeadline(`${selectedDay} ${monthShort}, ${selectedHour}:${selectedMinute}`);
    }
    setIsCalendarOpen(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onSubmit({
      name: name.trim(),
      category: category.trim() || undefined,
      description: description.trim() || undefined,
      rootPath: rootPath.trim() || undefined,
      color,
      deadline: deadline.trim() || undefined,
      status: projectToEdit ? projectToEdit.status : 'active',
    });
  };

  // Рендерим модалку через Portal прямо в document.body, чтобы избежать сдвигов контекста наложения
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-150">
      <div
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full max-w-md rounded-2xl shadow-2xl overflow-visible relative animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-5 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              {projectToEdit ? 'Редактировать проект' : 'Создать проект'}
            </h2>
            <span className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-500 px-2 py-0.5 rounded-md font-mono">
              ESC для отмены
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Название проекта *
            </label>
            <input
              type="text"
              required
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Например, Веб-дашборд ProjectPulse Core..."
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/80 rounded-xl text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Категория / Стек
            </label>
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Например, Web / React 19 / TypeScript"
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/80 rounded-xl text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Описание проекта
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Краткое описание целей, задач или архитектуры проекта..."
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/80 rounded-xl text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 resize-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Путь к папке проекта на диске
            </label>
            <input
              type="text"
              value={rootPath}
              onChange={(e) => setRootPath(e.target.value)}
              placeholder="/home/pandora/Documents/Web_Dev/MyProject"
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/80 rounded-xl text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
            />
          </div>

          {/* Выбор дедлайна с выпадающим календарем */}
          <div className="relative" ref={calendarRef}>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Срок выполнения (дедлайн)
            </label>

            <button
              type="button"
              onClick={() => setIsCalendarOpen((prev) => !prev)}
              className="w-full flex items-center justify-between px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/80 rounded-xl text-sm text-left transition-colors cursor-pointer hover:border-slate-300 dark:hover:border-slate-600"
            >
              <span className={deadline ? 'text-slate-900 dark:text-white' : 'text-slate-400'}>
                {deadline || 'Выбрать дедлайн...'}
              </span>
              <CalendarIcon className="w-4 h-4 text-slate-400" />
            </button>

            {/* Выпадающее окно календаря */}
            {isCalendarOpen && (
              <div className="absolute right-0 bottom-full mb-2 w-72 p-4 bg-slate-900 text-white rounded-2xl shadow-2xl border border-slate-800 z-50 animate-in fade-in zoom-in-95 duration-150">
                <div className="grid grid-cols-3 gap-1.5 mb-4">
                  <button
                    type="button"
                    onClick={() => handlePreset('today')}
                    className="py-1.5 text-xs rounded-xl bg-slate-800/80 hover:bg-slate-700/80 font-medium transition-colors cursor-pointer"
                  >
                    Сегодня
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePreset('tomorrow')}
                    className="py-1.5 text-xs rounded-xl bg-slate-800/80 hover:bg-slate-700/80 font-medium transition-colors cursor-pointer"
                  >
                    Завтра
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePreset('nodate')}
                    className="py-1.5 text-xs rounded-xl bg-slate-800/80 hover:bg-slate-700/80 font-medium transition-colors cursor-pointer text-slate-400"
                  >
                    Без срока
                  </button>
                </div>

                <div className="flex items-center justify-between mb-3 px-1">
                  <span className="text-xs font-semibold">
                    {MONTH_NAMES[currentMonth]} {currentYear}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={handlePrevMonth}
                      className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={handleNextMonth}
                      className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-7 gap-1 text-center text-[10px] text-slate-400 mb-1 font-medium">
                  <span>Пн</span>
                  <span>Вт</span>
                  <span>Ср</span>
                  <span>Чт</span>
                  <span>Пт</span>
                  <span>Сб</span>
                  <span>Вс</span>
                </div>

                <div className="grid grid-cols-7 gap-1 text-center text-xs mb-4">
                  {Array.from({ length: firstDayIndex }).map((_, i) => (
                    <span key={`empty-${i}`} />
                  ))}
                  {Array.from({ length: daysInMonth }).map((_, i) => {
                    const day = i + 1;
                    const isSelected = selectedDay === day;
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => setSelectedDay(day)}
                        className={`h-7 w-7 mx-auto flex items-center justify-center rounded-lg transition-colors cursor-pointer text-xs ${
                          isSelected
                            ? 'bg-rose-500 text-white font-bold'
                            : 'hover:bg-slate-800 text-slate-200'
                        }`}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-800/80 mb-3 text-xs">
                  <div className="flex items-center gap-1.5 text-slate-400">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Время:</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <select
                      value={selectedHour}
                      onChange={(e) => setSelectedHour(e.target.value)}
                      className="bg-slate-800 border border-slate-700 rounded-lg px-2 py-1 text-white text-xs outline-none cursor-pointer"
                    >
                      {Array.from({ length: 24 }).map((_, i) => {
                        const val = i.toString().padStart(2, '0');
                        return <option key={val} value={val}>{val}</option>;
                      })}
                    </select>
                    <span>:</span>
                    <select
                      value={selectedMinute}
                      onChange={(e) => setSelectedMinute(e.target.value)}
                      className="bg-slate-800 border border-slate-700 rounded-lg px-2 py-1 text-white text-xs outline-none cursor-pointer"
                    >
                      {['00', '15', '30', '45'].map((m) => (
                        <option key={m} value={m}>{m}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleApplyCustomDate}
                  className="w-full py-2 bg-rose-500 hover:bg-rose-600 text-white font-medium rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-sm"
                >
                  <Check className="w-4 h-4" />
                  <span>Готово</span>
                </button>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
              Цветовая метка
            </label>
            <div className="flex items-center gap-2">
              {PRESET_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`w-7 h-7 rounded-lg transition-transform cursor-pointer ${
                    color === c ? 'scale-110 ring-2 ring-offset-2 ring-slate-400 dark:ring-offset-slate-900' : 'hover:scale-105'
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
            >
              Отмена
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium text-white rounded-xl shadow-xs transition-opacity hover:opacity-90 cursor-pointer"
              style={{ backgroundColor: 'var(--primary)' }}
            >
              {projectToEdit ? 'Сохранить (Ctrl+Enter)' : 'Создать проект (Ctrl+Enter)'}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
};
