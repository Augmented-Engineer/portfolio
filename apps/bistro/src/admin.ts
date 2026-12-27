import './styles/main.css';
import { MENU_CATEGORIES, type DishItem } from './data/menu';
import type { TableItem } from './data/tables';
import { ApiError, apiFetch, getAdminToken, setAdminToken } from './data/api';
import { createDish, deleteDish, exportDishesJson, fetchDishes, updateDish } from './data/menuStore';
import { initTheme } from './modules/theme';
import { installDemoApiInterceptor } from './lib/demoApi';
import { initDemoTelegramWidget } from './modules/demoTelegram';
import { initDemoBanner } from './modules/demoBanner';

installDemoApiInterceptor();
initDemoTelegramWidget();
initDemoBanner();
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

const ZONE_LABELS: Record<TableItem['zone'], string> = {
  window: 'У окна',
  center: 'Центр зала',
  vip: 'Уютная зона / VIP',
};

const esc = (s: unknown): string =>
  String(s ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

const loginScreen = document.getElementById('admin-login-screen')!;
const authTitle = document.getElementById('auth-title')!;
const authSubtitle = document.getElementById('auth-subtitle')!;
const authForm = document.getElementById('admin-auth-form') as HTMLFormElement;
const usernameInput = document.getElementById('admin-username-input') as HTMLInputElement;
const passwordInput = document.getElementById('admin-password-input') as HTMLInputElement;
const confirmWrap = document.getElementById('auth-confirm-wrap')!;
const confirmInput = document.getElementById('admin-password-confirm') as HTMLInputElement;
const authSubmitBtn = document.getElementById('auth-submit-btn')!;
const loginError = document.getElementById('admin-login-error')!;

const appEl = document.getElementById('admin-app')!;
const logoutBtn = document.getElementById('btn-logout')!;
const toastEl = document.getElementById('admin-toast')!;

const tabBtns = document.querySelectorAll<HTMLButtonElement>('button[data-tab]');
const secBookings = document.getElementById('section-bookings')!;
const secTables = document.getElementById('section-tables')!;
const secMenu = document.getElementById('section-menu')!;
const tablesMapEl = document.getElementById('admin-tables-map')!;
const tablesTotalEl = document.getElementById('admin-tables-total')!;
const tablesFreeEl = document.getElementById('admin-tables-free')!;
const tablesOccupiedEl = document.getElementById('admin-tables-occupied')!;

const tableModal = document.getElementById('table-modal')!;
const tableModalTitle = document.getElementById('table-modal-title')!;
const tableModalSubtitle = document.getElementById('table-modal-subtitle')!;
const tableForm = document.getElementById('table-form') as HTMLFormElement;

const listEl = document.getElementById('admin-dishes-list')!;
const filterEl = document.getElementById('admin-category-filter')!;
const modalEl = document.getElementById('dish-modal')!;
const modalTitleEl = document.getElementById('dish-modal-title')!;
const formEl = document.getElementById('dish-form') as HTMLFormElement;
const categorySelectEl = document.getElementById('dish-category') as HTMLSelectElement;

let isSetupMode = false;
let activeTab: 'bookings' | 'tables' | 'menu' = 'bookings';
let dishes: DishItem[] = [];
let tables: TableItem[] = [];
let bookings: BookingRow[] = [];
let filterCategory = 'all';
let toastTimer: number | undefined;

categorySelectEl.innerHTML = MENU_CATEGORIES.map(
  (c) => `<option value="${esc(c.id)}">${esc(c.label)}</option>`,
).join('');

function showToast(msg: string, type: 'success' | 'error' = 'success'): void {
  if (toastTimer) window.clearTimeout(toastTimer);
  toastEl.textContent = msg;
  toastEl.className =
    type === 'success'
      ? 'pointer-events-none fixed right-5 bottom-5 z-[120] max-w-sm rounded-xl border border-emerald-500/30 bg-emerald-950/95 px-4 py-3 text-sm font-medium text-emerald-200 shadow-xl backdrop-blur-sm'
      : 'pointer-events-none fixed right-5 bottom-5 z-[120] max-w-sm rounded-xl border border-red-500/30 bg-red-950/95 px-4 py-3 text-sm font-medium text-red-200 shadow-xl backdrop-blur-sm';
  toastTimer = window.setTimeout(() => {
    toastEl.classList.add('hidden');
  }, 2600);
}

function handleApiError(err: unknown, fallback: string): void {
  if (err instanceof ApiError && err.status === 401) {
    showLogin(false);
    loginError.textContent = 'Сессия истекла. Войдите снова.';
    loginError.classList.remove('hidden');
    return;
  }
  showToast(err instanceof Error ? err.message : fallback, 'error');
}

function setAuthMode(setup: boolean): void {
  isSetupMode = setup;
  if (setup) {
    authTitle.textContent = 'Первый вход';
    authSubtitle.textContent = 'Создайте логин и пароль администратора';
    authSubmitBtn.textContent = 'Создать и войти';
    confirmWrap.classList.remove('hidden');
    confirmInput.required = true;
    passwordInput.autocomplete = 'new-password';
  } else {
    authTitle.textContent = 'Вход в админку';
    authSubtitle.textContent = 'Введите логин и пароль администратора';
    authSubmitBtn.textContent = 'Войти';
    confirmWrap.classList.add('hidden');
    confirmInput.required = false;
    passwordInput.autocomplete = 'current-password';
  }
}

function showLogin(setup: boolean): void {
  setAdminToken('');
  appEl.classList.add('hidden');
  loginScreen.classList.remove('hidden');
  setAuthMode(setup);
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
    secBookings.innerHTML = `<div class="rounded-2xl border border-dashed border-ink/20 bg-surface p-8 text-center text-sm text-muted">Заявок пока нет.</div>`;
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
        <article data-booking-id="${esc(b.id)}" class="flex flex-col justify-between gap-3 rounded-2xl border border-ink/10 bg-surface p-4 sm:flex-row sm:items-center">
          <div>
            <div class="flex flex-wrap items-center gap-2">
              <strong class="text-base text-ink">Стол ${esc(b.tableLabel)}</strong>
              <span class="rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${badge[b.status]}">${label[b.status]}</span>
              <span class="text-xs text-muted">${esc(b.datetime)} · ${b.guests} чел.</span>
            </div>
            <p class="mt-1 text-sm text-ink">${esc(b.name)} — <a href="tel:${esc(b.phone)}" class="font-semibold text-terracotta hover:underline">${esc(b.phone)}</a></p>
            ${b.comment ? `<p class="mt-1 text-xs text-muted">Комментарий: ${esc(b.comment)}</p>` : ''}
          </div>
          ${
            b.status === 'new'
              ? `<div class="flex shrink-0 gap-2">
                  <button type="button" data-booking-id="${esc(b.id)}" data-booking-status="confirmed" class="btn-press cursor-pointer rounded-full bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700">Подтвердить</button>
                  <button type="button" data-booking-id="${esc(b.id)}" data-booking-status="rejected" class="btn-press cursor-pointer rounded-full border border-red-500/30 px-3.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-500/10 dark:text-red-400">Отклонить</button>
                </div>`
              : ''
          }
        </article>
      `,
    )
    .join('');
  renderAdminKpiBar();
  ensureBookingToolbar();
  enhanceRenderedBookingCards();
}

function renderAdminChairsSvg(t: TableItem): string {
  const r = 4.5;
  const fill = t.status === 'occupied' ? '#6e1f2a' : '#8c7d73';
  const opacity = t.status === 'occupied' ? '0.45' : '0.32';

  if (t.shape === 'round') {
    const dist = t.w / 2 + 8;
    const count = Math.min(t.seats, 6);
    return Array.from({ length: count }, (_, i) => {
      const angle = (Math.PI * 2 * i) / count;
      const cx = t.x + Math.cos(angle) * dist;
      const cy = t.y + Math.sin(angle) * dist;
      return `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r}" fill="${fill}" opacity="${opacity}" />`;
    }).join('');
  }

  const perSide = Math.ceil(t.seats / 2);
  const chairs: string[] = [];
  for (let i = 0; i < perSide; i++) {
    const offset = ((i + 1) / (perSide + 1) - 0.5) * (t.w - 10);
    chairs.push(`<circle cx="${(t.x + offset).toFixed(1)}" cy="${(t.y - t.h / 2 - 7).toFixed(1)}" r="${r}" fill="${fill}" opacity="${opacity}" />`);
    chairs.push(`<circle cx="${(t.x + offset).toFixed(1)}" cy="${(t.y + t.h / 2 + 7).toFixed(1)}" r="${r}" fill="${fill}" opacity="${opacity}" />`);
  }
  return chairs.join('');
}

