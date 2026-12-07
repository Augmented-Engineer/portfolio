import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Calendar, Clock, ChevronLeft, ChevronRight, Check } from 'lucide-react';

interface DateTimePickerProps {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
}

const MONTH_NAMES = [
  'Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн',
  'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек'
];

export const DateTimePicker: React.FC<DateTimePickerProps> = ({
  value,
  onChange,
  placeholder = 'Выберите дату и время',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0 });

  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDay, setSelectedDay] = useState(today.getDate());
  const [hours, setHours] = useState('12');
  const [minutes, setMinutes] = useState('00');

  // Расчёт позиции строго перед открытием
  const calculatePosition = () => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const popoverHeight = 360;
    const popoverWidth = 288; // w-72 = 18rem = 288px
    const spaceBelow = window.innerHeight - rect.bottom;

    let top = rect.bottom + 6;
    if (spaceBelow < popoverHeight && rect.top > popoverHeight) {
      top = rect.top - popoverHeight - 6;
    }

    let left = rect.left;
    if (left + popoverWidth > window.innerWidth) {
      left = Math.max(10, window.innerWidth - popoverWidth - 16);
    }

    setDropdownPosition({ top, left });
  };

  const handleToggle = () => {
    if (!isOpen) {
      calculatePosition();
      setIsOpen(true);
    } else {
      setIsOpen(false);
    }
  };

  // Закрытие при клике вне элемента и при скролле
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        const popover = document.getElementById('datetime-picker-portal');
        if (popover && !popover.contains(e.target as Node)) {
          setIsOpen(false);
        }
      }
    };

    const handleScrollOrResize = () => {
      if (isOpen) {
        calculatePosition();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      window.addEventListener('resize', handleScrollOrResize);
      window.addEventListener('scroll', handleScrollOrResize, true);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('resize', handleScrollOrResize);
      window.removeEventListener('scroll', handleScrollOrResize, true);
    };
  }, [isOpen]);

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDay = new Date(viewYear, viewMonth, 1).getDay();
  const offset = (firstDay + 6) % 7;

  const handleApply = () => {
    const formatted = `${selectedDay} ${MONTH_NAMES[viewMonth]}, ${hours}:${minutes}`;
    onChange(formatted);
    setIsOpen(false);
  };

  const handleApplyPreset = (presetText: string) => {
    onChange(presetText);
    setIsOpen(false);
  };

  const popoverContent = isOpen && typeof document !== 'undefined' ? (
    createPortal(
      <div
        id="datetime-picker-portal"
        style={{
          top: `${dropdownPosition.top}px`,
          left: `${dropdownPosition.left}px`,
        }}
        className="fixed z-[10000] w-72 p-3.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl transition-opacity duration-150 ease-out"
      >
        {/* Быстрые пресеты */}
        <div className="flex gap-1.5 mb-3 pb-2 border-b border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={() => handleApplyPreset('Сегодня')}
            className="flex-1 py-1 text-[11px] font-medium rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            Сегодня
          </button>
          <button
            type="button"
            onClick={() => handleApplyPreset('Завтра')}
            className="flex-1 py-1 text-[11px] font-medium rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            Завтра
          </button>
          <button
            type="button"
            onClick={() => handleApplyPreset('Без срока')}
            className="flex-1 py-1 text-[11px] font-medium rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            Без срока
          </button>
        </div>

        {/* Переключение месяца */}
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-slate-800 dark:text-white">
            {MONTH_NAMES[viewMonth]} {viewYear}
          </span>
          <div className="flex gap-1">
            <button
              type="button"
              onClick={() => {
                if (viewMonth === 0) {
                  setViewMonth(11);
                  setViewYear((y) => y - 1);
                } else setViewMonth((m) => m - 1);
              }}
              className="p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                if (viewMonth === 11) {
                  setViewMonth(0);
                  setViewYear((y) => y + 1);
                } else setViewMonth((m) => m + 1);
              }}
              className="p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Дни недели */}
        <div className="grid grid-cols-7 gap-1 text-center text-[10px] text-slate-400 mb-1">
          {['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].map((d) => (
            <span key={d}>{d}</span>
          ))}
        </div>

        {/* Сетка чисел */}
        <div className="grid grid-cols-7 gap-1 text-center text-xs mb-3">
          {Array.from({ length: offset }).map((_, i) => (
            <div key={`empty-${i}`} className="py-1" />
          ))}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const d = i + 1;
            const isSel = d === selectedDay;
            return (
              <button
                key={d}
                type="button"
                onClick={() => setSelectedDay(d)}
                className={`py-1 rounded-lg font-medium cursor-pointer transition-colors ${
                  isSel
                    ? 'text-white font-bold'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
                style={isSel ? { backgroundColor: 'var(--primary)' } : undefined}
              >
                {d}
              </button>
            );
          })}
        </div>

        {/* Выбор времени */}
        <div className="flex items-center justify-between pt-2.5 border-t border-slate-100 dark:border-slate-800 mb-3 text-xs">
          <div className="flex items-center gap-1.5 text-slate-400">
            <Clock className="w-3.5 h-3.5" />
            <span>Время:</span>
          </div>
          <div className="flex items-center gap-1">
            <select
              value={hours}
              onChange={(e) => setHours(e.target.value)}
              className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white"
            >
              {Array.from({ length: 24 }, (_, i) => (i < 10 ? `0${i}` : `${i}`)).map((h) => (
                <option key={h} value={h}>{h}</option>
              ))}
            </select>
            <span>:</span>
            <select
              value={minutes}
              onChange={(e) => setMinutes(e.target.value)}
              className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white"
            >
              {['00', '15', '30', '45'].map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Подтверждение */}
        <button
          type="button"
          onClick={handleApply}
          className="w-full py-1.5 rounded-xl text-xs font-semibold text-white transition-opacity hover:opacity-90 cursor-pointer flex items-center justify-center gap-1"
          style={{ backgroundColor: 'var(--primary)' }}
        >
          <Check className="w-3.5 h-3.5" />
          <span>Готово</span>
        </button>
      </div>,
      document.body
    )
  ) : null;

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={handleToggle}
        className="w-full px-3.5 py-2 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-between text-left cursor-pointer hover:border-slate-300 dark:hover:border-slate-600 transition-colors"
      >
        <span className={value ? 'text-slate-800 dark:text-white font-medium' : 'text-slate-400'}>
          {value || placeholder}
        </span>
        <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
      </button>

      {popoverContent}
    </div>
  );
};
