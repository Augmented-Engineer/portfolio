export interface TableItem {
  id: string;
  label: string;
  seats: number;
  zone: 'window' | 'center' | 'vip';
  status: 'free' | 'occupied';
  /** Позиция на схеме зала в процентах (x, y) */
  x: number;
  y: number;
  shape: 'square' | 'round' | 'wide';
}

const STORAGE_KEY = 'mariko-tables-v1';

export const DEFAULT_TABLES: TableItem[] = [
  // У окна
  { id: 't1', label: '1', seats: 2, zone: 'window', status: 'free', x: 16, y: 20, shape: 'round' },
  { id: 't2', label: '2', seats: 2, zone: 'window', status: 'occupied', x: 16, y: 48, shape: 'round' },
  { id: 't3', label: '3', seats: 4, zone: 'window', status: 'free', x: 16, y: 76, shape: 'square' },

  // Центр зала
  { id: 't4', label: '4', seats: 4, zone: 'center', status: 'occupied', x: 48, y: 24, shape: 'square' },
  { id: 't5', label: '5', seats: 4, zone: 'center', status: 'free', x: 48, y: 52, shape: 'square' },
  { id: 't6', label: '6', seats: 6, zone: 'center', status: 'free', x: 48, y: 80, shape: 'wide' },

  // VIP / мягкая зона
  { id: 't7', label: '7', seats: 6, zone: 'vip', status: 'occupied', x: 82, y: 30, shape: 'wide' },
  { id: 't8', label: '8', seats: 4, zone: 'vip', status: 'free', x: 82, y: 68, shape: 'round' },
];

export function getTables(): TableItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [...DEFAULT_TABLES];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return [...DEFAULT_TABLES];
    return parsed as TableItem[];
  } catch {
    return [...DEFAULT_TABLES];
  }
}

export function saveTables(tables: TableItem[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tables, null, 2));
}

export function resetTables(): TableItem[] {
  localStorage.removeItem(STORAGE_KEY);
  return [...DEFAULT_TABLES];
}
