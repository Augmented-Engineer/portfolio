import React from 'react';
import { Menu, Search, Sun, Moon, Palette } from 'lucide-react';

export interface TopHeaderProps {
  onOpenMenu?: () => void;
  onOpenCommandPalette?: () => void;
  onOpenSearch?: () => void;
  isDarkMode?: boolean;
  onToggleTheme?: () => void;
  accentColor?: string;
  onSelectColor?: (color: string) => void;
}

const ACCENT_COLORS = [
  { name: 'Indigo', value: '#6366f1' },
  { name: 'Emerald', value: '#10b981' },
  { name: 'Rose', value: '#f43f5e' },
  { name: 'Amber', value: '#f59e0b' },
  { name: 'Sky', value: '#0ea5e9' },
];

export const TopHeader: React.FC<TopHeaderProps> = ({
  onOpenMenu,
  onOpenCommandPalette,
  onOpenSearch,
  onToggleTheme,
  onSelectColor,
}) => {
  const handleOpenSearch = onOpenSearch || onOpenCommandPalette;

  return (
    <header className="h-16 border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between gap-3 sticky top-0 z-30">
      {/* Левая часть: кнопка меню отдельно, строка поиска отдельно */}
      <div className="flex items-center gap-2 flex-1 max-w-md">
        {onOpenMenu && (
          <button
            type="button"
            onClick={onOpenMenu}
            className="p-2 -ml-1 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden transition-colors shrink-0"
            title="Открыть меню"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}

        <button
          type="button"
          onClick={handleOpenSearch}
          className="flex-1 flex items-center justify-between px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800/70 hover:bg-slate-200/70 dark:hover:bg-slate-800 border border-transparent dark:border-slate-700/50 text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer text-left"
        >
          <div className="flex items-center gap-2.5 truncate">
            <Search className="w-4 h-4 shrink-0 text-slate-400" />
            <span className="truncate">Быстрый поиск (Ctrl + K)...</span>
          </div>
          <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-mono bg-white dark:bg-slate-700 text-slate-500 dark:text-slate-300 rounded border border-slate-200 dark:border-slate-600 shadow-2xs shrink-0">
            Ctrl + K
          </kbd>
        </button>
      </div>

      {/* Правая часть: выбор цвета и смена темы */}
      <div className="flex items-center gap-1 sm:gap-2 shrink-0">
        {onSelectColor && (
          <div className="hidden sm:flex items-center gap-1.5 px-2 py-1 bg-slate-100 dark:bg-slate-800/70 rounded-xl">
            <Palette className="w-3.5 h-3.5 text-slate-400 ml-1" />
            {ACCENT_COLORS.map((c) => (
              <button
                key={c.name}
                type="button"
                onClick={() => onSelectColor(c.value)}
                className="w-4 h-4 rounded-full transition-transform hover:scale-110 focus:outline-none"
                style={{ backgroundColor: c.value }}
                title={c.name}
              />
            ))}
          </div>
        )}

        {onToggleTheme && (
          <button
            type="button"
            onClick={onToggleTheme}
            className="p-2 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="Сменить тему"
          >
            <Sun className="w-4 h-4 hidden dark:block" />
            <Moon className="w-4 h-4 block dark:hidden" />
          </button>
        )}
      </div>
    </header>
  );
};
