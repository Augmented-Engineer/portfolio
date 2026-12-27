import './styles/main.css';
import { MENU_CATEGORIES, type DishItem } from './data/menu';
import type { TableItem } from './data/tables';
import { apiFetch, getAdminToken, setAdminToken } from './data/api';
import { createDish, deleteDish, exportDishesJson, fetchDishes, updateDish } from './data/menuStore';
import { initTheme } from './modules/theme';

initTheme();

interface BookingRow {
  id: string;
  tableId: number;
  tableLabel: string;
  name: string;
  phone: string;
  guests: number;
  datetime: string;
  comment: string | null;
  status: 'new' | 'confirmed' | 'rejected';
  createdAt: number;
}

const loginScreen = document.getElementById('admin-login-screen')!;
const loginForm = document.getElementById('admin-login-form') as HTMLFormElement;
const loginError = document.getElementById('admin-login-error')!;
const passwordInput = document.getElementById('admin-password-input') as HTMLInputElement;
const appEl = document.getElementById('admin-app')!;
const logoutBtn = document.getElementById('btn-logout')!;
const toastEl = document.getElementById('admin-toast')!;

const tabBtns = document.querySelectorAll<HTMLButtonElement>('button[data-tab]');
const secBookings = document.getElementById('section-bookings')!;
const secTables = document.getElementById('section-tables')!;
const secMenu = document.getElementById('section-menu')!;
const tablesGrid = document.getElementById('admin-tables-grid')!;

const listEl = document.getElementById('admin-dishes-list')!;
const filterEl = document.getElementById('admin-category-filter')!;
const modalEl = document.getElementById('dish-modal')!;
const modalTitleEl = document.getElementById('dish-modal-title')!;
const formEl = document.getElementById('dish-form') as HTMLFormElement;
const categorySelectEl = document.getElementById('dish-category') as HTMLSelectElement;

let activeTab: 'bookings' | 'tables' | 'menu' = 'bookings';
let dishes: DishItem[] = [];
let tables: TableItem[] = [];
let bookings: BookingRow[] = [];
let filterCategory = 'all';

categorySelectEl.innerHTML = MENU_CATEGORIES.map(
  (c) => `<option value="${c.id}">${c.label}</option>`,
).join('');

function showToast(msg: string, type: 'success' | 'error' = 'success'): void {
  toastEl.textContent = msg;
  toastEl.className =
    type === 'success'
      ? 'mb-4 rounded-xl bg-emerald-500/15 px-4 py-2.5 text-sm font-medium text-emerald-700 dark:text-emerald-300'
      : 'mb-4 rounded-xl bg-red-500/15 px-4 py-2.5 text-sm font-medium text-red-600 dark:text-red-300';
  window.setTimeout(() => toastEl.classList.add('hidden'), 3200);
}

function setTab(tab: typeof activeTab): void {
  activeTab = tab;
  tabBtns.forEach((btn) => {
    const isActive = btn.dataset.tab === tab;
    btn.className = isActive
      ? 'btn-press cursor-pointer rounded-full border border-wine bg-wine px-4 py-2 text-sm font-semibold text-white'
      : 'btn-press cursor-pointer rounded-full border border-ink/15 bg-surface px-4 py-2 text-sm font-semibold text-ink hover:border-terracotta';
  });
  secBookings.classList.toggle('hidden', tab !== 'bookings');
  secTables.classList.toggle('hidden', tab !== 'tables');
  secMenu.classList.toggle('hidden', tab !== 'menu');
}

function renderBookings(): void {
  if (bookings.length === 0) {
    secBookings.innerHTML = `
      <div class="rounded-2xl border border-dashed border-ink/20 bg-surface p-8 text-center text-sm text-muted">
        Заявок пока нет.
      </div>
    `;
    return;
  }

  const badge: Record<BookingRow['status'], string> = {
    new: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
    confirmed: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
    rejected: 'bg-red-500/15 text-red-600 dark:text-red-300',
  };
  const label: Record<BookingRow['status'], string> = {
    new: 'Новая',
    confirmed: 'Подтверждена',
    rejected: 'Отклонена',
  };

  secBookings.innerHTML = bookings
    .map(
      (b) => `
        <article class="flex flex-col justify-between gap-3 rounded-2xl border border-ink/10 bg-surface p-4 sm:flex-row sm:items-center">
          <div>
            <div class="flex flex-wrap items-center gap-2">
              <strong class="text-base text-ink">Стол ${b.tableLabel}</strong>
              <span class="rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${badge[b.status]}">${label[b.status]}</span>
              <span class="text-xs text-muted">${b.datetime} · ${b.guests} чел.</span>
            </div>
            <p class="mt-1 text-sm text-ink">${b.name} — <a href="tel:${b.phone}" class="font-semibold text-terracotta hover:underline">${b.phone}</a></p>
            ${b.comment ? `<p class="mt-1 text-xs text-muted">Комментарий: ${b.comment}</p>` : ''}
          </div>
          ${
            b.status === 'new'
              ? `<div class="flex shrink-0 gap-2">
                  <button type="button" data-booking-id="${b.id}" data-booking-status="confirmed" class="btn-press cursor-pointer rounded-full bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700">Подтвердить</button>
                  <button type="button" data-booking-id="${b.id}" data-booking-status="rejected" class="btn-press cursor-pointer rounded-full border border-red-500/30 px-3.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-500/10 dark:text-red-400">Отклонить</button>
                </div>`
              : ''
          }
        </article>
      `,
    )
    .join('');
}

