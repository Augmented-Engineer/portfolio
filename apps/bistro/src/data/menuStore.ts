import { DISHES, type DishItem } from './menu';
import { apiFetch } from './api';

export async function fetchDishes(): Promise<DishItem[]> {
  try {
    const rows = await apiFetch<DishItem[]>('/api/menu');
    return rows.length > 0 ? rows : [...DISHES];
  } catch {
    return [...DISHES];
  }
}

export async function createDish(dish: DishItem): Promise<{ ok: true; id: string }> {
  return apiFetch('/api/menu', { method: 'POST', body: JSON.stringify(dish) }, true);
}

export async function updateDish(dish: DishItem): Promise<{ ok: true }> {
  return apiFetch(`/api/menu/${dish.id}`, { method: 'PUT', body: JSON.stringify(dish) }, true);
}

export async function deleteDish(id: string): Promise<{ ok: true }> {
  return apiFetch(`/api/menu/${id}`, { method: 'DELETE' }, true);
}

export function exportDishesJson(dishes: DishItem[]): void {
  const blob = new Blob([JSON.stringify(dishes, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'menu.json';
  a.click();
  URL.revokeObjectURL(url);
}