function renderTables(): void {
  const total = tables.length;
  const occupied = tables.filter((t) => t.status === 'occupied').length;
  tablesTotalEl.textContent = String(total);
  tablesFreeEl.textContent = String(total - occupied);
  tablesOccupiedEl.textContent = String(occupied);

  const isDark = document.documentElement.classList.contains('dark');
  const wallColor = isDark ? '#3a2e28' : '#d6c8b6';
  const floorColor = isDark ? '#1e1815' : '#fbf6ee';
  const zoneBg = isDark ? '#261e1a' : '#f2e8da';
  const windowColor = isDark ? '#5c8fa1' : '#7cb5c7';
  const labelColor = isDark ? '#9e8f83' : '#7a6b60';
  const barBg = isDark ? '#34241e' : '#e6d3be';
  const barStroke = isDark ? '#6e4d3e' : '#b89472';
  const plantFill = isDark ? '#2f4d3b' : '#5e8b6a';

  const tablesSvg = tables
    .map((t) => {
      const isOccupied = t.status === 'occupied';
      const fill = isOccupied ? (isDark ? '#4a1d24' : '#ebd1d5') : (isDark ? '#2c2420' : '#f3ebe0');
      const stroke = isOccupied ? (isDark ? '#a84452' : '#6e1f2a') : (isDark ? '#5c4d44' : '#b8a898');
      const textFill = isOccupied ? (isDark ? '#f5ccd2' : '#6e1f2a') : (isDark ? '#f4ece2' : '#2a211d');
      const noteText = t.note ? ` · Заметка: ${t.note}` : '';
      const dotSvg = t.note
        ? `<circle cx="${t.x + t.w / 2 - 4}" cy="${t.y - t.h / 2 + 4}" r="4.5" fill="#d9a04e" stroke="${floorColor}" stroke-width="1.5" />`
        : '';

      const shapeSvg =
        t.shape === 'round'
          ? `<circle cx="${t.x}" cy="${t.y}" r="${t.w / 2}" fill="${fill}" stroke="${stroke}" stroke-width="1.5" />`
          : `<rect x="${t.x - t.w / 2}" y="${t.y - t.h / 2}" width="${t.w}" height="${t.h}" rx="${t.shape === 'booth' ? 12 : 8}" fill="${fill}" stroke="${stroke}" stroke-width="1.5" />`;

      return `
        <g data-admin-table-id="${t.id}" style="cursor: pointer;">
          <title>Стол ${esc(t.label)} · ${t.seats} мест · ${isOccupied ? 'занят' : 'свободен'}${esc(noteText)}</title>
          ${renderAdminChairsSvg(t)}
          ${shapeSvg}
          ${dotSvg}
          <text x="${t.x}" y="${t.y - 3}" text-anchor="middle" dominant-baseline="middle" font-size="11" font-weight="700" fill="${textFill}" font-family="Manrope, system-ui, sans-serif" pointer-events="none">${esc(t.label)}</text>
          <text x="${t.x}" y="${t.y + 10}" text-anchor="middle" dominant-baseline="middle" font-size="9" opacity="0.82" fill="${textFill}" font-family="Manrope, system-ui, sans-serif" pointer-events="none">${t.seats} м.</text>
        </g>
      `;
    })
    .join('');

  tablesMapEl.innerHTML = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 920 560" class="block h-auto w-full select-none" role="img" aria-label="Схема зала">
      <rect x="16" y="16" width="888" height="528" rx="18" fill="${floorColor}" stroke="${wallColor}" stroke-width="6" />
      <rect x="652" y="128" width="244" height="398" rx="14" fill="${zoneBg}" opacity="0.85" />
      <text x="774" y="132" text-anchor="middle" font-size="10" font-weight="700" letter-spacing="0.08em" fill="${labelColor}">VIP / УЮТНАЯ ЗОНА</text>
      <line x1="16" y1="125" x2="16" y2="480" stroke="${windowColor}" stroke-width="8" stroke-linecap="round" />
      <line x1="230" y1="544" x2="640" y2="544" stroke="${windowColor}" stroke-width="8" stroke-linecap="round" />
      <text x="34" y="300" transform="rotate(-90 34 300)" text-anchor="middle" font-size="9" font-weight="700" letter-spacing="0.1em" fill="${windowColor}">ПАНОРАМНЫЕ ОКНА</text>
      <rect x="28" y="28" width="110" height="72" rx="10" fill="${zoneBg}" stroke="${wallColor}" stroke-width="2" />
      <text x="83" y="68" text-anchor="middle" font-size="11" font-weight="600" fill="${labelColor}">WC</text>
      <rect x="155" y="28" width="250" height="72" rx="10" fill="${barBg}" stroke="${barStroke}" stroke-width="2" />
      <text x="280" y="58" text-anchor="middle" font-size="11" font-weight="700" fill="${labelColor}">ОТКРЫТАЯ КУХНЯ И МАНГАЛ</text>
      <text x="280" y="75" text-anchor="middle" font-size="9" fill="${labelColor}" opacity="0.8">печь для хачапури</text>
      <rect x="422" y="28" width="215" height="62" rx="10" fill="${barBg}" stroke="${barStroke}" stroke-width="2" />
      <text x="530" y="63" text-anchor="middle" font-size="11" font-weight="700" fill="${labelColor}">БАРНАЯ СТОЙКА</text>
      <rect x="655" y="28" width="236" height="76" rx="14" fill="${zoneBg}" stroke="${barStroke}" stroke-width="2" stroke-dasharray="6 4" />
      <text x="773" y="64" text-anchor="middle" font-size="11" font-weight="700" fill="${labelColor}">СЦЕНА / ЖИВАЯ МУЗЫКА</text>
      <text x="773" y="80" text-anchor="middle" font-size="9" fill="${labelColor}" opacity="0.75">ПТ–ВС с 19:00</text>
      <line x1="652" y1="150" x2="652" y2="215" stroke="${wallColor}" stroke-width="4" stroke-linecap="round" />
      <line x1="652" y1="295" x2="652" y2="395" stroke="${wallColor}" stroke-width="4" stroke-linecap="round" />
      <circle cx="652" cy="142" r="9" fill="${plantFill}" opacity="0.8" />
      <circle cx="652" cy="224" r="8" fill="${plantFill}" opacity="0.75" />
      <circle cx="652" cy="404" r="9" fill="${plantFill}" opacity="0.8" />
      <rect x="95" y="514" width="110" height="32" rx="6" fill="${barBg}" stroke="${barStroke}" stroke-width="2" />
      <text x="150" y="534" text-anchor="middle" font-size="10" font-weight="700" fill="${labelColor}">ВХОД</text>
      <rect x="28" y="476" width="58" height="58" rx="8" fill="${zoneBg}" stroke="${wallColor}" stroke-width="1.5" />
      <text x="57" y="509" text-anchor="middle" font-size="8" font-weight="600" fill="${labelColor}">ГАРДЕРОБ</text>
      <text x="380" y="128" text-anchor="middle" font-size="10" font-weight="700" letter-spacing="0.08em" fill="${labelColor}">ОСНОВНОЙ ЗАЛ</text>
      ${tablesSvg}
    </svg>
  `;
}

function openTableModal(table: TableItem): void {
  tableModalTitle.textContent = `Стол ${table.label}`;
  tableModalSubtitle.textContent = `Зона: ${ZONE_LABELS[table.zone]}`;
  (tableForm.elements.namedItem('id') as HTMLInputElement).value = String(table.id);
  (tableForm.elements.namedItem('status') as HTMLSelectElement).value = table.status;
  (tableForm.elements.namedItem('seats') as HTMLInputElement).value = String(table.seats);
  (tableForm.elements.namedItem('note') as HTMLTextAreaElement).value = table.note ?? '';
  tableModal.classList.remove('hidden');
  if (tableModalCloseTimer) { window.clearTimeout(tableModalCloseTimer); tableModalCloseTimer = undefined; }
  tableModal.classList.remove('modal-closing');
  tableModal.classList.add('modal-open');
  tableModal.classList.add('flex');
}

let tableModalCloseTimer: number | undefined;
function closeTableModal(): void {
  if (tableModal.classList.contains('hidden')) return;
  tableModal.classList.remove('modal-open');
  tableModal.classList.add('modal-closing');
  if (tableModalCloseTimer) window.clearTimeout(tableModalCloseTimer);
  tableModalCloseTimer = window.setTimeout(() => {
    tableModal.classList.add('hidden');
    tableModal.classList.remove('flex', 'modal-closing');
    tableModalCloseTimer = undefined;
  }, 180);
}

function renderFilter(): void {
  const options = [{ id: 'all', label: `Все (${dishes.length})` }, ...MENU_CATEGORIES];
  filterEl.innerHTML = options
    .map((opt) => {
      const cls =
        opt.id === filterCategory
          ? 'bg-wine text-white border-wine'
          : 'bg-surface text-ink/80 border-ink/15 hover:border-terracotta';
      return `<button type="button" data-filter="${esc(opt.id)}" class="btn-press shrink-0 cursor-pointer rounded-full border px-4 py-1.5 text-xs font-semibold ${cls}">${esc(opt.label)}</button>`;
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
              <h3 class="text-lg font-bold text-ink">${esc(d.title)}</h3>
              <span class="rounded-full bg-cream px-2.5 py-0.5 text-xs font-semibold text-wine">${d.price} ₽</span>
              ${d.tag ? `<span class="rounded-full bg-terracotta/15 px-2 py-0.5 text-[11px] font-semibold text-terracotta">${esc(d.tag)}</span>` : ''}
            </div>
            <p class="mt-1 line-clamp-2 text-sm text-muted">${esc(d.description)}</p>
          </div>
          <div class="flex shrink-0 gap-2">
            <button type="button" data-edit="${esc(d.id)}" class="btn-press cursor-pointer rounded-full border border-ink/20 px-3.5 py-1.5 text-xs font-semibold hover:border-terracotta">Изменить</button>
            <button type="button" data-delete="${esc(d.id)}" class="btn-press cursor-pointer rounded-full border border-red-500/25 px-3.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-500/10 dark:text-red-400">Удалить</button>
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
    renderAdminKpiBar();
    ensureBookingToolbar();
    enhanceRenderedBookingCards();
    renderFilter();
    renderDishes();
  } catch (err) {
    handleApiError(err, 'Ошибка загрузки данных');
  }
}

function showApp(): void {
  loginScreen.classList.add('hidden');
  appEl.classList.remove('hidden');
  setTab(activeTab);
  void loadAll();
}

authForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  loginError.classList.add('hidden');

  const username = usernameInput.value.trim();
  const password = passwordInput.value;

  if (isSetupMode) {
    if (password.length < 8) {
      loginError.textContent = 'Пароль должен быть не короче 8 символов.';
      loginError.classList.remove('hidden');
      return;
    }
    if (password !== confirmInput.value) {
      loginError.textContent = 'Пароли не совпадают.';
      loginError.classList.remove('hidden');
      return;
    }
  }

  try {
    const endpoint = isSetupMode ? '/api/admin/setup' : '/api/admin/login';
    const res = await apiFetch<{ token: string }>(endpoint, {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    setAdminToken(res.token);
    passwordInput.value = '';
    confirmInput.value = '';
    showApp();
  } catch (err) {
    loginError.textContent = err instanceof Error ? err.message : 'Ошибка входа';
    loginError.classList.remove('hidden');
  }
});

logoutBtn.addEventListener('click', async () => {
  try {
    await apiFetch('/api/admin/logout', { method: 'POST' }, true);
  } catch {
    // ignore
  }
  showLogin(false);
});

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
    handleApiError(err, 'Ошибка обновления заявки');
  }
});

// Клик по столу на SVG-схеме
tablesMapEl.addEventListener('click', (e) => {
  const node = (e.target as Element).closest<SVGGElement>('[data-admin-table-id]');
  if (!node) return;
  const id = Number(node.dataset.adminTableId);
  const found = tables.find((t) => t.id === id);
  if (found) openTableModal(found);
});

document.getElementById('table-modal-close')!.addEventListener('click', closeTableModal);
document.getElementById('table-cancel')!.addEventListener('click', closeTableModal);
tableModal.addEventListener('click', (e) => {
  if (e.target === tableModal) closeTableModal();
});

tableForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const fd = new FormData(tableForm);
  const id = Number(fd.get('id'));
  const status = String(fd.get('status'));
  const seats = Math.round(Number(fd.get('seats')));
  const note = String(fd.get('note') ?? '').trim();

  try {
    await apiFetch(`/api/tables/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status, seats, note }),
    }, true);
    closeTableModal();
    await loadAll();
    showToast(`Стол №${id} сохранён.`);
  } catch (err) {
    handleApiError(err, 'Ошибка сохранения стола');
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
      handleApiError(err, 'Ошибка удаления');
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
    handleApiError(err, 'Ошибка сохранения');
  }
});