function renderTables(): void {
  tablesGrid.innerHTML = tables
    .map((t) => {
      const occ = t.status === 'occupied';
      const cls = occ
        ? 'border-wine/40 bg-wine/15 text-wine dark:bg-wine/25 dark:text-red-200'
        : 'border-ink/15 bg-surface text-ink hover:border-terracotta';
      return `
        <button type="button" data-toggle-table="${t.id}" data-next-status="${occ ? 'free' : 'occupied'}" class="btn-press cursor-pointer rounded-2xl border p-3 text-center ${cls}">
          <div class="text-base font-bold">${t.label}</div>
          <div class="text-[11px] opacity-80">${t.seats} мест · ${occ ? 'Занят' : 'Свободен'}</div>
        </button>
      `;
    })
    .join('');
}

function renderFilter(): void {
  const options = [{ id: 'all', label: `Все (${dishes.length})` }, ...MENU_CATEGORIES];
  filterEl.innerHTML = options
    .map((opt) => {
      const cls =
        opt.id === filterCategory
          ? 'bg-wine text-white border-wine'
          : 'bg-surface text-ink/80 border-ink/15 hover:border-terracotta';
      return `<button type="button" data-filter="${opt.id}" class="btn-press shrink-0 cursor-pointer rounded-full border px-4 py-1.5 text-xs font-semibold ${cls}">${opt.label}</button>`;
    })
    .join('');
}

function renderDishes(): void {
  const visible =
    filterCategory === 'all' ? dishes : dishes.filter((d) => d.categoryId === filterCategory);
  if (visible.length === 0) {
    listEl.innerHTML = `<div class="rounded-2xl border border-dashed border-ink/20 bg-surface p-8 text-center text-sm text-muted">Пусто.</div>`;
    return;
  }
  listEl.innerHTML = visible
    .map(
      (d) => `
        <article class="flex flex-col justify-between gap-3 rounded-2xl border border-ink/10 bg-surface p-4 sm:flex-row sm:items-center">
          <div class="min-w-0 flex-1">
            <div class="flex flex-wrap items-center gap-2">
              <h3 class="text-lg font-bold text-ink">${d.title}</h3>
              <span class="rounded-full bg-cream px-2.5 py-0.5 text-xs font-semibold text-wine">${d.price} ₽</span>
              ${d.tag ? `<span class="rounded-full bg-terracotta/15 px-2 py-0.5 text-[11px] font-semibold text-terracotta">${d.tag}</span>` : ''}
            </div>
            <p class="mt-1 line-clamp-2 text-sm text-muted">${d.description}</p>
          </div>
          <div class="flex shrink-0 gap-2">
            <button type="button" data-edit="${d.id}" class="btn-press cursor-pointer rounded-full border border-ink/20 px-3.5 py-1.5 text-xs font-semibold hover:border-terracotta">Изменить</button>
            <button type="button" data-delete="${d.id}" class="btn-press cursor-pointer rounded-full border border-red-500/25 px-3.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-500/10 dark:text-red-400">Удалить</button>
          </div>
        </article>
      `,
    )
    .join('');
}

async function loadAll(): Promise<void> {
  try {
    [bookings, tables, dishes] = await Promise.all([
      apiFetch<BookingRow[]>('/api/bookings', {}, true),
      apiFetch<TableItem[]>('/api/tables'),
      fetchDishes(),
    ]);
    renderBookings();
    renderTables();
    renderFilter();
    renderDishes();
  } catch (err) {
    showToast(err instanceof Error ? err.message : 'Ошибка загрузки данных', 'error');
  }
}

function showApp(): void {
  loginScreen.classList.add('hidden');
  appEl.classList.remove('hidden');
  setTab(activeTab);
  void loadAll();
}

function showLogin(): void {
  setAdminToken('');
  appEl.classList.add('hidden');
  loginScreen.classList.remove('hidden');
}

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  loginError.classList.add('hidden');
  try {
    const res = await apiFetch<{ token: string }>('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify({ password: passwordInput.value }),
    });
    setAdminToken(res.token);
    passwordInput.value = '';
    showApp();
  } catch (err) {
    loginError.textContent = err instanceof Error ? err.message : 'Ошибка входа';
    loginError.classList.remove('hidden');
  }
});

logoutBtn.addEventListener('click', showLogin);
tabBtns.forEach((btn) =>
  btn.addEventListener('click', () => setTab(btn.dataset.tab as typeof activeTab)),
);

