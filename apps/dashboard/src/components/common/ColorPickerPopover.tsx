import React, { useState, useRef, useEffect } from 'react';
import { Palette, Check, Pipette } from 'lucide-react';
import { PRESET_COLORS } from '../../store/useAppStore';

interface ColorPickerPopoverProps {
  currentColor: string;
  onSelectColor: (color: string) => void;
}

export const ColorPickerPopover: React.FC<ColorPickerPopoverProps> = ({
  currentColor,
  onSelectColor,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  // Закрытие при клике вне компонента
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const isPreset = PRESET_COLORS.some(
    (p) => p.value.toLowerCase() === currentColor.toLowerCase()
  );

  return (
    <div className="relative" ref={popoverRef}>
      {/* Кнопка открытия палитры */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer text-xs font-medium text-slate-700 dark:text-slate-300"
        title="Настроить цвет темы"
      >
        <span
          className="w-3.5 h-3.5 rounded-full ring-1 ring-black/10 dark:ring-white/20 shrink-0"
          style={{ backgroundColor: currentColor }}
        />
        <Palette className="w-3.5 h-3.5 text-slate-400" />
      </button>

      {/* Выпадающее окно */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-56 p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl z-50 animate-in fade-in zoom-in-95 duration-100">
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-2 px-0.5">
            Пресеты темы
          </span>

          {/* Предустановленные цвета */}
          <div className="grid grid-cols-6 gap-2 mb-3">
            {PRESET_COLORS.map((preset) => {
              const isSelected =
                preset.value.toLowerCase() === currentColor.toLowerCase();
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    onSelectColor(preset.value);
                  }}
                  title={preset.name}
                  className="w-6 h-6 rounded-lg transition-transform hover:scale-110 flex items-center justify-center cursor-pointer relative shadow-2xs"
                  style={{ backgroundColor: preset.value }}
                >
                  {isSelected && <Check className="w-3.5 h-3.5 text-white stroke-[3]" />}
                </button>
              );
            })}
          </div>

          <div className="border-t border-slate-100 dark:border-slate-800 pt-2.5">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-2 px-0.5">
              Свой цвет
            </span>

            {/* Кастомный цвет (пипетка + поле ввода) */}
            <div className="flex items-center gap-2">
              <label
                htmlFor="custom-color-picker"
                className="relative w-8 h-8 rounded-xl border border-slate-200 dark:border-slate-700 cursor-pointer overflow-hidden flex items-center justify-center shrink-0 hover:opacity-90 transition-opacity"
                style={{ backgroundColor: currentColor }}
                title="Выбрать любой цвет"
              >
                {!isPreset && <Check className="w-3.5 h-3.5 text-white stroke-[3] drop-shadow-sm" />}
                <input
                  id="custom-color-picker"
                  type="color"
                  value={currentColor}
                  onChange={(e) => onSelectColor(e.target.value)}
                  className="opacity-0 absolute inset-0 w-full h-full cursor-pointer"
                />
              </label>

              <div className="relative flex-1">
                <input
                  type="text"
                  value={currentColor.toUpperCase()}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (/^#[0-9A-Fa-f]{0,6}$/.test(val)) {
                      onSelectColor(val);
                    }
                  }}
                  placeholder="#2563EB"
                  maxLength={7}
                  className="w-full px-2.5 py-1 text-xs font-mono rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 uppercase focus:outline-none focus:ring-1 focus:ring-[var(--primary)] text-slate-800 dark:text-slate-200"
                />
              </div>

              <label
                htmlFor="custom-color-picker"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors"
                title="Пипетка цвета"
              >
                <Pipette className="w-3.5 h-3.5" />
              </label>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