async function boot(): Promise<void> {
  if (getAdminToken()) {
    showApp();
    return;
  }
  try {
    const status = await apiFetch<{ initialized: boolean }>('/api/admin/status');
    setAuthMode(!status.initialized);
  } catch {
    authSubtitle.textContent = 'Не удалось подключиться к серверу API';
  }
}

// Автоперерисовка SVG-схемы при смене светлой/тёмной темы
const themeObserver = new MutationObserver(() => {
  if (tables.length > 0) renderTables();
});
themeObserver.observe(document.documentElement, {
  attributes: true,
  attributeFilter: ['class'],
});


// mariko-admin-enhancements
let bookingFilterStatus: 'all' | 'new' | 'confirmed' | 'rejected' = 'all';
let bookingSearchQuery = '';
const ADMIN_NOTES_KEY = 'mariko_demo_booking_notes_v1';

function getAdminNotes(): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem(ADMIN_NOTES_KEY) || '{}') as Record<string, string>;
  } catch {
    return {};
  }
}

function saveAdminNote(bookingId: string, note: string): void {
  const notes = getAdminNotes();
  if (note.trim()) notes[bookingId] = note.trim();
  else delete notes[bookingId];
  localStorage.setItem(ADMIN_NOTES_KEY, JSON.stringify(notes));
}

