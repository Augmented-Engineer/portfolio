import flatpickr from 'flatpickr';
import { Russian } from 'flatpickr/dist/l10n/ru.js';
import 'flatpickr/dist/flatpickr.min.css';
import { DEFAULT_TABLES, type TableItem } from '../data/tables';
import { apiFetch } from '../data/api';

const ZONE_LABELS: Record<TableItem['zone'], string> = {
  window: 'У окна',
  center: 'Центр зала',
  vip: 'Уютная зона / VIP',
};

const MIN_SCALE = 0.6;
const MAX_SCALE = 2.0;
const SCALE_STEP = 0.15;

function renderChairsSvg(t: TableItem): string {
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
    chairs.push(
      `<circle cx="${(t.x + offset).toFixed(1)}" cy="${(t.y - t.h / 2 - 7).toFixed(1)}" r="${r}" fill="${fill}" opacity="${opacity}" />`,
    );
    chairs.push(
      `<circle cx="${(t.x + offset).toFixed(1)}" cy="${(t.y + t.h / 2 + 7).toFixed(1)}" r="${r}" fill="${fill}" opacity="${opacity}" />`,
    );
  }
  return chairs.join('');
}

function renderFloorPlanSvg(tables: TableItem[], selectedTableId: number | null): string {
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
      const isSelected = t.id === selectedTableId && !isOccupied;

      let fill = isDark ? '#2c2420' : '#f3ebe0';
      let stroke = isDark ? '#5c4d44' : '#b8a898';
      let textFill = isDark ? '#f4ece2' : '#2a211d';
      let cursor = 'pointer';

      if (isOccupied) {
        fill = isDark ? '#4a1d24' : '#ebd1d5';
        stroke = isDark ? '#a84452' : '#6e1f2a';
        textFill = isDark ? '#f5ccd2' : '#6e1f2a';
        cursor = 'not-allowed';
      } else if (isSelected) {
        fill = '#c85a2b';
        stroke = '#a6461f';
        textFill = '#ffffff';
      }

      const shapeSvg =
        t.shape === 'round'
          ? `<circle cx="${t.x}" cy="${t.y}" r="${t.w / 2}" fill="${fill}" stroke="${stroke}" stroke-width="${isSelected ? 2.5 : 1.5}" />`
          : `<rect x="${t.x - t.w / 2}" y="${t.y - t.h / 2}" width="${t.w}" height="${t.h}" rx="${t.shape === 'booth' ? 12 : 8}" fill="${fill}" stroke="${stroke}" stroke-width="${isSelected ? 2.5 : 1.5}" />`;

      return `
        <g
          class="table-node"
          data-table-id="${t.id}"
          data-occupied="${isOccupied}"
          style="cursor: ${cursor};"
        >
          <title>Стол ${t.label} · ${t.seats} мест · ${ZONE_LABELS[t.zone]} (${isOccupied ? 'занят' : 'свободен'})</title>
          ${renderChairsSvg(t)}
          ${shapeSvg}
          <text x="${t.x}" y="${t.y - 3}" text-anchor="middle" dominant-baseline="middle" font-size="11" font-weight="700" fill="${textFill}" font-family="Manrope, system-ui, sans-serif" pointer-events="none">${t.label}</text>
          <text x="${t.x}" y="${t.y + 10}" text-anchor="middle" dominant-baseline="middle" font-size="9" opacity="0.82" fill="${textFill}" font-family="Manrope, system-ui, sans-serif" pointer-events="none">${t.seats} м.</text>
        </g>
      `;
    })
    .join('');

  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 920 560" class="block h-full w-full select-none" role="img" aria-label="Схема зала ресторана Грузинский дом">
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

