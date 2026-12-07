import { CategoryItem, Goal } from '@/types/roadmap';

export const DEFAULT_CATEGORIES: CategoryItem[] = [
  {
    id: 'cat-1',
    name: 'Здоровье',
    color: 'text-emerald-500',
    bgLight: 'bg-emerald-50',
    bgDark: 'dark:bg-emerald-950/40',
    borderLight: 'border-emerald-200',
    borderDark: 'dark:border-emerald-800/50',
  },
  {
    id: 'cat-2',
    name: 'Карьера',
    color: 'text-sky-500',
    bgLight: 'bg-sky-50',
    bgDark: 'dark:bg-sky-950/40',
    borderLight: 'border-sky-200',
    borderDark: 'dark:border-sky-800/50',
  },
  {
    id: 'cat-3',
    name: 'Финансы',
    color: 'text-amber-500',
    bgLight: 'bg-amber-50',
    bgDark: 'dark:bg-amber-950/40',
    borderLight: 'border-amber-200',
    borderDark: 'dark:border-amber-800/50',
  },
  {
    id: 'cat-4',
    name: 'Личное',
    color: 'text-purple-500',
    bgLight: 'bg-purple-50',
    bgDark: 'dark:bg-purple-950/40',
    borderLight: 'border-purple-200',
    borderDark: 'dark:border-purple-800/50',
  },
  {
    id: 'cat-5',
    name: 'Обучение',
    color: 'text-rose-500',
    bgLight: 'bg-rose-50',
    bgDark: 'dark:bg-rose-950/40',
    borderLight: 'border-rose-200',
    borderDark: 'dark:border-rose-800/50',
  },
];

export const INITIAL_GOALS: Goal[] = [
  {
    id: 'g-1',
    title: 'Запустить MVP Life Roadmap',
    description: 'Собрать рабочую локальную версию дорожной карты с чистой архитектурой и хоткеями.',
    category: 'Карьера',
    horizon: 'week',
    targetDate: '2026-11-02',
    completed: false,
    tasks: [
      {
        id: 't-1-1',
        title: 'Разбить монолит на чистые слои',
        completed: true,
        subtasks: [
          { id: 'st-1-1-1', title: 'Описать типы и интерфейсы', completed: true },
          { id: 'st-1-1-2', title: 'Реализовать хранилище с валидацией', completed: true },
        ],
      },
      {
        id: 't-1-2',
        title: 'Подключить кастомные хуки навигации',
        completed: false,
        subtasks: [
          { id: 'st-1-2-1', title: 'Связать клавиатурные шорткаты', completed: false },
          { id: 'st-1-2-2', title: 'Откалибровать правый скруббер дат', completed: false },
        ],
      },
    ],
    notes: [
      {
        id: 'n-1-1',
        text: 'Не перегружать интерфейс лишними тулбарами. Сохранять швейцарский минимализм.',
        createdAt: '26 Окт 2026, 09:00',
      },
    ],
  },
  {
    id: 'g-2',
    title: 'Регулярные кардио-тренировки',
    description: 'Выйти на стабильные 3 тренировки в неделю и поддерживать режим сна.',
    category: 'Здоровье',
    horizon: 'month',
    targetDate: '2026-11-25',
    completed: false,
    tasks: [
      {
        id: 't-2-1',
        title: 'План утренних пробежек',
        completed: false,
        subtasks: [
          { id: 'st-2-1-1', title: 'Купить беговые кроссовки под сезон', completed: true },
          { id: 'st-2-1-2', title: 'Составить трек в парке на 5 км', completed: false },
        ],
      },
    ],
    notes: [],
  },
  {
    id: 'g-3',
    title: 'Формирование подушки безопасности',
    description: 'Накопить фонд на 6 месяцев базовых расходов без рисковых инструментов.',
    category: 'Финансы',
    horizon: 'year',
    targetDate: '2027-05-01',
    completed: false,
    tasks: [
      {
        id: 't-3-1',
        title: 'Оптимизировать регулярные подписки и траты',
        completed: false,
        subtasks: [],
      },
    ],
    notes: [],
  },
];
