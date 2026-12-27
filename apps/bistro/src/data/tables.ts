export type TableStatus = 'free' | 'occupied';
export type TableShape = 'round' | 'rect' | 'booth';

export interface TableItem {
  id: number;
  label: string;
  seats: number;
  zone: 'window' | 'center' | 'vip';
  status: TableStatus;
  shape: TableShape;
  x: number;
  y: number;
  w: number;
  h: number;
  note?: string;
}

const STORAGE_KEY = 'mariko-tables-v3';

const occupiedIds = new Set([2, 5, 8, 12, 14, 17, 21, 24, 27, 29]);

const make = (
  id: number,
  seats: number,
  zone: TableItem['zone'],
  shape: TableShape,
  x: number,
  y: number,
  w: number,
  h: number,
): TableItem => ({
  id,
  label: `№${id}`,
  seats,
  zone,
  shape,
  status: occupiedIds.has(id) ? 'occupied' : 'free',
  x,
  y,
  w,
  h,
});

export const DEFAULT_TABLES: TableItem[] = [
  // У окна (левая стена — круглые столики на 2 и 4)
  make(1, 2, 'window', 'round', 70, 145, 44, 44),
  make(2, 2, 'window', 'round', 70, 210, 44, 44),
  make(3, 4, 'window', 'round', 70, 280, 52, 52),
  make(4, 4, 'window', 'round', 70, 355, 52, 52),
  make(5, 2, 'window', 'round', 70, 430, 44, 44),

  // У нижнего окна (вдоль фасада справа от входа)
  make(6, 2, 'window', 'round', 265, 480, 44, 44),
  make(7, 2, 'window', 'round', 340, 480, 44, 44),
  make(8, 4, 'window', 'round', 425, 480, 52, 52),
  make(9, 4, 'window', 'round', 515, 480, 52, 52),
  make(10, 2, 'window', 'round', 600, 480, 44, 44),

  // Центр зала (ряды прямоугольных столов)
  make(11, 4, 'center', 'rect', 220, 165, 76, 46),
  make(12, 4, 'center', 'rect', 330, 165, 76, 46),
  make(13, 6, 'center', 'rect', 445, 165, 96, 46),
  make(14, 4, 'center', 'rect', 220, 250, 76, 46),
  make(15, 4, 'center', 'rect', 330, 250, 76, 46),
  make(16, 6, 'center', 'rect', 445, 250, 96, 46),
  make(17, 4, 'center', 'rect', 220, 335, 76, 46),
  make(18, 4, 'center', 'rect', 330, 335, 76, 46),
  make(19, 6, 'center', 'rect', 445, 335, 96, 46),
  make(20, 4, 'center', 'round', 575, 250, 52, 52),

  // Уютная / VIP-зона справа (мягкие кабинки и большие столы)
  make(21, 6, 'vip', 'booth', 715, 175, 92, 54),
  make(22, 6, 'vip', 'booth', 715, 260, 92, 54),
  make(23, 8, 'vip', 'booth', 715, 345, 108, 58),
  make(24, 4, 'vip', 'round', 845, 175, 50, 50),
  make(25, 4, 'vip', 'round', 845, 260, 50, 50),
  make(26, 6, 'vip', 'booth', 715, 435, 96, 52),
  make(27, 4, 'vip', 'rect', 835, 435, 64, 48),
  make(28, 2, 'vip', 'round', 605, 165, 44, 44),
  make(29, 2, 'vip', 'round', 605, 335, 44, 44),
  make(30, 6, 'vip', 'rect', 845, 345, 58, 58),
];

export function getTables(): TableItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_TABLES.map((t) => ({ ...t }));
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return DEFAULT_TABLES.map((t) => ({ ...t }));
    return parsed as TableItem[];
  } catch {
    return DEFAULT_TABLES.map((t) => ({ ...t }));
  }
}

export function saveTables(tables: TableItem[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tables, null, 2));
}

export function occupyTable(tableId: number): TableItem[] {
  const updated = getTables().map((t) =>
    t.id === tableId ? { ...t, status: 'occupied' as const } : t,
  );
  saveTables(updated);
  return updated;
}
