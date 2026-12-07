import { useEffect, useState, useCallback } from 'react';
import { AppData, NavigationTab, Project, Task, Priority, Note, Idea, SubTask, ProjectDoc, DocVersion } from '../types';
import { storageService, emptyData } from '../services/storage';

const THEME_COLOR_KEY = 'project_pulse_accent_color';

export const PRESET_COLORS = [
  { id: 'blue', name: 'Синий', value: '#2563eb' },
  { id: 'indigo', name: 'Индиго', value: '#4f46e5' },
  { id: 'emerald', name: 'Изумруд', value: '#059669' },
  { id: 'violet', name: 'Фиолетовый', value: '#7c3aed' },
  { id: 'rose', name: 'Розовый', value: '#e11d48' },
  { id: 'amber', name: 'Янтарь', value: '#d97706' },
];

export function useAppStore() {
  const [activeTab, setActiveTab] = useState<NavigationTab>('dashboard');
  const [data, setData] = useState<AppData>(emptyData);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });
  const [accentColor, setAccentColor] = useState<string>(() => {
    return localStorage.getItem(THEME_COLOR_KEY) || '#2563eb';
  });
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    let isMounted = true;
    storageService.loadData().then((loaded) => {
      if (isMounted) setData(loaded);
    });
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDarkMode]);

  const applyAccentColor = useCallback((color: string) => {
    if (!color) return;
    const root = document.documentElement;
    root.style.setProperty('--primary', color);
    root.style.setProperty('--primary-hover', color);

    let cleanHex = color.replace('#', '');
    if (cleanHex.length === 3) {
      cleanHex = cleanHex.split('').map((c) => c + c).join('');
    }
    if (cleanHex.length === 6) {
      const r = parseInt(cleanHex.substring(0, 2), 16);
      const g = parseInt(cleanHex.substring(2, 4), 16);
      const b = parseInt(cleanHex.substring(4, 6), 16);
      root.style.setProperty('--primary-rgb', `${r}, ${g}, ${b}`);
      root.style.setProperty('--primary-light', `rgba(${r}, ${g}, ${b}, 0.15)`);
    }

    localStorage.setItem(THEME_COLOR_KEY, color);
    setAccentColor(color);
  }, []);

  useEffect(() => {
    applyAccentColor(accentColor);
  }, [accentColor, applyAccentColor]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        const searchInput = document.querySelector<HTMLInputElement>(
          'input[type="search"], input[placeholder*="Поиск"]'
        );
        searchInput?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const toggleTheme = () => setIsDarkMode((prev) => !prev);

  // --- Задачи ---
  const toggleTaskStatus = async (taskId: string) => {
    const updatedTasks = data.tasks.map((t) => {
      if (t.id === taskId) {
        const nextStatus = (t.status === 'completed' ? 'pending' : 'completed') as Task['status'];
        const isDone = nextStatus === 'completed';
        // Если задача выполнена — все подзадачи тоже становятся выполненными
        const updatedSubs = t.subtasks?.map((sub) => ({
          ...sub,
          isCompleted: isDone,
        }));

        return {
          ...t,
          status: nextStatus,
          subtasks: updatedSubs,
        };
      }
      return t;
    });

    const updatedProjects = data.projects.map((p) => {
      const projectTasks = updatedTasks.filter((t) => t.projectId === p.id);
      if (projectTasks.length === 0) return p;
      const completed = projectTasks.filter((t) => t.status === 'completed').length;
      const progress = Math.round((completed / projectTasks.length) * 100);
      return { ...p, progress, totalTasks: projectTasks.length };
    });

    const nextData: AppData = {
      ...data,
      tasks: updatedTasks,
      projects: updatedProjects,
    };

    setData(nextData);
    await storageService.saveData(nextData);
  };

  const addTask = async (title: string, projectId: string) => {
    await addTaskDetailed(title, projectId, 'medium', 'Скоро');
  };

  const addTaskDetailed = async (
    title: string,
    projectId: string,
    priority: Priority = 'medium',
    dueDate: string = 'Сегодня',
    subtasks?: SubTask[]
  ) => {
    if (!title.trim()) return;

    const newTask: Task = {
      id: 'task-' + Date.now(),
      projectId,
      title: title.trim(),
      status: 'pending',
      dueDate,
      priority,
      createdAt: new Date().toISOString(),
      subtasks: subtasks && subtasks.length > 0 ? subtasks : undefined,
    };

    const nextTasks = [newTask, ...data.tasks];
    const updatedProjects = data.projects.map((p) => {
      if (p.id === projectId) {
        const pTasks = nextTasks.filter((t) => t.projectId === p.id);
        const completed = pTasks.filter((t) => t.status === 'completed').length;
        return {
          ...p,
          totalTasks: pTasks.length,
          progress: Math.round((completed / pTasks.length) * 100),
        };
      }
      return p;
    });

    const nextData: AppData = {
      ...data,
      tasks: nextTasks,
      projects: updatedProjects,
    };

    setData(nextData);
    await storageService.saveData(nextData);
  };

  const updateTask = async (taskId: string, updates: Partial<Omit<Task, 'id'>>) => {
    const nextTasks = data.tasks.map((t) => (t.id === taskId ? { ...t, ...updates } : t));
    const nextData: AppData = { ...data, tasks: nextTasks };
    setData(nextData);
    await storageService.saveData(nextData);
  };

  const deleteTask = async (taskId: string) => {
    const taskToDelete = data.tasks.find((t) => t.id === taskId);
    const nextTasks = data.tasks.filter((t) => t.id !== taskId);

    const updatedProjects = data.projects.map((p) => {
      if (taskToDelete && p.id === taskToDelete.projectId) {
        const pTasks = nextTasks.filter((t) => t.projectId === p.id);
        const completed = pTasks.filter((t) => t.status === 'completed').length;
        return {
          ...p,
          totalTasks: pTasks.length,
          progress: pTasks.length > 0 ? Math.round((completed / pTasks.length) * 100) : 0,
        };
      }
      return p;
    });

    const nextData: AppData = {
      ...data,
      tasks: nextTasks,
      projects: updatedProjects,
    };

    setData(nextData);
    await storageService.saveData(nextData);
  };

  // --- Подзадачи ---
  const toggleSubTask = async (taskId: string, subTaskId: string) => {
    const nextTasks = data.tasks.map((task) => {
      if (task.id !== taskId || !task.subtasks) return task;
      const nextSubs = task.subtasks.map((st) =>
        st.id === subTaskId ? { ...st, isCompleted: !st.isCompleted } : st
      );
      const allCompleted = nextSubs.length > 0 && nextSubs.every((st) => st.isCompleted);
      return {
        ...task,
        subtasks: nextSubs,
        status: (allCompleted ? 'completed' : 'pending') as Task['status'],
      };
    });

    const nextData: AppData = { ...data, tasks: nextTasks };
    setData(nextData);
    await storageService.saveData(nextData);
  };

  // --- Проекты ---
  const createProject = async (
    projectData: Omit<Project, 'id' | 'progress' | 'totalTasks'>
  ) => {
    const newProject: Project = {
      ...projectData,
      id: 'proj-' + Date.now(),
      progress: 0,
      totalTasks: 0,
    };

    const nextData: AppData = {
      ...data,
      projects: [newProject, ...data.projects],
    };

    setData(nextData);
    await storageService.saveData(nextData);
  };

  const updateProject = async (projectId: string, updates: Partial<Omit<Project, 'id'>>) => {
    const nextProjects = data.projects.map((p) => (p.id === projectId ? { ...p, ...updates } : p));
    const nextData: AppData = { ...data, projects: nextProjects };
    setData(nextData);
    await storageService.saveData(nextData);
  };

  const archiveProject = async (projectId: string) => {
    const nextProjects = data.projects.map((p) => {
      if (p.id === projectId) {
        return {
          ...p,
          status: (p.status === 'active' ? 'archived' : 'active') as 'active' | 'archived',
        };
      }
      return p;
    });

    const nextData: AppData = { ...data, projects: nextProjects };
    setData(nextData);
    await storageService.saveData(nextData);
  };

  const deleteProject = async (projectId: string) => {
    const nextProjects = data.projects.filter((p) => p.id !== projectId);
    const nextTasks = data.tasks.filter((t) => t.projectId !== projectId);
    const nextNotes = data.notes.filter((n) => n.projectId !== projectId);
    const nextIdeas = (data.ideas || []).filter((i) => i.projectId !== projectId);
    const nextDocs = (data.docs || []).filter((d) => d.projectId !== projectId);
    const nextData: AppData = {
      ...data,
      projects: nextProjects,
      tasks: nextTasks,
      notes: nextNotes,
      ideas: nextIdeas,
      docs: nextDocs,
    };

    setData(nextData);
    await storageService.saveData(nextData);
  };

  // --- Заметки ---
  const createNote = async (noteData: Omit<Note, 'id' | 'createdAt'>) => {
    const newNote: Note = {
      ...noteData,
      id: 'note-' + Date.now(),
      createdAt: new Date().toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' }),
    };

    const nextData: AppData = {
      ...data,
      notes: [newNote, ...data.notes],
    };

    setData(nextData);
    await storageService.saveData(nextData);
  };

  const updateNote = async (noteId: string, updates: Partial<Omit<Note, 'id'>>) => {
    const nextNotes = data.notes.map((n) => (n.id === noteId ? { ...n, ...updates } : n));
    const nextData: AppData = { ...data, notes: nextNotes };
    setData(nextData);
    await storageService.saveData(nextData);
  };

  const deleteNote = async (noteId: string) => {
    const nextData: AppData = {
      ...data,
      notes: data.notes.filter((n) => n.id !== noteId),
    };

    setData(nextData);
    await storageService.saveData(nextData);
  };

  // --- Идеи ---
  const createIdea = async (title: string, projectId: string) => {
    if (!title.trim()) return;
    const newIdea: Idea = {
      id: 'idea-' + Date.now(),
      projectId,
      title: title.trim(),
      description: '',
      status: 'new',
    };

    const nextData: AppData = {
      ...data,
      ideas: [newIdea, ...(data.ideas || [])],
    };

    setData(nextData);
    await storageService.saveData(nextData);
  };

  const createIdeaDetailed = async (ideaData: Omit<Idea, 'id'>) => {
    const newIdea: Idea = {
      ...ideaData,
      id: 'idea-' + Date.now(),
    };

    const nextData: AppData = {
      ...data,
      ideas: [newIdea, ...(data.ideas || [])],
    };

    setData(nextData);
    await storageService.saveData(nextData);
  };

  const updateIdea = async (ideaId: string, updates: Partial<Omit<Idea, 'id'>>) => {
    const nextIdeas = (data.ideas || []).map((i) => (i.id === ideaId ? { ...i, ...updates } : i));
    const nextData: AppData = { ...data, ideas: nextIdeas };
    setData(nextData);
    await storageService.saveData(nextData);
  };

  const updateIdeaStatus = async (ideaId: string, status: Idea['status']) => {
    await updateIdea(ideaId, { status });
  };

  const deleteIdea = async (ideaId: string) => {
    const nextData: AppData = {
      ...data,
      ideas: (data.ideas || []).filter((i) => i.id !== ideaId),
    };

    setData(nextData);
    await storageService.saveData(nextData);
  };

  // --- Документы и Версии ---
  const createDoc = async (docData: Omit<ProjectDoc, 'id' | 'updatedAt'>) => {
    const now = new Date().toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' });
    const newDoc: ProjectDoc = {
      ...docData,
      id: 'doc-' + Date.now(),
      updatedAt: now,
    };

    const nextData: AppData = {
      ...data,
      docs: [newDoc, ...(data.docs || [])],
    };

    setData(nextData);
    await storageService.saveData(nextData);
  };

  const addDocVersion = async (
    docId: string,
    versionData: Omit<DocVersion, 'id'> & { createdAt?: string }
  ) => {
    const now = new Date();
    const dateStr = now.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
    const timeStr = now.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
    const defaultDateTime = `${dateStr}, ${timeStr}`;

    const finalCreatedAt = versionData.createdAt && versionData.createdAt.trim() 
      ? versionData.createdAt.trim() 
      : defaultDateTime;

    const nextDocs = (data.docs || []).map((d) => {
      if (d.id !== docId) return d;
      const newVer: DocVersion = {
        id: 'ver-' + Date.now(),
        version: versionData.version,
        title: versionData.title,
        changelog: versionData.changelog,
        content: versionData.content,
        createdAt: finalCreatedAt,
      };
      return {
        ...d,
        currentVersion: versionData.version,
        updatedAt: finalCreatedAt,
        versions: [newVer, ...d.versions],
      };
    });

    const nextData: AppData = { ...data, docs: nextDocs };
    setData(nextData);
    await storageService.saveData(nextData);
  };
  const updateDocVersion = async (
    docId: string,
    versionId: string,
    updates: Partial<Omit<DocVersion, 'id' | 'createdAt'>>
  ) => {
    const now = new Date().toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' });
    const nextDocs = (data.docs || []).map((d) => {
      if (d.id === docId) {
        const nextVersions = d.versions.map((v) => (v.id === versionId ? { ...v, ...updates } : v));
        return {
          ...d,
          updatedAt: now,
          versions: nextVersions,
        };
      }
      return d;
    });

    const nextData: AppData = { ...data, docs: nextDocs };
    setData(nextData);
    await storageService.saveData(nextData);
  };

  const deleteDoc = async (docId: string) => {
    const nextData: AppData = {
      ...data,
      docs: (data.docs || []).filter((d) => d.id !== docId),
    };

    setData(nextData);
    await storageService.saveData(nextData);
  };

  // --- Сброс и импорт ---
  const resetData = async () => {
    setData(emptyData);
    await storageService.saveData(emptyData);
  };

  const importData = async (importedData: AppData, themeColor?: string) => {
    setData(importedData);
    await storageService.saveData(importedData);
    if (themeColor) {
      applyAccentColor(themeColor);
    }
  };

  return {
    activeTab,
    setActiveTab,
    data,
    isDarkMode,
    toggleTheme,
    accentColor,
    setAccentColor: applyAccentColor,
    searchQuery,
    setSearchQuery,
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
    createDoc,
    addDocVersion,
    updateDocVersion,
    deleteDoc,
    resetData,
    importData,
  };
}
