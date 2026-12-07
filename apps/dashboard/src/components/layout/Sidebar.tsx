import React, { useState } from 'react';
import {
  LayoutDashboard,
  FolderGit2,
  CheckSquare,
  StickyNote,
  Lightbulb,
  FileCode2,
  BarChart3,
  Settings,
  X,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { NavigationTab } from '../../types';

export interface SidebarProps {
  activeTab: NavigationTab;
  onSelectTab: (tab: NavigationTab) => void;
  isOpen?: boolean;
  onClose?: () => void;
}

interface NavItem {
  id: NavigationTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const navItems: NavItem[] = [
  { id: 'dashboard', label: 'Дашборд', icon: LayoutDashboard },
  { id: 'projects', label: 'Проекты', icon: FolderGit2 },
  { id: 'tasks', label: 'Задачи', icon: CheckSquare },
  { id: 'notes', label: 'Заметки', icon: StickyNote },
  { id: 'ideas', label: 'Идеи', icon: Lightbulb },
  { id: 'docs', label: 'Документация', icon: FileCode2 },
  { id: 'analytics', label: 'Аналитика', icon: BarChart3 },
  { id: 'settings', label: 'Настройки', icon: Settings },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  isOpen = false,
  onClose,
}) => {
  const [isCollapsed, setIsCollapsed] = useState<boolean>(false);

  return (
    <>
      {/* Плавный бэкдроп затемнения на мобилках */}
        {/* Плавный оверлей с размытием без фризов при закрытии */}
        <div
          onClick={onClose}
          aria-hidden="true"
          className={`fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden transition-opacity duration-300 ease-in-out ${
            isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
          }`}
        />

        <aside
          className={`fixed inset-y-0 left-0 z-50 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col transform-gpu will-change-transform transition-transform duration-300 ease-in-out lg:transform-none lg:transition-[width] lg:duration-200 lg:static lg:translate-x-0 ${
            isOpen ? 'translate-x-0 shadow-2xl w-64' : '-translate-x-full w-64'
          } ${isCollapsed ? 'lg:w-[72px]' : 'lg:w-64'}`}
        >
        {/* Шапка: Логотип и переключатель сворачивания */}
        <div className="h-16 px-3.5 flex items-center justify-between border-b border-slate-100 dark:border-slate-800/60 shrink-0 overflow-hidden">
          {isCollapsed ? (
            <button
              type="button"
              onClick={() => setIsCollapsed(false)}
              className="w-10 h-10 mx-auto rounded-xl flex items-center justify-center text-white font-bold shadow-md shadow-indigo-500/20 transition-transform hover:scale-105 group relative cursor-pointer"
              style={{ backgroundColor: 'var(--primary)' }}
              title="Развернуть меню"
            >
              <span className="group-hover:hidden">P</span>
              <ChevronRight className="w-5 h-5 hidden group-hover:block" />
            </button>
          ) : (
            <>
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-bold shadow-md shadow-indigo-500/20 shrink-0"
                  style={{ backgroundColor: 'var(--primary)' }}
                >
                  P
                </div>
                <div className="min-w-0 truncate">
                  <h1 className="font-bold text-sm tracking-tight text-slate-900 dark:text-white truncate">
                    ProjectPulse
                  </h1>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    Workspace & Docs
                  </p>
                </div>
              </div>

              {/* Десктопная кнопка свернуть */}
              <button
                type="button"
                onClick={() => setIsCollapsed(true)}
                className="hidden lg:flex items-center justify-center w-7 h-7 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0 ml-2"
                title="Свернуть меню"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              {/* Мобильный крестик */}
              {onClose && (
                <button
                  type="button"
                  onClick={onClose}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white lg:hidden"
                  title="Закрыть меню"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </>
          )}
        </div>

        {/* Навигационные табы */}
        <nav className="flex-1 p-2.5 space-y-1 overflow-y-auto overflow-x-hidden">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectTab(item.id);
                    if (onClose) onClose();
                  if (onClose) onClose();
                }}
                title={isCollapsed ? item.label : undefined}
                className={`w-full flex items-center rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                  isCollapsed ? 'justify-center h-10 w-10 mx-auto px-0' : 'gap-3 px-3.5 py-2.5'
                } ${
                  isActive
                    ? 'text-white shadow-sm font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white'
                }`}
                style={isActive ? { backgroundColor: 'var(--primary)' } : undefined}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {!isCollapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>
      </aside>
    </>
  );
};