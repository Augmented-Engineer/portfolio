import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock, Maximize2, CheckCircle2, Circle } from 'lucide-react';
import { Task, Project } from '../../types';
import { FullCalendarModal } from './FullCalendarModal';

interface CalendarWidgetProps {
  tasks?: Task[];
  projects?: Project[];
  onToggleTask?: (id: string) => void;
  onAddTaskOnDate?: (dateStr: string) => void;
}

const MONTH_NAMES = [
  'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
  'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
];
const DAYS_OF_WEEK = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

const MONTHS_MAP: { [key: string]: number } = {
  янв: 0, фев: 1, мар: 2, апр: 3, май: 4, июн: 5,
  июл: 6, авг: 7, сен: 8, окт: 9, ноя: 10, дек: 11
};

export const CalendarWidget: React.FC<CalendarWidgetProps> = ({ 
  tasks = [], 
  projects = [],
  onToggleTask = () => {},
  onAddTaskOnDate,
}) => {
  const today = new Date();
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [selectedDay, setSelectedDay] = useState<number>(today.getDate());
  const [isFullModalOpen, setIsFullModalOpen] = useState(false);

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

  const handleResetToday = () => {
    setCurrentYear(today.getFullYear());
    setCurrentMonth(today.getMonth());
    setSelectedDay(today.getDate());
  };

  const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();
  const startDayOffset = (firstDayOfMonth + 6) % 7;
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

  const isToday = (day: number) => {
    return (
      day === today.getDate() &&
      currentMonth === today.getMonth() &&
      currentYear === today.getFullYear()
    );
  };

  const isSelected = (day: number) => {
    return day === selectedDay;
  };

  // Проверка принадлежности задачи к определенному дню выбранного месяца/года
  const isTaskOnDate = (task: Task, day: number) => {
    if (!task.dueDate) return false;
    const clean = task.dueDate.toLowerCase().trim();

    // 1. Относительные даты относительно сегодняшнего дня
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

    // 2. Формат ISO: YYYY-MM-DD
    const isoMatch = clean.match(/(\d{4})-(\d{2})-(\d{2})/);
    if (isoMatch) {
      const y = parseInt(isoMatch[1], 10);
      const m = parseInt(isoMatch[2], 10) - 1;
      const d = parseInt(isoMatch[3], 10);
      return y === currentYear && m === currentMonth && d === day;
    }

    // 3. Формат "19 сен", "20 сен 2026", "до 25 окт"
    const textDateMatch = clean.replace('до', '').trim().split(' ');
    if (textDateMatch.length >= 2) {
      const d = parseInt(textDateMatch[0], 10);
      const mStr = textDateMatch[1]?.slice(0, 3);
      const m = MONTHS_MAP[mStr];
      if (!isNaN(d) && m !== undefined) {
        return m === currentMonth && d === day;
      }
    }

    // 4. Просто совпадение числа в строке, если месяц совпадает
    const numMatch = clean.match(/\b(\d{1,2})\b/);
    if (numMatch) {
      const d = parseInt(numMatch[1], 10);
      return d === day;
    }

    return false;
  };

  const getTasksForDay = (day: number) => {
    return tasks.filter((t) => isTaskOnDate(t, day));
  };

  const selectedDayTasks = getTasksForDay(selectedDay);

  return (
    <section aria-labelledby="calendar-widget-heading" className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col justify-between">
      <div>
        {/* Шапка календаря */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 id="calendar-widget-heading" className="text-base font-semibold text-slate-800 dark:text-white">
              {MONTH_NAMES[currentMonth]} {currentYear}
            </h3>
            <p className="text-[11px] text-slate-400">
              {selectedDay} {MONTH_NAMES[currentMonth].toLowerCase()} выбрано
            </p>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleResetToday}
              className="px-2 py-1 text-[11px] font-medium text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer mr-1"
            >
              Сегодня
            </button>
            <button
              type="button"
              onClick={handlePrevMonth}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label="Предыдущий месяц"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleNextMonth}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label="Следующий месяц"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setIsFullModalOpen(true)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer ml-1"
              title="Развернуть календарь на весь экран"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Дни недели */}
        <div className="grid grid-cols-7 gap-1 text-center text-xs text-slate-400 font-medium mb-2">
          {DAYS_OF_WEEK.map((d) => (
            <span key={d} className="py-1">
              {d}
            </span>
          ))}
        </div>

        {/* Сетка чисел месяца */}
        <div className="grid grid-cols-7 gap-1 text-center text-xs">
          {Array.from({ length: startDayOffset }).map((_, i) => (
            <div key={`empty-${i}`} className="py-2" />
          ))}

          {Array.from({ length: daysInMonth }).map((_, i) => {
            const day = i + 1;
            const currentIsToday = isToday(day);
            const currentIsSelected = isSelected(day);
            const dayTasks = getTasksForDay(day);
            const hasMark = dayTasks.length > 0;
            const hasUrgent = dayTasks.some((t) => t.status === 'pending' && (t.priority === 'high' || t.dueDate?.toLowerCase().includes('завтра') || t.dueDate?.toLowerCase().includes('сегодня')));

            return (
              <button
                key={day}
                type="button"
                onClick={() => setSelectedDay(day)}
                className={`relative py-2 rounded-xl font-medium transition-all cursor-pointer flex flex-col items-center justify-center ${
                  currentIsSelected
                    ? 'text-white shadow-xs font-bold'
                    : currentIsToday
                    ? 'text-slate-900 dark:text-white font-bold bg-slate-100 dark:bg-slate-800 ring-1 ring-slate-300 dark:ring-slate-700'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                }`}
                style={currentIsSelected ? { backgroundColor: 'var(--primary)' } : undefined}
              >
                <span>{day}</span>
                {hasMark && !currentIsSelected && (
                  <span
                    className={`w-1.5 h-1.5 rounded-full mt-0.5 ${hasUrgent ? 'bg-amber-500' : ''}`}
                    style={!hasUrgent ? { backgroundColor: 'var(--primary)' } : undefined}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Мини-повестка выбранного дня */}
      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center justify-between text-xs mb-2">
          <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
            <CalendarIcon className="w-3.5 h-3.5 text-slate-400" />
            <span>Дела на {selectedDay} {MONTH_NAMES[currentMonth].toLowerCase()}:</span>
          </span>
          </div>

        {selectedDayTasks.length > 0 ? (
          <div className="space-y-1.5 max-h-28 overflow-y-auto pr-1">
            {selectedDayTasks.map((t) => (
              <div
                key={t.id}
                onClick={() => onToggleTask(t.id)}
                className="flex items-center justify-between p-2 rounded-lg bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer text-xs"
              >
                <div className="flex items-center gap-2 min-w-0 pr-2">
                  {t.status === 'completed' ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  ) : (
                    <Circle className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  )}
                  <span className={`truncate ${t.status === 'completed' ? 'line-through text-slate-400' : 'text-slate-800 dark:text-slate-200'}`}>
                    {t.title}
                  </span>
                </div>
                <span className="text-[10px] text-slate-400 shrink-0">{t.dueDate}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-[11px] text-slate-400 italic py-1">На этот день задач нет</p>
        )}
      </div>

      {/* Подвал с часами */}
      <div className="mt-3 pt-2 border-t border-slate-100 dark:border-slate-800/60 flex items-center justify-between text-[11px] text-slate-400">
        <span>{selectedDay} {MONTH_NAMES[currentMonth]}, {currentYear}</span>
        <span className="flex items-center gap-1">
          <Clock className="w-3 h-3" />
          <span>{today.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
        </span>
      </div>

      <FullCalendarModal
        isOpen={isFullModalOpen}
        tasks={tasks}
        projects={projects}
        onClose={() => setIsFullModalOpen(false)}
        onToggleTask={onToggleTask}
        onAddTaskOnDate={onAddTaskOnDate}
      />
    </section>
  );
};