secBookings.addEventListener('click', async (e) => {
  const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-booking-id]');
  if (!btn) return;
  try {
    await apiFetch(
      `/api/bookings/${btn.dataset.bookingId}`,
      { method: 'PATCH', body: JSON.stringify({ status: btn.dataset.bookingStatus }) },
      true,
    );
    showToast(btn.dataset.bookingStatus === 'confirmed' ? 'Бронь подтверждена, стол занят.' : 'Заявка отклонена.');
    await loadAll();
  } catch (err) {
    showToast(err instanceof Error ? err.message : 'Ошибка обновления заявки', 'error');
  }
});

tablesGrid.addEventListener('click', async (e) => {
  const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-toggle-table]');
  if (!btn) return;
  try {
    await apiFetch(
      `/api/tables/${btn.dataset.toggleTable}`,
      { method: 'PATCH', body: JSON.stringify({ status: btn.dataset.nextStatus }) },
      true,
    );
    await loadAll();
    showToast('Статус стола обновлён.');
  } catch (err) {
    showToast(err instanceof Error ? err.message : 'Ошибка обновления стола', 'error');
  }
});

const openDishModal = (dish?: DishItem) => {
  formEl.reset();
  if (dish) {
    modalTitleEl.textContent = 'Редактировать блюдо';
    (formEl.elements.namedItem('id') as HTMLInputElement).value = dish.id;
    (formEl.elements.namedItem('title') as HTMLInputElement).value = dish.title;
    (formEl.elements.namedItem('categoryId') as HTMLSelectElement).value = dish.categoryId;
    (formEl.elements.namedItem('price') as HTMLInputElement).value = String(dish.price);
    (formEl.elements.namedItem('tag') as HTMLSelectElement).value = dish.tag ?? '';
    (formEl.elements.namedItem('featured') as HTMLInputElement).checked = Boolean(dish.featured);
    (formEl.elements.namedItem('description') as HTMLTextAreaElement).value = dish.description;
    (formEl.elements.namedItem('story') as HTMLTextAreaElement).value = dish.story ?? '';
  } else {
    modalTitleEl.textContent = 'Новое блюдо';
    (formEl.elements.namedItem('id') as HTMLInputElement).value = '';
  }
  modalEl.classList.remove('hidden');
  modalEl.classList.add('flex');
};

const closeDishModal = () => {
  modalEl.classList.add('hidden');
  modalEl.classList.remove('flex');
};

document.getElementById('btn-add-dish')!.addEventListener('click', () => openDishModal());
document.getElementById('dish-modal-close')!.addEventListener('click', closeDishModal);
document.getElementById('dish-cancel')!.addEventListener('click', closeDishModal);
document.getElementById('btn-export-json')!.addEventListener('click', () => exportDishesJson(dishes));

filterEl.addEventListener('click', (e) => {
  const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-filter]');
  if (!btn?.dataset.filter) return;
  filterCategory = btn.dataset.filter;
  renderFilter();
  renderDishes();
});

listEl.addEventListener('click', async (e) => {
  const editBtn = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-edit]');
  if (editBtn?.dataset.edit) {
    const found = dishes.find((d) => d.id === editBtn.dataset.edit);
    if (found) openDishModal(found);
    return;
  }
  const delBtn = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-delete]');
  if (delBtn?.dataset.delete) {
    const found = dishes.find((d) => d.id === delBtn.dataset.delete);
    if (!found || !confirm(`Удалить «${found.title}»?`)) return;
    try {
      await deleteDish(found.id);
      await loadAll();
      showToast(`Удалено: ${found.title}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Ошибка удаления', 'error');
    }
  }
});

formEl.addEventListener('submit', async (e) => {
  e.preventDefault();
  const fd = new FormData(formEl);
  const existingId = String(fd.get('id') ?? '').trim();
  const payload: DishItem = {
    id: existingId || `dish-${Date.now()}`,
    categoryId: String(fd.get('categoryId') ?? ''),
    title: String(fd.get('title') ?? '').trim(),
    price: Math.round(Number(fd.get('price') ?? 0)),
    description: String(fd.get('description') ?? '').trim(),
    ...(String(fd.get('tag') ?? '').trim() ? { tag: String(fd.get('tag')).trim() as DishItem['tag'] } : {}),
    ...(fd.get('featured') === 'on' ? { featured: true } : {}),
    ...(String(fd.get('story') ?? '').trim() ? { story: String(fd.get('story')).trim() } : {}),
  };

  try {
    if (existingId) {
      await updateDish(payload);
    } else {
      await createDish(payload);
    }
    closeDishModal();
    await loadAll();
    showToast(existingId ? `Обновлено: ${payload.title}` : `Добавлено: ${payload.title}`);
  } catch (err) {
    showToast(err instanceof Error ? err.message : 'Ошибка сохранения', 'error');
  }
});

if (getAdminToken()) {
  showApp();
}
