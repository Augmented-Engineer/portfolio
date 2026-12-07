import { AppData } from '../types';

export const initialData: AppData = {
  projects: [
    {
      id: 'proj-pulse',
      name: 'ProjectPulse Core',
      category: 'Web / React 19 / TypeScript',
      status: 'active',
      progress: 75,
      totalTasks: 4,
      color: '#6366f1',
      deadline: '30 сен, 20:00',
    },
    {
      id: 'proj-infra',
      name: 'DevOps & Workspace Scripts',
      category: 'Bash / Linux / Shell Automation',
      status: 'active',
      progress: 100,
      totalTasks: 2,
      color: '#10b981',
      deadline: '25 сен, 18:00',
    },
  ],
  tasks: [
    {
      id: 'task-1',
      title: 'Устранение рассинхронизации счетчиков и фильтрации задач',
      projectId: 'proj-pulse',
      priority: 'high',
      status: 'completed',
      dueDate: 'Сегодня, 14:00',
      createdAt: new Date().toISOString(),
      subtasks: [
        { id: 'sub-1-1', title: 'Динамический расчет totalTasks в ProjectCard', isCompleted: true },
        { id: 'sub-1-2', title: 'Учет веса завершенных подзадач в прогресс-баре', isCompleted: true },
        { id: 'sub-1-3', title: 'Переход к списку задач по клику на бейдж', isCompleted: true },
      ],
    },
    {
      id: 'task-2',
      title: 'Оптимизация экспорта документации в Markdown и PDF',
      projectId: 'proj-pulse',
      priority: 'medium',
      status: 'pending',
      dueDate: '22 сен, 16:00',
      createdAt: new Date().toISOString(),
      subtasks: [
        { id: 'sub-2-1', title: 'Изоляция стилей печати для чистого PDF', isCompleted: true },
        { id: 'sub-2-2', title: 'Форматирование дат и ревизий версий', isCompleted: false },
      ],
    },
    {
      id: 'task-3',
      title: 'Поддержка горячих клавиш (Ctrl + K, Ctrl + Enter, Escape)',
      projectId: 'proj-pulse',
      priority: 'high',
      status: 'completed',
      dueDate: 'Вчера, 18:00',
      createdAt: new Date().toISOString(),
      subtasks: [
        { id: 'sub-3-1', title: 'Открытие командной строки по Ctrl + K', isCompleted: true },
        { id: 'sub-3-2', title: 'Быстрое сохранение в модальных окнах через Enter', isCompleted: true },
      ],
    },
    {
      id: 'task-4',
      title: 'Тестирование персистентности в localStorage',
      projectId: 'proj-pulse',
      priority: 'low',
      status: 'pending',
      dueDate: '30 сен, 20:00',
      createdAt: new Date().toISOString(),
      subtasks: [],
    },
    {
      id: 'task-5',
      title: 'Создание лаунчера run.bat для Windows',
      projectId: 'proj-infra',
      priority: 'medium',
      status: 'completed',
      dueDate: '19 сен, 11:00',
      createdAt: new Date().toISOString(),
      subtasks: [
        { id: 'sub-5-1', title: 'Проверка PATH для Node.js', isCompleted: true },
        { id: 'sub-5-2', title: 'Автоустановка node_modules', isCompleted: true },
      ],
    },
    {
      id: 'task-6',
      title: 'Ярлык запуска ProjectPulse.desktop для Linux',
      projectId: 'proj-infra',
      priority: 'low',
      status: 'completed',
      dueDate: '19 сен, 11:30',
      createdAt: new Date().toISOString(),
      subtasks: [],
    },
  ],
  notes: [
    {
      id: 'note-1',
      title: 'Архитектурный пайплайн ProjectPulse',
      content: 'Стор построен на кастомном React-хуке useAppStore без лишних внешних зависимостей. Все данные синхронизируются с localStorage.',
      projectId: 'proj-pulse',
      tags: ['Архитектура', 'Стор'],
      createdAt: new Date().toISOString(),
    },
    {
      id: 'note-2',
      title: 'Команды запуска dev-окружения',
      content: 'Linux: ./run.sh или ярлык .desktop. Windows: run.bat из корня репозитория.',
      projectId: 'proj-infra',
      tags: ['DevOps', 'Шпаргалка'],
      createdAt: new Date().toISOString(),
    },
  ],
  ideas: [
    {
      id: 'idea-1',
      title: 'PWA-манифест и Service Worker для полной автономности',
      projectId: 'proj-pulse',
      status: 'in-progress',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'idea-2',
      title: 'Шифрование резервных копий JSON по мастер-паролю (AES-GCM)',
      projectId: 'proj-pulse',
      status: 'new',
      createdAt: new Date().toISOString(),
    },
  ],
  docs: [
    {
      id: 'doc-pulse-spec',
      title: 'Спецификация архитектуры ProjectPulse',
      category: 'Архитектура',
      projectId: 'proj-pulse',
      currentVersion: 'v1.2.0',
      updatedAt: '19 сен, 12:30',
      versions: [
        {
          id: 'ver-3',
          version: 'v1.2.0',
          title: 'Синхронизация подзадач и UI-навигация',
          createdAt: '19 сен, 12:30',
          changelog: '- Взвешенный расчет прогресса по выполненным модулям\n- Переход к задачам по клику на бейдж проекта\n- Исправлена фильтрация в TasksView',
          content: '# ProjectPulse Core v1.2.0\n\n### Архитектурные изменения\n1. Карточки проектов на Дашборде и во вкладке Проектов теперь динамически рассчитывают прогресс с учетом подзадач.\n2. Устранена рассинхронизация счетчиков.\n3. Добавлена сквозная навигация к задачам по клику на бейдж.',
        },
        {
          id: 'ver-2',
          version: 'v1.1.0',
          title: 'Очистка TypeScript и стандартизация типов',
          createdAt: '19 сен, 10:15',
          changelog: '- Устранены конфликты сигнатур addTaskDetailed\n- Согласованы параметры onAddIdea и onImportData',
          content: '# Рефакторинг типизации v1.1.0\n\nВсе компоненты строго типизированы без использования any.',
        },
        {
          id: 'ver-1',
          version: 'v1.0.0',
          title: 'Начальный релиз локального дашборда',
          createdAt: '18 сен, 19:00',
          changelog: '- Реализованы ключевые разделы системы\n- Внедрена темная и светлая тема оформления',
          content: '# Базовая версия\n\nАвтономный инструмент управления проектами.',
        },
      ],
    },
  ],
};

export const initialMockData = initialData;


export const emptyData: AppData = {
  projects: [],
  tasks: [],
  notes: [],
  ideas: [],
  docs: []
};