function normalizePhoneDigits(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 11 && digits.startsWith('8')) return '7' + digits.slice(1);
  return digits;
}

function renderAdminKpiBar(): void {
  let kpi = document.getElementById('admin-kpi-bar');
  if (!kpi) {
    const anchor = secBookings?.parentElement;
    if (!anchor) return;
    kpi = document.createElement('div');
    kpi.id = 'admin-kpi-bar';
    kpi.className = 'mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3';
    anchor.prepend(kpi);
  }

  const newCount = bookings.filter((b) => b.status === 'new').length;
  const occupiedCount = tables.filter((t) => t.status === 'occupied').length;
  const expectedGuests = bookings
    .filter((b) => b.status === 'confirmed' || b.status === 'new')
    .reduce((sum, b) => sum + (Number(b.guests) || 0), 0);

  kpi.innerHTML = `
    <div class="rounded-2xl border border-black/10 bg-surface p-3.5 dark:border-white/10">
      <div class="text-xs opacity-65">Новых заявок</div>
      <div class="mt-1 text-2xl font-bold text-amber-700 dark:text-amber-300">${newCount}</div>
    </div>
    <div class="rounded-2xl border border-black/10 bg-surface p-3.5 dark:border-white/10">
      <div class="text-xs opacity-65">Занято столов</div>
      <div class="mt-1 text-2xl font-bold text-wine dark:text-rose-300">${occupiedCount} <span class="text-sm font-normal opacity-60">/ ${tables.length}</span></div>
    </div>
    <div class="rounded-2xl border border-black/10 bg-surface p-3.5 dark:border-white/10">
      <div class="text-xs opacity-65">Ожидается гостей</div>
      <div class="mt-1 text-2xl font-bold text-emerald-700 dark:text-emerald-300">${expectedGuests}</div>
    </div>
  `;
}

