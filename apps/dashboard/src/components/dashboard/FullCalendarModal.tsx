import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { 
  X, ChevronLeft, ChevronRight, Calendar as CalendarIcon, 
  Clock, Layers
} from 'lucide-react';
import { Task, Project } from '../../types';

interface FullCalendarModalProps {
  isOpen: boolean;
  tasks: Task[];
  projects: Project[];
  onClose: () => void;
  onToggleTask: (id: string) => void;
  onAddTaskOnDate?: (dateStr: string) => void;
}

const MONTH_NAMES = [
  'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
  'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
];
const DAYS_OF_WEEK = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
const HOURS = Array.from({ length: 14 }, (_, i) => i + 8);
const MONTHS_MAP: { [key: string]: number } = {
  янв: 0, фев: 1, мар: 2, апр: 3, май: 4, июн: 5,
  июл: 6, авг: 7, сен: 8, окт: 9, ноя: 10, дек: 11
};

export const FullCalendarModal: React.FC<FullCalendarModalProps> = ({
  isOpen,
  tasks,
  projects,
  onClose,
  onToggleTask,
  onAddTaskOnDate,
}) => {
  const today = new Date();
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [selectedDay, setSelectedDay] = useState(today.getDate());
  const [viewMode, setViewMode] = useState<'month' | 'week'>('month');

  if (!isOpen || typeof document === 'undefined') return null;

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  };

  const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();
  const startDayOffset = (firstDayOfMonth + 6) % 7;
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

  const getProject = (projectId: string) => projects.find((p) => p.id === projectId);

  const isTaskOnDate = (task: Task, day: number) => {
    if (!task.dueDate) return false;
    const clean = task.dueDate.toLowerCase().trim();

    if (currentYear === today.getFullYear() && currentMonth === today.getMonth()) {
      if (clean.includes('сегодня') && day === today.getDate()) return true;

      const tomorrow = new Date(today);
      tomorrow.setDate(today.getDate() + 1);
      if (clean.includes('завтра') && !clean.includes('послезавтра') && day === tomorrow.getDate()) {
        return true;
      }

      const dayAfter = new Date(today);
      dayAfter.setDate(today.getDate() + 2);
      if (clean.includes('послезавтра') && day === dayAfter.getDate()) {
        return true;
      }
    }

    const isoMatch = clean.match(/(\d{4})-(\d{2})-(\d{2})/);
    if (isoMatch) {
      const y = parseInt(isoMatch[1], 10);
      const m = parseInt(isoMatch[2], 10) - 1;
      const d = parseInt(isoMatch[3], 10);
      return y === currentYear && m === currentMonth && d === day;
    }

    const textDateMatch = clean.replace('до', '').trim().split(' ');
    if (textDateMatch.length >= 2) {
      const d = parseInt(textDateMatch[0], 10);
      const mStr = textDateMatch[1]?.slice(0, 3);
      const m = MONTHS_MAP[mStr];
      if (!isNaN(d) && m !== undefined) {
        return m === currentMonth && d === day;
      }
    }

    const numMatch = clean.match(/\b(\d{1,2})\b/);
    if (numMatch) {
      const d = parseInt(numMatch[1], 10);
      return d === day;
    }

    return false;
  };

  const getTasksForDate = (day: number) => {
    return tasks.filter((t) => isTaskOnDate(t, day));
  };

  const getWeekDays = () => {
    const curr = new Date(currentYear, currentMonth, selectedDay);
    const dayOfWeek = (curr.getDay() + 6) % 7;
    const monday = new Date(curr);
    monday.setDate(curr.getDate() - dayOfWeek);

    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      return d;
    });
  };

  const weekDays = getWeekDays();

  const modalContent = (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[150] flex items-center justify-center bg-slate-950/70 backdrop-blur-md p-2 sm:p-6 w-screen h-screen m-0 animate-modal-overlay"
    >
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full h-full max-w-7xl max-h-[95vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-modal-content">
        <header className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-2xl flex items-center justify-center text-white shadow-xs"
              style={{ backgroundColor: 'var(--primary)' }}
            >
              <CalendarIcon className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
                {MONTH_NAMES[currentMonth]} {currentYear}
              </h2>
              <p className="text-xs text-slate-400">
                Планировщик задач и дедлайнов
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setViewMode('month')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  viewMode === 'month'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                Месяц
              </button>
              <button
                type="button"
                onClick={() => setViewMode('week')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  viewMode === 'week'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                Неделя (Таймлайн)
              </button>
            </div>

            <div className="flex items-center gap-1 border border-slate-200 dark:border-slate-700 rounded-xl p-0.5">
              <button
                type="button"
                onClick={() => {
                  setCurrentYear(today.getFullYear());
                  setCurrentMonth(today.getMonth());
                  setSelectedDay(today.getDate());
                }}
                className="px-2.5 py-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
              >
                Сегодня
              </button>
              <button
                type="button"
                onClick={handlePrevMonth}
                aria-label="Предыдущий месяц"
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleNextMonth}
                aria-label="Следующий месяц"
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Закрыть"
              className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </header>

        {viewMode === 'month' && (
          <div className="flex-1 flex flex-col min-h-0 overflow-hidden p-6">
            <div className="grid grid-cols-7 gap-2 text-center text-xs font-semibold text-slate-400 pb-2">
              {DAYS_OF_WEEK.map((d) => (
                <div key={d} className="uppercase tracking-wider">{d}</div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-2 flex-1 min-h-0 overflow-y-auto">
              {Array.from({ length: startDayOffset }).map((_, i) => (
                <div key={`empty-${i}`} className="bg-slate-50/50 dark:bg-slate-900/30 rounded-2xl border border-dashed border-slate-100 dark:border-slate-800/50 min-h-[90px]" />
              ))}

              {Array.from({ length: daysInMonth }).map((_, i) => {
                const day = i + 1;
                const isCurrentToday =
                  day === today.getDate() &&
                  currentMonth === today.getMonth() &&
                  currentYear === today.getFullYear();
                const isSelected = day === selectedDay;
                const dayTasks = getTasksForDate(day);

                return (
                  <div
                    key={day}
                    onClick={() => setSelectedDay(day)}
                    className={`p-2.5 rounded-2xl border flex flex-col justify-between transition-all cursor-pointer min-h-[90px] overflow-hidden group ${
                      isSelected
                        ? 'border-slate-900 dark:border-white bg-slate-50/80 dark:bg-slate-800/80 shadow-xs ring-1 ring-slate-900 dark:ring-white'
                        : isCurrentToday
                        ? 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900'
                        : 'border-slate-100 dark:border-slate-800/80 bg-white dark:bg-slate-900/60 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span
                        className={`text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center ${
                          isCurrentToday
                            ? 'text-white'
                            : isSelected
                            ? 'text-slate-900 dark:text-white'
                            : 'text-slate-700 dark:text-slate-300'
                        }`}
                        style={isCurrentToday ? { backgroundColor: 'var(--primary)' } : undefined}
                      >
                        {day}
                      </span>

                      {onAddTaskOnDate && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onAddTaskOnDate(`${day} ${MONTH_NAMES[currentMonth].slice(0, 3)}`);
                          }}
                          className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white transition-opacity"
                          title="Добавить задачу на этот день"
                        >
                        </button>
                      )}
                    </div>

                    <div className="space-y-1 overflow-y-auto max-h-[80px] scrollbar-none">
                      {dayTasks.map((task) => {
                        const isDone = task.status === 'completed';
                        const project = getProject(task.projectId);
                        return (
                          <div
                            key={task.id}
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleTask(task.id);
                            }}
                            className={`px-2 py-0.5 rounded-lg text-[10px] font-medium flex items-center gap-1.5 truncate transition-opacity hover:opacity-80 ${
                              isDone
                                ? 'line-through text-slate-400 bg-slate-100 dark:bg-slate-800'
                                : 'text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700'
                            }`}
                            style={!isDone && project?.color ? { borderLeft: `3px solid ${project.color}` } : undefined}
                          >
                            <span className="truncate">{task.title}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {viewMode === 'week' && (
          <div className="flex-1 flex flex-col min-h-0 overflow-hidden p-6">
            <div className="grid grid-cols-8 gap-2 pb-3 border-b border-slate-100 dark:border-slate-800 text-center">
              <div className="text-xs font-semibold text-slate-400 self-center">Время</div>
              {weekDays.map((d, i) => {
                const isCurrentToday =
                  d.getDate() === today.getDate() &&
                  d.getMonth() === today.getMonth() &&
                  d.getFullYear() === today.getFullYear();
                return (
                  <div key={i} className="flex flex-col items-center">
                    <span className="text-[11px] font-semibold text-slate-400 uppercase">
                      {DAYS_OF_WEEK[i]}
                    </span>
                    <span
                      className={`text-sm font-bold w-7 h-7 rounded-full flex items-center justify-center mt-0.5 ${
                        isCurrentToday ? 'text-white' : 'text-slate-800 dark:text-white'
                      }`}
                      style={isCurrentToday ? { backgroundColor: 'var(--primary)' } : undefined}
                    >
                      {d.getDate()}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/60 pt-2">
              {HOURS.map((hour) => (
                <div key={hour} className="grid grid-cols-8 gap-2 py-2.5 min-h-[50px] items-start">
                  <span className="text-xs font-mono text-slate-400 text-center pt-1">
                    {hour < 10 ? `0${hour}:00` : `${hour}:00`}
                  </span>

                  {weekDays.map((d, i) => {
                    const dayTasks = getTasksForDate(d.getDate());
                    const taskInSlot = dayTasks[hour % (dayTasks.length || 1)];

                    return (
                      <div
                        key={i}
                        className="h-full rounded-xl border border-slate-100 dark:border-slate-800/40 p-1 flex items-center justify-center hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors"
                      >
                        {dayTasks.length > 0 && hour === 12 ? (
                          <div
                            onClick={() => onToggleTask(taskInSlot.id)}
                            className="w-full h-full p-1.5 rounded-lg text-[11px] font-medium border border-blue-200 dark:border-blue-900/60 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 truncate cursor-pointer"
                          >
                            <Clock className="w-3 h-3 inline mr-1 opacity-70" />
                            <span>{taskInSlot.title}</span>
                          </div>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        )}

        <footer className="px-6 py-3 bg-slate-50 dark:bg-slate-800/40 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 shrink-0">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-300">
              <Layers className="w-4 h-4" />
              Задач на {selectedDay} {MONTH_NAMES[currentMonth]}: {getTasksForDate(selectedDay).length}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 font-medium bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-slate-700 dark:text-white hover:bg-slate-100 cursor-pointer"
          >
            Закрыть планировщик
          </button>
        </footer>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};
