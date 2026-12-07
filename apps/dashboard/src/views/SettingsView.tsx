import React, { useRef, useState } from 'react';
import { 
  Download, Upload, RotateCcw, Check, Sun, Moon, 
  ShieldCheck, AlertTriangle, CheckCircle2 
} from 'lucide-react';
import { AppData } from '../types';
import { PRESET_COLORS } from '../store/useAppStore';
import { backupService } from '../services/backupService';
import { ConfirmModal } from '../components/common/ConfirmModal';

interface SettingsViewProps {
  isDarkMode: boolean;
  accentColor: string;
  data: AppData;
  onToggleTheme: () => void;
  onSelectColor: (color: string) => void;
  onResetData: () => void;
  onImportData: (data: AppData, themeColor?: string) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  isDarkMode,
  accentColor,
  data,
  onToggleTheme,
  onSelectColor,
  onResetData,
  onImportData,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);
  const [pendingImport, setPendingImport] = useState<{ data: AppData; themeColor?: string; count: number } | null>(null);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const showNotification = (text: string, type: 'success' | 'error' = 'success') => {
    setStatusMessage({ text, type });
    setTimeout(() => setStatusMessage(null), 4000);
  };

  const handleExport = () => {
    try {
      backupService.exportToFile(data, accentColor, isDarkMode);
      showNotification('Файл резервной копии успешно сохранен!');
    } catch {
      showNotification('Не удалось экспортировать данные', 'error');
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const parsed = await backupService.parseBackupFile(file);
      const totalItems = 
        (parsed.data.projects?.length || 0) +
        (parsed.data.tasks?.length || 0) +
        (parsed.data.notes?.length || 0) +
        (parsed.data.ideas?.length || 0) +
        (parsed.data.docs?.length || 0);

      setPendingImport({
        data: parsed.data,
        themeColor: parsed.accentColor,
        count: totalItems,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Ошибка при загрузке файла';
      showNotification(msg, 'error');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const confirmImport = () => {
    if (!pendingImport) return;
    onImportData(pendingImport.data, pendingImport.themeColor);
    setPendingImport(null);
    showNotification('Данные успешно импортированы и обновлены!');
  };

  return (
    <div className="space-y-8 max-w-4xl pb-12">
      <header>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
          Настройки системы
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Внешний вид интерфейса, экспорт/импорт прогресса и управление хранилищем.
        </p>
      </header>

      {/* Уведомление об операции */}
      {statusMessage && (
        <div
          className={`p-3.5 rounded-2xl text-xs font-medium flex items-center gap-2.5 transition-all animate-in fade-in duration-200 ${
            statusMessage.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900'
              : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-900'
          }`}
        >
          {statusMessage.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-500" />
          ) : (
            <AlertTriangle className="w-4 h-4 shrink-0 text-rose-500" />
          )}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* 1. Настройки темы и цвета */}
      <section className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-6">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Внешний вид и тема
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Переключение ночного режима и акцентных цветов панели.
          </p>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
          <div>
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
              Цветовая схема
            </span>
            <span className="text-[11px] text-slate-400">
              {isDarkMode ? 'Включена тёмная тема' : 'Включена светлая тема'}
            </span>
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            {isDarkMode ? (
              <>
                <Moon className="w-4 h-4 text-indigo-400" />
                <span>Тёмная</span>
              </>
            ) : (
              <>
                <Sun className="w-4 h-4 text-amber-500" />
                <span>Светлая</span>
              </>
            )}
          </button>
        </div>

        <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-3">
            Основной цвет акцента
          </span>

          <div className="flex flex-wrap items-center gap-3">
            {PRESET_COLORS.map((preset) => {
              const isSelected = preset.value.toLowerCase() === accentColor.toLowerCase();
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onSelectColor(preset.value)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-slate-400 text-xs font-medium cursor-pointer transition-transform hover:scale-105"
                >
                  <span
                    className="w-4 h-4 rounded-full flex items-center justify-center text-white"
                    style={{ backgroundColor: preset.value }}
                  >
                    {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                  </span>
                  <span className="text-slate-700 dark:text-slate-300">{preset.name}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-3">
            <span className="text-xs text-slate-500 dark:text-slate-400">Произвольный HEX:</span>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={accentColor}
                onChange={(e) => onSelectColor(e.target.value)}
                className="w-8 h-8 rounded-lg cursor-pointer border border-slate-200 dark:border-slate-700 bg-transparent"
              />
              <input
                type="text"
                value={accentColor.toUpperCase()}
                onChange={(e) => {
                  if (/^#[0-9A-Fa-f]{0,6}$/.test(e.target.value)) {
                    onSelectColor(e.target.value);
                  }
                }}
                maxLength={7}
                className="px-2.5 py-1 text-xs font-mono rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 uppercase focus:outline-none focus:ring-1 focus:ring-[var(--primary)] text-slate-800 dark:text-slate-200"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Резервное копирование, экспорт и импорт */}
      <section className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-6">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Резервное копирование и экспорт
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Сохранение всех проектов, задач, подзадач, базы идей и документации в файл JSON.
          </p>
        </div>

        {/* Сводка текущего объема данных */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 p-3.5 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-100 dark:border-slate-800 text-center">
          <div>
            <span className="text-base font-bold text-slate-800 dark:text-white">{data.projects?.length || 0}</span>
            <span className="block text-[11px] text-slate-400">Проектов</span>
          </div>
          <div>
            <span className="text-base font-bold text-slate-800 dark:text-white">{data.tasks?.length || 0}</span>
            <span className="block text-[11px] text-slate-400">Задач/Модулей</span>
          </div>
          <div>
            <span className="text-base font-bold text-slate-800 dark:text-white">{data.notes?.length || 0}</span>
            <span className="block text-[11px] text-slate-400">Заметок</span>
          </div>
          <div>
            <span className="text-base font-bold text-slate-800 dark:text-white">{data.ideas?.length || 0}</span>
            <span className="block text-[11px] text-slate-400">Идей</span>
          </div>
          <div>
            <span className="text-base font-bold text-slate-800 dark:text-white">{data.docs?.length || 0}</span>
            <span className="block text-[11px] text-slate-400">Документов</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          {/* Кнопка экспорта */}
          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-col justify-between space-y-3">
            <div>
              <div className="flex items-center gap-2 font-semibold text-xs text-slate-800 dark:text-white mb-1">
                <Download className="w-4 h-4 text-emerald-500" />
                <span>Экспорт резервной копии</span>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Сгенерирует единый JSON-файл со всей текущей базой данных для переноса или архивации.
              </p>
            </div>

            <button
              type="button"
              onClick={handleExport}
              className="w-full py-2 px-3 rounded-xl text-xs font-semibold text-white transition-opacity hover:opacity-90 flex items-center justify-center gap-2 cursor-pointer shadow-xs"
              style={{ backgroundColor: 'var(--primary)' }}
            >
              <Download className="w-4 h-4" />
              <span>Скачать бэкап (.json)</span>
            </button>
          </div>

          {/* Кнопка импорта */}
          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-col justify-between space-y-3">
            <div>
              <div className="flex items-center gap-2 font-semibold text-xs text-slate-800 dark:text-white mb-1">
                <Upload className="w-4 h-4 text-blue-500" />
                <span>Восстановление из файла</span>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Загрузите ранее экспортированный JSON-файл для восстановления структуры задач и прогресса.
              </p>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFileSelect}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full py-2 px-3 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-700/70 transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>Загрузить резервную копию</span>
            </button>
          </div>
        </div>

        {/* Сброс данных */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
              Сброс к исходным демо-данным
            </span>
            <span className="text-[11px] text-slate-400">
              Очистит пользовательские изменения и восстановит начальный демо-проект ProjectPulse Core.
            </span>
          </div>

          <button
            type="button"
            onClick={() => setIsResetConfirmOpen(true)}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/30 hover:bg-rose-100 dark:hover:bg-rose-900/40 transition-colors flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Сбросить данные</span>
          </button>
        </div>
      </section>

      {/* О безопасности */}
      <footer className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200/60 dark:border-slate-800/60 text-xs text-slate-500 flex items-start gap-2.5">
        <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
        <p className="text-[11px] leading-relaxed">
          Все ваши данные сохраняются строго в изолированном локальном хранилище вашего браузера (Local Storage) без отправки на сторонние серверы. Регулярно скачивайте резервную копию при очистке истории браузера.
        </p>
      </footer>

      {/* Модальное окно подтверждения импорта */}
      <ConfirmModal
        isOpen={Boolean(pendingImport)}
        title="Восстановление из резервной копии"
        message={`Внимание: загрузка бэкапа полностью заменит текущие проекты, задачи и документы на объектах из файла (всего элементов: ${pendingImport?.count || 0}). Продолжить восстановление?`}
        confirmText="Да, восстановить данные"
        onConfirm={confirmImport}
        onClose={() => setPendingImport(null)}
      />

      {/* Модальное окно подтверждения сброса */}
      <ConfirmModal
        isOpen={isResetConfirmOpen}
        title="Сброс к заводским демо-данным"
        message="Вы уверены, что хотите сбросить все внесённые данные? Ваши созданные проекты и задачи будут удалены."
        confirmText="Сбросить всё"
        onConfirm={() => {
          onResetData();
          setIsResetConfirmOpen(false);
          showNotification('Данные успешно сброшены к начальному состоянию.');
        }}
        onClose={() => setIsResetConfirmOpen(false)}
      />
    </div>
  );
};
