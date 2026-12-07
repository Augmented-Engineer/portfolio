import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/layout/Sidebar';
import { TopHeader } from './components/layout/TopHeader';
import { DashboardView } from './views/DashboardView';
import { ProjectsView } from './views/ProjectsView';
import { TasksView } from './views/TasksView';
import { NotesView } from './views/NotesView';
import { IdeasView } from './views/IdeasView';
import { DocsView } from './views/DocsView';
import { AnalyticsView } from './views/AnalyticsView';
import { SettingsView } from './views/SettingsView';
import { CommandPalette } from './components/common/CommandPalette';
import { useAppStore } from './store/useAppStore';
import { NavigationTab } from './types';

export const App: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    data,
    isDarkMode,
    toggleTheme,
    accentColor,
    setAccentColor,
    toggleTaskStatus,
    addTask,
    addTaskDetailed,
    updateTask,
    toggleSubTask,
    deleteTask,
    createProject,
    updateProject,
    archiveProject,
    deleteProject,
    createNote,
    updateNote,
    deleteNote,
    createIdea,
    createIdeaDetailed,
    updateIdea,
    updateIdeaStatus,
    deleteIdea,
    resetData,
    importData,
  } = useAppStore();

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [selectedTasksProjectId, setSelectedTasksProjectId] = useState<string>('all');

  const handleNavigateWithProject = (tab: NavigationTab, projectId?: string) => {
    if (projectId) {
      setSelectedTasksProjectId(projectId);
    }
    setActiveTab(tab);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="flex h-[100dvh] bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans antialiased overflow-hidden">
      <Sidebar activeTab={activeTab} onSelectTab={setActiveTab} isOpen={isMobileMenuOpen} onClose={() => setIsMobileMenuOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <TopHeader
          onToggleTheme={toggleTheme}
          onOpenMenu={() => setIsMobileMenuOpen(true)}
          onSelectColor={setAccentColor}
          onOpenSearch={() => setIsSearchOpen(true)}
        />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            {activeTab === 'dashboard' && (
              <DashboardView
                data={data}
                onToggleTask={toggleTaskStatus}
                onToggleSubTask={toggleSubTask}
                onAddTask={addTask}
                onAddNote={(title, content, pId) =>
                  createNote({ title, content, projectId: pId, tags: ['Быстрое'] })
                }
                onAddIdea={createIdea}
                onNavigate={handleNavigateWithProject}
              />
            )}

            {activeTab === 'projects' && (
              <ProjectsView
                projects={data.projects}
                tasks={data.tasks}
                onCreateProject={createProject}
                onUpdateProject={updateProject}
                onArchiveProject={archiveProject}
                onDeleteProject={deleteProject}
                onNavigate={handleNavigateWithProject}
              />
            )}

            {activeTab === 'tasks' && (
              <TasksView
                initialProjectId={selectedTasksProjectId}
                tasks={data.tasks}
                projects={data.projects}
                onToggleTask={toggleTaskStatus}
                onAddTaskDetailed={addTaskDetailed}
                onUpdateTask={updateTask}
                onToggleSubTask={toggleSubTask}
                onDeleteTask={deleteTask}
              />
            )}

            {activeTab === 'notes' && (
              <NotesView
                notes={data.notes}
                projects={data.projects}
                onCreateNote={createNote}
                onUpdateNote={updateNote}
                onDeleteNote={deleteNote}
              />
            )}

            {activeTab === 'ideas' && (
              <IdeasView
                ideas={data.ideas || []}
                projects={data.projects}
                onCreateIdeaDetailed={createIdeaDetailed}
                onUpdateIdea={updateIdea}
                onUpdateIdeaStatus={updateIdeaStatus}
                onDeleteIdea={deleteIdea}
              />
            )}

            {activeTab === 'docs' && (
              <DocsView projects={data.projects} />
            )}

            {activeTab === 'analytics' && (
              <AnalyticsView data={data} />
            )}

            {activeTab === 'settings' && (
              <SettingsView
                isDarkMode={isDarkMode}
                accentColor={accentColor}
                data={data}
                onToggleTheme={toggleTheme}
                onSelectColor={setAccentColor}
                onResetData={resetData}
                onImportData={importData}
              />
            )}
          </div>
        </main>
      </div>

      <CommandPalette
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        data={data}
        onNavigate={setActiveTab}
      />
    </div>
  );
};

export default App;
