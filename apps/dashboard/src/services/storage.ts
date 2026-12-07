import { AppData, Project, Task } from '../types';

const LOCAL_STORAGE_KEY = 'project_pulse_app_state_v1';

export const emptyData: AppData = {
  projects: [],
  tasks: [],
  notes: [],
  ideas: [],
  docs: []
};

const demoProjects: Project[] = [
  {
    id: 'proj-demo-1',
    name: 'Project Pulse Redesign',
    category: 'Frontend',
    description: 'Интеграция дизайн-системы, виджетов аналитики и адаптивного интерфейса.',
    color: '#00e5bf',
    status: 'active',
    progress: 65,
    totalTasks: 3,
    deadline: '30 Сен'
  }
];

const demoTasks: Task[] = [
  {
    id: 'task-demo-1',
    projectId: 'proj-demo-1',
    title: 'Настроить цветовую палитру графиков',
    status: 'completed',
    dueDate: '2026-09-28',
    priority: 'medium',
    createdAt: new Date().toISOString()
  },
  {
    id: 'task-demo-2',
    projectId: 'proj-demo-1',
    title: 'Реализовать фильтрацию по тегам',
    status: 'pending',
    dueDate: '2026-09-30',
    priority: 'high',
    createdAt: new Date().toISOString()
  },
  {
    id: 'task-demo-3',
    projectId: 'proj-demo-1',
    title: 'Оптимизировать рендеринг календаря',
    status: 'pending',
    dueDate: '2026-10-02',
    priority: 'low',
    createdAt: new Date().toISOString()
  }
];

export const initialData: AppData = {
  projects: demoProjects,
  tasks: demoTasks,
  notes: [],
  ideas: [],
  docs: []
};

export const storageService = {
  async loadData(): Promise<AppData> {
    try {
      const cached = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed && Array.isArray(parsed.projects) && parsed.projects.length > 0) {
          return parsed;
        }
      }
    } catch {
      // Игнорируем ошибки парсинга
    }

    this.saveToCache(initialData);
    return initialData;
  },

  saveToCache(data: AppData): void {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Игнорируем квоту браузера
    }
  },

  async saveData(data: AppData): Promise<void> {
    // В статике сохраняем исключительно в localStorage браузера
    this.saveToCache(data);
  },
};