export function initBookingModal(): void {
  const modal = document.getElementById('booking-modal');
  const closeBtn = document.getElementById('booking-close');
  const form = document.getElementById('booking-form') as HTMLFormElement | null;
  const statusEl = document.getElementById('booking-status');
  const loaderEl = document.getElementById('booking-loader');
  const loaderTextEl = document.getElementById('booking-loader-text');
  const guestsInput = document.getElementById('booking-guests') as HTMLInputElement | null;
  const guestsMinus = document.getElementById('guests-minus');
  const guestsPlus = document.getElementById('guests-plus');

  const showBookingLoader = (text?: string) => {
    if (!loaderEl) return;
    if (text && loaderTextEl) loaderTextEl.textContent = text;
    loaderEl.classList.remove('hidden');
    loaderEl.classList.add('flex');
  };

  const hideBookingLoader = () => {
    if (!loaderEl) return;
    loaderEl.classList.add('hidden');
    loaderEl.classList.remove('flex');
  };

  guestsMinus?.addEventListener('click', () => {
    if (!guestsInput) return;
    const val = Math.max(1, Number(guestsInput.value || 2) - 1);
    guestsInput.value = String(val);
  });

  guestsPlus?.addEventListener('click', () => {
    if (!guestsInput) return;
    const val = Math.min(10, Number(guestsInput.value || 2) + 1);
    guestsInput.value = String(val);
  });
  const openBtns = document.querySelectorAll<HTMLElement>('[data-open-booking]');

  const mapContainer = document.getElementById('tables-map');
  const totalCountEl = document.getElementById('tables-total');
  const freeCountEl = document.getElementById('tables-free');
  const occupiedCountEl = document.getElementById('tables-occupied');
  const tableInput = document.getElementById('booking-table-id') as HTMLInputElement | null;

  const dateInput = document.getElementById('booking-date') as HTMLInputElement | null;
  if (dateInput) {
    flatpickr(dateInput, {
      locale: Russian,
      enableTime: true,
      time_24hr: true,
      dateFormat: 'd.m.Y H:i',
      minDate: 'today',
      minuteIncrement: 15,
      disableMobile: true,
      onReady(_selectedDates, _dateStr, instance) {
        const footer = document.createElement('div');
        footer.className = 'p-2 pt-0 border-t border-black/5 dark:border-white/10';
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = 'Применить';
        btn.className =
          'w-full mt-2 py-2 text-sm font-semibold rounded-lg bg-wine text-white hover:opacity-90 transition cursor-pointer';
        btn.addEventListener('click', () => instance.close());
        footer.appendChild(btn);
        instance.calendarContainer.appendChild(footer);
      },
    });
  }

  if (!modal || !form || !statusEl) return;

  const fullscreenPortal = document.createElement('div');
  fullscreenPortal.id = 'tables-fullscreen-portal';
  fullscreenPortal.className = 'fixed inset-0 z-[100] hidden flex-col bg-surface p-3 sm:p-5';
  document.body.appendChild(fullscreenPortal);

  let tablesCache: TableItem[] = DEFAULT_TABLES.map((t) => ({ ...t }));
  let closeTimer: number | undefined;
  let selectedTableId: number | null = null;
  let isFullscreen = false;

  let scale = 1;
  let panX = 0;
  let panY = 0;
  let isDragging = false;
  let startX = 0;
  let startY = 0;

  let viewportEl: HTMLDivElement | null = null;
  let canvasEl: HTMLDivElement | null = null;
  let zoomValueEl: HTMLSpanElement | null = null;

  const loadTables = async () => {
    showBookingLoader('Загружаем свободные столы...');
    try {
      const [rows] = await Promise.all([
        apiFetch<TableItem[]>('/api/tables'),
        new Promise((r) => setTimeout(r, 380)),
      ]);
      if (Array.isArray(rows) && rows.length > 0) tablesCache = rows;
    } catch {
      // Оставляем кэш по умолчанию
    } finally {
      hideBookingLoader();
    }
    renderTablesMap();
  };

  const setStatus = (message: string, type: 'error' | 'success') => {
    statusEl.textContent = message;
    statusEl.className =
      type === 'error'
        ? 'rounded-xl bg-red-500/15 px-3 py-2 text-xs font-medium text-red-600 dark:text-red-300'
        : 'rounded-xl bg-emerald-500/15 px-3 py-2 text-xs font-medium text-emerald-700 dark:text-emerald-300';
  };

  const updateSelectedLabel = (table: TableItem | null) => {
    const labelEl = document.getElementById('selected-table-label');
    if (!labelEl) return;

    if (!table) {
      labelEl.textContent = 'Столик не выбран — нажмите на любой свободный на схеме выше.';
      labelEl.className = 'text-xs text-muted';
      return;
    }

    labelEl.textContent = `Выбран стол ${table.label} (${table.seats} чел., ${ZONE_LABELS[table.zone]})`;
    labelEl.className = 'text-xs font-semibold text-terracotta';
  };

  const applyTransform = () => {
    if (canvasEl) {
      canvasEl.style.transform = `translate(${panX}px, ${panY}px) scale(${scale})`;
    }
    if (zoomValueEl) {
      zoomValueEl.textContent = `${Math.round(scale * 100)}%`;
    }
  };

  const setScale = (next: number) => {
    scale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, Number(next.toFixed(2))));
    applyTransform();
  };

  const resetView = () => {
    scale = 1;
    panX = 0;
    panY = 0;
    applyTransform();
  };

  const buildMapMarkup = (tables: TableItem[], fullscreen: boolean) => {
    const viewportClass = fullscreen
      ? 'relative flex-1 cursor-grab touch-none overflow-hidden rounded-2xl border border-ink/15 bg-cream/40 active:cursor-grabbing'
      : 'relative h-[320px] cursor-grab touch-none overflow-hidden rounded-xl border border-ink/10 bg-surface/60 active:cursor-grabbing';

    return `
      <div class="mb-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <span class="text-muted">
          ${fullscreen ? 'Полный экран браузера · Esc — свернуть' : '<span class="pl-2">Колесо / кнопки — зум · тяните за пустое место</span>'}
        </span>
        <div class="flex flex-wrap items-center gap-1">
          <button type="button" data-zoom="out" class="btn-press flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-ink/15 bg-surface text-sm font-bold text-ink hover:border-terracotta">−</button>
          <span id="map-zoom-value" class="min-w-[3.2rem] text-center font-semibold text-ink">${Math.round(scale * 100)}%</span>
          <button type="button" data-zoom="in" class="btn-press flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-ink/15 bg-surface text-sm font-bold text-ink hover:border-terracotta">+</button>
          <button type="button" data-zoom="reset" class="btn-press ml-1 cursor-pointer rounded-lg border border-ink/15 bg-surface px-2 py-1 font-medium text-muted hover:border-terracotta hover:text-ink">Сброс</button>
          <button type="button" data-zoom="fullscreen" class="btn-press ml-1 cursor-pointer rounded-lg border border-terracotta/40 bg-terracotta/10 px-2.5 py-1 font-semibold text-terracotta hover:bg-terracotta hover:text-white">
            ${fullscreen ? '⤡ Свернуть' : '⤢ На весь экран'}
          </button>
        </div>
      </div>

      <div id="map-viewport" class="${viewportClass}">
        <div id="map-canvas" class="h-full w-full origin-center transition-transform duration-75">
          ${renderFloorPlanSvg(tables, selectedTableId)}
        </div>
      </div>
    `;
  };

  const bindViewportInteractions = () => {
    viewportEl = document.getElementById('map-viewport') as HTMLDivElement | null;
    canvasEl = document.getElementById('map-canvas') as HTMLDivElement | null;
    zoomValueEl = document.getElementById('map-zoom-value') as HTMLSpanElement | null;

    if (viewportEl) {
      viewportEl.style.touchAction = 'none';
    }

    applyTransform();

    viewportEl?.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        setScale(scale + (e.deltaY < 0 ? SCALE_STEP : -SCALE_STEP));
      },
      { passive: false },
    );

    const activePointers = new Map<number, { x: number; y: number }>();
    let pinchStartDist = 0;
    let pinchStartScale = scale;

    const getPinchDistance = (): number => {
      const pts = Array.from(activePointers.values());
      if (pts.length < 2) return 0;
      return Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
    };

    viewportEl?.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && (e.target as Element).closest('.table-node')) return;
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      viewportEl?.setPointerCapture(e.pointerId);

      if (activePointers.size === 2) {
        isDragging = false;
        pinchStartDist = getPinchDistance();
        pinchStartScale = scale;
        return;
      }

      if (activePointers.size === 1 && !(e.target as Element).closest('.table-node')) {
        isDragging = true;
        startX = e.clientX - panX;
        startY = e.clientY - panY;
      }
    });

    viewportEl?.addEventListener('pointermove', (e) => {
      if (!activePointers.has(e.pointerId)) return;
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (activePointers.size === 2 && pinchStartDist > 0) {
        const dist = getPinchDistance();
        if (dist > 0) {
          setScale(pinchStartScale * (dist / pinchStartDist));
        }
        return;
      }

      if (!isDragging) return;
      panX = e.clientX - startX;
      panY = e.clientY - startY;
      applyTransform();
    });

    const stopDrag = (e: PointerEvent) => {
      activePointers.delete(e.pointerId);
      if (activePointers.size < 2) {
        pinchStartDist = 0;
      }
      if (activePointers.size === 1) {
        const [remaining] = Array.from(activePointers.values());
        isDragging = true;
        startX = remaining.x - panX;
        startY = remaining.y - panY;
      } else {
        isDragging = false;
      }
    };
    viewportEl?.addEventListener('pointerup', stopDrag);
    viewportEl?.addEventListener('pointercancel', stopDrag);
  };

  const renderTablesMap = () => {
    const total = tablesCache.length;
    const occupied = tablesCache.filter((t) => t.status === 'occupied').length;
    const free = total - occupied;

    if (totalCountEl) totalCountEl.textContent = String(total);
    if (freeCountEl) freeCountEl.textContent = String(free);
    if (occupiedCountEl) occupiedCountEl.textContent = String(occupied);

    if (isFullscreen) {
      if (mapContainer) {
        mapContainer.innerHTML =
          '<div class="flex h-[320px] items-center justify-center rounded-xl border border-dashed border-ink/20 text-xs text-muted">Карта открыта на весь экран</div>';
      }
      fullscreenPortal.innerHTML = buildMapMarkup(tablesCache, true);
      fullscreenPortal.classList.remove('hidden');
      fullscreenPortal.classList.add('flex', 'fullscreen-portal-enter');
    } else {
      if (!fullscreenPortal.classList.contains('hidden')) {
        fullscreenPortal.classList.remove('fullscreen-portal-enter');
        fullscreenPortal.classList.add('fullscreen-portal-closing');
        window.setTimeout(() => {
          if (!isFullscreen) {
            fullscreenPortal.classList.add('hidden');
            fullscreenPortal.classList.remove('flex', 'fullscreen-portal-closing');
            fullscreenPortal.innerHTML = '';
          }
        }, 180);
      }
      if (mapContainer) {
        mapContainer.innerHTML = buildMapMarkup(tablesCache, false);
      }
    }

    bindViewportInteractions();
  };

  const handleMapClick = (event: Event) => {
    const zoomBtn = (event.target as Element).closest<HTMLButtonElement>('button[data-zoom]');
    if (zoomBtn) {
      const action = zoomBtn.dataset.zoom;
      if (action === 'in') setScale(scale + SCALE_STEP);
      if (action === 'out') setScale(scale - SCALE_STEP);
      if (action === 'reset') resetView();
      if (action === 'fullscreen') {
        isFullscreen = !isFullscreen;
        renderTablesMap();
      }
      return;
    }

    const node = (event.target as Element).closest<SVGGElement>('.table-node');
    if (!node || node.dataset.occupied === 'true') return;

    const id = Number(node.dataset.tableId);
    const table = tablesCache.find((t) => t.id === id);
    if (!table || table.status === 'occupied') return;

    selectedTableId = id;
    if (tableInput) tableInput.value = String(id);
    updateSelectedLabel(table);
    renderTablesMap();
  };

  mapContainer?.addEventListener('click', handleMapClick);
  fullscreenPortal.addEventListener('click', handleMapClick);

  const openModal = () => {
    if (closeTimer) {
      window.clearTimeout(closeTimer);
      closeTimer = undefined;
    }
    isFullscreen = false;
    resetView();
    const current = selectedTableId
      ? tablesCache.find((t) => t.id === selectedTableId) ?? null
      : null;
    updateSelectedLabel(current);
    renderTablesMap();
    void loadTables();
    modal.classList.remove('hidden', 'modal-closing');
    modal.classList.add('flex', 'modal-open');
    document.body.classList.add('overflow-hidden');
  };

  const closeModal = () => {
    if (modal.classList.contains('hidden')) return;
    isFullscreen = false;
    fullscreenPortal.classList.add('hidden');
    fullscreenPortal.classList.remove('flex');
    fullscreenPortal.innerHTML = '';

    modal.classList.remove('modal-open');
    modal.classList.add('modal-closing');

    closeTimer = window.setTimeout(() => {
      modal.classList.add('hidden');
      modal.classList.remove('flex', 'modal-closing');
      document.body.classList.remove('overflow-hidden');
      statusEl.className = 'hidden';
      closeTimer = undefined;
    }, 180);
  };

  openBtns.forEach((btn) => btn.addEventListener('click', openModal));
  closeBtn?.addEventListener('click', closeModal);

  modal.addEventListener('click', (event) => {
    if (event.target === modal && !isFullscreen) closeModal();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || modal.classList.contains('hidden')) return;
    if (isFullscreen) {
      isFullscreen = false;
      renderTablesMap();
      return;
    }
    closeModal();
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    if (!selectedTableId) {
      setStatus('Выберите свободный стол на схеме зала.', 'error');
      return;
    }

    const data = new FormData(form);
    const name = String(data.get('name') ?? '').trim();
    const phone = String(data.get('phone') ?? '').trim();
    const guests = Number(data.get('guests') ?? 0);
    const datetime = String(data.get('datetime') ?? '').trim();
    const eventVal = String(data.get('event') ?? '').trim();
    const rawComment = String(data.get('comment') ?? '').trim();
    const comment = [
      eventVal && eventVal !== 'Без особого события' ? `Событие: ${eventVal}` : '',
      rawComment,
    ]
      .filter(Boolean)
      .join(' · ');

    if (name.length < 2) {
      setStatus('Укажите имя (минимум 2 символа).', 'error');
      return;
    }
    if (phone.replace(/\D/g, '').length < 10) {
      setStatus('Введите корректный номер телефона.', 'error');
      return;
    }
    if (guests < 1 || guests > 20) {
      setStatus('Количество гостей должно быть от 1 до 20.', 'error');
      return;
    }
    if (!datetime) {
      setStatus('Выберите дату и время бронирования.', 'error');
      return;
    }

    const bookedTable = tablesCache.find((t) => t.id === selectedTableId);
    if (!bookedTable) {
      setStatus('Не удалось найти выбранный стол.', 'error');
      return;
    }

    try {
      showBookingLoader('Отправляем заявку...');
      await apiFetch('/api/bookings', {
        method: 'POST',
        body: JSON.stringify({
          tableId: bookedTable.id,
          name,
          phone,
          guests,
          datetime,
          comment: comment || undefined,
        }),
      });

      const commentNote = comment ? ` Комментарий: «${comment}».` : '';
      setStatus(
        `Заявка принята! ${name}, ждите звонка на ${phone} для подтверждения стола ${bookedTable.label}.${commentNote}`,
        'success',
      );
      selectedTableId = null;
      if (tableInput) tableInput.value = '';
      updateSelectedLabel(null);
      form.reset();
    } catch (err) {
      setStatus(err instanceof Error ? err.message : 'Не удалось отправить заявку.', 'error');
    } finally {
      hideBookingLoader();
    }
  });
}