function ensureBookingToolbar(): void {
  if (document.getElementById('booking-toolbar')) return;
  if (!secBookings) return;

  const toolbar = document.createElement('div');
  toolbar.id = 'booking-toolbar';
  toolbar.className = 'mb-4 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between';
  toolbar.innerHTML = `
    <div class="flex flex-wrap items-center gap-1.5" id="booking-status-filters">
      <button type="button" data-filter="all" class="cursor-pointer rounded-full border border-black/15 px-3 py-1 text-xs font-semibold transition dark:border-white/15">Все</button>
      <button type="button" data-filter="new" class="cursor-pointer rounded-full border border-black/15 px-3 py-1 text-xs font-semibold transition dark:border-white/15">Новые</button>
      <button type="button" data-filter="confirmed" class="cursor-pointer rounded-full border border-black/15 px-3 py-1 text-xs font-semibold transition dark:border-white/15">Подтверждённые</button>
      <button type="button" data-filter="rejected" class="cursor-pointer rounded-full border border-black/15 px-3 py-1 text-xs font-semibold transition dark:border-white/15">Отклонённые</button>
    </div>
    <input
      id="booking-search-input"
      type="search"
      placeholder="Поиск: имя, телефон, № стола..."
      class="w-full rounded-full border border-black/15 bg-surface px-3.5 py-1.5 text-xs outline-none transition focus:border-terracotta dark:border-white/15 sm:w-64"
    />
  `;

  secBookings.prepend(toolbar);

  toolbar.querySelector('#booking-status-filters')?.addEventListener('click', (e) => {
    const btn = (e.target as Element).closest<HTMLButtonElement>('button[data-filter]');
    if (!btn) return;
    bookingFilterStatus = (btn.dataset.filter as typeof bookingFilterStatus) || 'all';
    updateFilterButtonsUI();
    renderBookings();
  });

  toolbar.querySelector<HTMLInputElement>('#booking-search-input')?.addEventListener('input', (e) => {
    bookingSearchQuery = (e.target as HTMLInputElement).value.trim().toLowerCase();
    renderBookings();
  });

  updateFilterButtonsUI();
}

