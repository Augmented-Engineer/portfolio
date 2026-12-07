import { Goal, Category, Horizon } from '@/types/roadmap';
import { INITIAL_GOALS } from '@/constants/initialData';

const STORAGE_KEY = 'life_roadmap_goals_v4';
const THEME_KEY = 'life_roadmap_theme_v4';

const VALID_CATEGORIES: Category[] = ['Здоровье', 'Карьера', 'Финансы', 'Личное', 'Обучение'];
const VALID_HORIZONS: Array<Exclude<Horizon, 'all'>> = ['week', 'month', 'year', 'life'];

// Валидация подзадачи
function isValidSubtask(st: unknown): boolean {
    if (typeof st !== 'object' || st === null) return false;
    const s = st as Record<string, unknown>;
    return typeof s.id === 'string' && typeof s.title === 'string' && typeof s.completed === 'boolean';
}

// Валидация задачи
function isValidTask(t: unknown): boolean {
    if (typeof t !== 'object' || t === null) return false;
    const task = t as Record<string, unknown>;
    return (
        typeof task.id === 'string' &&
        typeof task.title === 'string' &&
        typeof task.completed === 'boolean' &&
        Array.isArray(task.subtasks) &&
        task.subtasks.every(isValidSubtask)
    );
}

// Валидация заметки
function isValidNote(n: unknown): boolean {
    if (typeof n !== 'object' || n === null) return false;
    const note = n as Record<string, unknown>;
    return typeof note.id === 'string' && typeof note.text === 'string' && typeof note.createdAt === 'string';
}

// Проверка одного объекта Goal
export function isValidGoal(g: unknown): g is Goal {
    if (typeof g !== 'object' || g === null) return false;
    const goal = g as Record<string, unknown>;

    return (
        typeof goal.id === 'string' &&
        typeof goal.title === 'string' &&
        typeof goal.description === 'string' &&
        VALID_CATEGORIES.includes(goal.category as Category) &&
        VALID_HORIZONS.includes(goal.horizon as Exclude<Horizon, 'all'>) &&
        typeof goal.targetDate === 'string' &&
        typeof goal.completed === 'boolean' &&
        Array.isArray(goal.tasks) &&
        goal.tasks.every(isValidTask) &&
        Array.isArray(goal.notes) &&
        goal.notes.every(isValidNote)
    );
}

// Валидация всего массива импортируемых данных
export function validateGoalsData(data: unknown): Goal[] | null {
    if (!Array.isArray(data)) return null;
    const valid = data.every(isValidGoal);
    return valid ? (data as Goal[]) : null;
}

export const StorageService = {
    getGoals(): Goal[] {
        try {
            const serialized = localStorage.getItem(STORAGE_KEY);
            if (!serialized) return INITIAL_GOALS;
            const parsed = JSON.parse(serialized);
            const validated = validateGoalsData(parsed);
            return validated !== null ? validated : INITIAL_GOALS;
        } catch {
            return INITIAL_GOALS;
        }
    },

    saveGoals(goals: Goal[]): void {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(goals));
        } catch (e) {
            console.error('Ошибка записи в localStorage:', e);
        }
    },

    resetGoals(): Goal[] {
        try {
            localStorage.removeItem(STORAGE_KEY);
        } catch (e) {
            console.error('Ошибка сброса localStorage:', e);
        }
        return INITIAL_GOALS;
    },

    exportJSON(goals: Goal[]): void {
        const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(goals, null, 2));
        const downloadAnchor = document.createElement('a');
        const today = new Date().toISOString().split('T')[0];
        downloadAnchor.setAttribute('href', dataStr);
        downloadAnchor.setAttribute('download', `life-roadmap-backup-${today}.json`);
        document.body.appendChild(downloadAnchor);
        downloadAnchor.click();
        downloadAnchor.remove();
    },

    getTheme(): 'dark' | 'light' {
        const saved = localStorage.getItem(THEME_KEY);
        if (saved === 'dark' || saved === 'light') return saved;
        return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    },

    saveTheme(theme: 'dark' | 'light'): void {
        localStorage.setItem(THEME_KEY, theme);
    },
};