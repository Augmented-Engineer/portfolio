import React, { useState } from 'react';
import { ConfirmModal } from '@/components/modals/ConfirmModal';
import {
  Compass,
  Search,
  Download,
  Upload,
  RotateCcw,
  Command,
  Sun,
  Moon,
  Plus,
  Settings2,
  Menu,
  X,
  Grid
} from 'lucide-react';

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  showGrid: boolean;
  onToggleGrid: () => void;
  onOpenCreateModal: () => void;
  onOpenHotkeysModal: () => void;
  onOpenCategoriesModal: () => void;
  onExport: () => void;
  onImport: (jsonString: string) => boolean;
  onReset: () => void;
  searchRef: React.RefObject<HTMLInputElement | null>;
}

export const Header: React.FC<HeaderProps> = ({
  searchQuery,
  onSearchChange,
  theme,
  onToggleTheme,
  showGrid,
  onToggleGrid,
  onOpenCreateModal,
  onOpenHotkeysModal,
  onOpenCategoriesModal,
  onExport,
  onImport,
  onReset,
  searchRef,
}) => {
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (!onImport(content)) setAlertMessage('Ошибка при импорте JSON: неверная структура данных.');
    };
    reader.readAsText(file);
    e.target.value = '';
    setIsMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-30 w-full border-b border-neutral-200/80 dark:border-neutral-800/80 bg-neutral-50/80 dark:bg-neutral-950/80 backdrop-blur-md px-3 sm:px-8 py-2.5 sm:py-3 transition-colors">
      <div className="max-w-6xl mx-auto flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2 sm:gap-4">
          {/* Логотип */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 shadow-sm">
              <Compass className="w-5 h-5" />
            </div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm sm:text-base font-semibold text-neutral-900 dark:text-neutral-100 font-sans tracking-tight">
                Life Roadmap
              </h1>
              <span className="px-1.5 py-0.5 rounded-md border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-[10px] font-mono text-neutral-500">
                v3.2
              </span>
            </div>
          </div>

          {/* Десктопный поиск */}
          <div className="flex-1 max-w-md mx-4 hidden md:block">
            <div className="relative flex items-center">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3" />
              <input
                ref={searchRef}
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Поиск по целям, задачам, заметкам..."
                className="w-full text-sm bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl pl-9 pr-10 py-1.5 outline-none focus:border-neutral-400 dark:focus:border-neutral-600 text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 transition-colors"
              />
              <div className="absolute right-2 flex items-center justify-center w-5 h-5 rounded border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-neutral-400">
                <span className="text-[10px] font-mono">⌘K</span>
              </div>
            </div>
          </div>

          {/* Правая часть с действиями */}
          <div className="flex items-center gap-1.5 shrink-0 relative">
            {/* Десктопные кнопки */}
            <div className="hidden md:flex items-center gap-1.5">
              <button
                type="button"
                onClick={onExport}
                className="p-2 rounded-xl border border-neutral-200 dark:border-neutral-800 text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100 bg-white dark:bg-neutral-900 transition-all shadow-sm hover:shadow cursor-pointer"
                title="Экспорт"
                aria-label="Экспорт данных"
              >
                <Download className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="p-2 rounded-xl border border-neutral-200 dark:border-neutral-800 text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100 bg-white dark:bg-neutral-900 transition-all shadow-sm hover:shadow cursor-pointer"
                title="Импорт"
                aria-label="Импорт данных"
              >
                <Upload className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setShowResetConfirm(true)}
                className="p-2 rounded-xl border border-neutral-200 dark:border-neutral-800 text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100 bg-white dark:bg-neutral-900 transition-all shadow-sm hover:shadow cursor-pointer"
                title="Сброс"
                aria-label="Сброс данных"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onOpenHotkeysModal}
                className="p-2 rounded-xl border border-neutral-200 dark:border-neutral-800 text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100 bg-white dark:bg-neutral-900 transition-all shadow-sm hover:shadow cursor-pointer"
                title="Горячие клавиши"
                aria-label="Список горячих клавиш"
              >
                <Command className="w-4 h-4" />
              </button>

              <div className="w-px h-5 bg-neutral-200 dark:bg-neutral-700 mx-1" />

              <button
                type="button"
                onClick={onOpenCategoriesModal}
                className="p-2 rounded-xl border border-neutral-200 dark:border-neutral-800 text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100 bg-white dark:bg-neutral-900 transition-all shadow-sm hover:shadow cursor-pointer"
                title="Настройка категорий"
                aria-label="Настройка категорий"
              >
                <Settings2 className="w-4 h-4" />
              </button>

              {/* Кнопка переключения сетки фонового паттерна */}
              <button
                type="button"
                onClick={onToggleGrid}
                className={`p-2 rounded-xl border transition-all shadow-sm hover:shadow cursor-pointer ${
                  showGrid
                    ? 'border-neutral-300 dark:border-neutral-700 text-neutral-900 dark:text-neutral-100 bg-neutral-200/60 dark:bg-neutral-800'
                    : 'border-neutral-200 dark:border-neutral-800 text-neutral-400 dark:text-neutral-600 bg-white dark:bg-neutral-900 hover:text-neutral-700 dark:hover:text-neutral-300'
                }`}
                title={showGrid ? 'Отключить сетку фона' : 'Включить сетку фона'}
                aria-label="Переключить сетку фона"
              >
                <Grid className="w-4 h-4" />
              </button>

              {/* Кнопка смены темы */}
              <button
                type="button"
                onClick={onToggleTheme}
                className="p-2 rounded-xl border border-neutral-200 dark:border-neutral-800 text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100 bg-white dark:bg-neutral-900 transition-all shadow-sm hover:shadow mr-1 cursor-pointer"
                title="Переключить тему"
                aria-label="Переключить тему оформления"
              >
                {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
            </div>

            {/* Мобильная кнопка меню (бургер) */}
            <button
              type="button"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden p-2 rounded-xl border border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300 bg-white dark:bg-neutral-900 transition-colors cursor-pointer"
              aria-label="Открыть мобильное меню действий"
            >
              {isMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>

            {/* Кнопка Создать цель */}
            <button
              type="button"
              onClick={onOpenCreateModal}
              className="flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 text-xs sm:text-sm font-medium hover:opacity-90 transition-opacity shadow-sm shrink-0 cursor-pointer"
              aria-label="Создать цель"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Создать цель</span>
            </button>

            {/* Выпадающая панель меню на мобилках */}
            {isMenuOpen && (
              <div className="md:hidden absolute right-0 top-full mt-2 w-56 p-2 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl shadow-xl z-50 flex flex-col gap-1">
                <button
                  type="button"
                  onClick={() => { onExport(); setIsMenuOpen(false); }}
                  className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-xl text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer transition-colors"
                >
                  <Download className="w-4 h-4 text-neutral-500" />
                  <span>Экспорт в JSON</span>
                </button>
                <button
                  type="button"
                  onClick={() => { fileInputRef.current?.click(); }}
                  className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-xl text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer transition-colors"
                >
                  <Upload className="w-4 h-4 text-neutral-500" />
                  <span>Импорт из JSON</span>
                </button>
                <button
                  type="button"
                  onClick={() => { onOpenCategoriesModal(); setIsMenuOpen(false); }}
                  className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-xl text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer transition-colors"
                >
                  <Settings2 className="w-4 h-4 text-neutral-500" />
                  <span>Категории</span>
                </button>
                <button
                  type="button"
                  onClick={() => { onOpenHotkeysModal(); setIsMenuOpen(false); }}
                  className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-xl text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer transition-colors"
                >
                  <Command className="w-4 h-4 text-neutral-500" />
                  <span>Горячие клавиши</span>
                </button>
                <button
                  type="button"
                  onClick={() => { onToggleGrid(); setIsMenuOpen(false); }}
                  className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-xl text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer transition-colors"
                >
                  <Grid className="w-4 h-4 text-neutral-500" />
                  <span>{showGrid ? 'Отключить сетку' : 'Включить сетку'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => { onToggleTheme(); setIsMenuOpen(false); }}
                  className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-xl text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer transition-colors"
                >
                  {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-neutral-500" />}
                  <span>{theme === 'dark' ? 'Светлая тема' : 'Темная тема'}</span>
                </button>
                <div className="h-px bg-neutral-200 dark:bg-neutral-800 my-1" />
                <button
                  type="button"
                  onClick={() => { setShowResetConfirm(true); setIsMenuOpen(false); }}
                  className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-xl text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer transition-colors"
                >
                  <RotateCcw className="w-4 h-4 text-red-500" />
                  <span>Сбросить данные</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Мобильная строка поиска */}
        <div className="relative flex items-center md:hidden w-full">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Поиск по целям и заметкам..."
            className="w-full text-xs sm:text-sm bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl pl-9 pr-3 py-2 outline-none focus:border-neutral-400 dark:focus:border-neutral-600 text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 transition-colors"
          />
        </div>
      </div>

      <input ref={fileInputRef} type="file" accept=".json" onChange={handleFileUpload} className="hidden" />
      <ConfirmModal
        isOpen={showResetConfirm}
        title="Сбросить карту?"
        message="Все ваши цели, задачи и заметки будут удалены. Это действие нельзя отменить."
        confirmText="Сбросить"
        onConfirm={() => { onReset(); setShowResetConfirm(false); }}
        onCancel={() => setShowResetConfirm(false)}
      />
      <ConfirmModal
        isOpen={!!alertMessage}
        title="Внимание"
        message={alertMessage}
        confirmText="Понятно"
        isDestructive={false}
        hideCancel={true}
        onConfirm={() => setAlertMessage('')}
        onCancel={() => setAlertMessage('')}
      />
    </header>
  );
};