function updateFilterButtonsUI(): void {
  document.querySelectorAll<HTMLButtonElement>('#booking-status-filters button[data-filter]').forEach((btn) => {
    const active = btn.dataset.filter === bookingFilterStatus;
    btn.classList.toggle('bg-wine', active);
    btn.classList.toggle('text-white', active);
    btn.classList.toggle('border-transparent', active);
  });
}

function enhanceRenderedBookingCards(): void {
  if (!secBookings) return;
  const notes = getAdminNotes();
  const q = bookingSearchQuery;

  // Фильтрация уже отрендеренных карточек + добавление кнопок связи и заметки админа
  const cards = Array.from(secBookings.children) as HTMLElement[];
  cards.forEach((card) => {
    const actionBtn = card.querySelector<HTMLButtonElement>('button[data-booking-id]');
    const bookingId = card.dataset.bookingId || actionBtn?.dataset.bookingId || '';
    const booking = bookings.find((b) => String(b.id) === String(bookingId));
    if (!booking) return;

    // 1. Фильтр по статусу и поиску
    const matchStatus = bookingFilterStatus === 'all' || booking.status === bookingFilterStatus;
    const haystack = `${booking.name} ${booking.phone} ${booking.tableLabel || ''} ${booking.comment || ''}`.toLowerCase();
    const matchSearch = !q || haystack.includes(q);
    card.style.display = matchStatus && matchSearch ? '' : 'none';

    if (card.dataset.enhanced === '1') return;
    card.dataset.enhanced = '1';

    // 2. Быстрые кнопки связи: Позвонить / WhatsApp / Telegram
    const phoneDigits = normalizePhoneDigits(booking.phone || '');
    if (phoneDigits.length >= 10) {
      const contactBar = document.createElement('div');
      contactBar.className = 'mt-2.5 flex flex-wrap items-center gap-1.5';
      contactBar.innerHTML = `
        <a href="tel:+${phoneDigits}" class="rounded-full border border-black/15 px-2.5 py-1 text-[11px] font-semibold transition hover:border-terracotta dark:border-white/15">Позвонить</a>
        <a href="https://wa.me/${phoneDigits}" target="_blank" rel="noreferrer" class="rounded-full border border-emerald-600/30 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 transition hover:bg-emerald-500/10 dark:text-emerald-300">WhatsApp</a>
        <a href="https://t.me/+${phoneDigits}" target="_blank" rel="noreferrer" class="rounded-full border border-sky-600/30 px-2.5 py-1 text-[11px] font-semibold text-sky-700 transition hover:bg-sky-500/10 dark:text-sky-300">Telegram</a>
      `;
      card.appendChild(contactBar);
    }

    // 3. Поле заметки администратора / причины отказа
    const noteWrap = document.createElement('div');
    noteWrap.className = 'mt-2.5 flex items-center gap-1.5';
    const currentNote = notes[String(booking.id)] || '';
    noteWrap.innerHTML = `
      <input
        type="text"
        value="${currentNote.replace(/"/g, '&quot;')}"
        placeholder="Заметка админа / причина отказа..."
        data-admin-note-input="${booking.id}"
        class="min-w-0 flex-1 rounded-lg border border-black/10 bg-black/[0.02] px-2.5 py-1 text-[11px] outline-none transition focus:border-terracotta dark:border-white/10 dark:bg-white/[0.03]"
      />
      <button
        type="button"
        data-save-admin-note="${booking.id}"
        class="cursor-pointer rounded-lg bg-black/10 px-2.5 py-1 text-[11px] font-semibold transition hover:bg-black/20 dark:bg-white/10 dark:hover:bg-white/20"
      >
        Сохр.
      </button>
    `;
    noteWrap.querySelector('button[data-save-admin-note]')?.addEventListener('click', () => {
      const inp = noteWrap.querySelector<HTMLInputElement>('input[data-admin-note-input]');
      if (!inp) return;
      saveAdminNote(String(booking.id), inp.value);
      showToast('Заметка к заявке сохранена');
    });
    card.appendChild(noteWrap);
  });
}

void boot();
