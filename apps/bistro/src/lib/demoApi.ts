export interface DemoTable {
  id: number;
  label: string;
  seats: number;
  zone: string;
  status: 'free' | 'occupied';
  shape: string;
  x: number;
  y: number;
  w: number;
  h: number;
  note?: string;
}

export interface DemoBooking {
  id: string;
  tableId: number;
  tableLabel: string;
  name: string;
  phone: string;
  guests: number;
  datetime: string;
  comment: string;
  status: 'new' | 'confirmed' | 'rejected' | 'completed' | 'expired';
  createdAt: string;
}

export interface DemoTgMessage {
  id: string;
  bookingId?: string;
  text: string;
  time: string;
  status?: 'new' | 'confirmed' | 'rejected' | 'reset_ask' | 'reset_done' | 'reset_cancelled';
}

const KEYS = {
  tables: 'mariko_demo_tables_v2',
  bookings: 'mariko_demo_bookings_v1',
  tgMessages: 'mariko_demo_tg_v1',
  admin: 'mariko_demo_admin_v1',
  adminCreds: 'mariko_demo_admin_creds_v1',
};

const DEFAULT_TABLES: DemoTable[] = [
  {
    "id": 1,
    "label": "№1",
    "seats": 2,
    "zone": "window",
    "shape": "round",
    "status": "free",
    "x": 70,
    "y": 145,
    "w": 44,
    "h": 44
  },
  {
    "id": 2,
    "label": "№2",
    "seats": 2,
    "zone": "window",
    "shape": "round",
    "status": "occupied",
    "x": 70,
    "y": 210,
    "w": 44,
    "h": 44
  },
  {
    "id": 3,
    "label": "№3",
    "seats": 4,
    "zone": "window",
    "shape": "round",
    "status": "free",
    "x": 70,
    "y": 280,
    "w": 52,
    "h": 52
  },
  {
    "id": 4,
    "label": "№4",
    "seats": 4,
    "zone": "window",
    "shape": "round",
    "status": "free",
    "x": 70,
    "y": 355,
    "w": 52,
    "h": 52
  },
  {
    "id": 5,
    "label": "№5",
    "seats": 2,
    "zone": "window",
    "shape": "round",
    "status": "occupied",
    "x": 70,
    "y": 430,
    "w": 44,
    "h": 44
  },
  {
    "id": 6,
    "label": "№6",
    "seats": 2,
    "zone": "window",
    "shape": "round",
    "status": "free",
    "x": 265,
    "y": 480,
    "w": 44,
    "h": 44
  },
  {
    "id": 7,
    "label": "№7",
    "seats": 2,
    "zone": "window",
    "shape": "round",
    "status": "free",
    "x": 340,
    "y": 480,
    "w": 44,
    "h": 44
  },
  {
    "id": 8,
    "label": "№8",
    "seats": 4,
    "zone": "window",
    "shape": "round",
    "status": "occupied",
    "x": 425,
    "y": 480,
    "w": 52,
    "h": 52
  },
  {
    "id": 9,
    "label": "№9",
    "seats": 4,
    "zone": "window",
    "shape": "round",
    "status": "free",
    "x": 515,
    "y": 480,
    "w": 52,
    "h": 52
  },
  {
    "id": 10,
    "label": "№10",
    "seats": 2,
    "zone": "window",
    "shape": "round",
    "status": "free",
    "x": 600,
    "y": 480,
    "w": 44,
    "h": 44
  },
  {
    "id": 11,
    "label": "№11",
    "seats": 4,
    "zone": "center",
    "shape": "rect",
    "status": "free",
    "x": 220,
    "y": 165,
    "w": 76,
    "h": 46
  },
  {
    "id": 12,
    "label": "№12",
    "seats": 4,
    "zone": "center",
    "shape": "rect",
    "status": "occupied",
    "x": 330,
    "y": 165,
    "w": 76,
    "h": 46
  },
  {
    "id": 13,
    "label": "№13",
    "seats": 6,
    "zone": "center",
    "shape": "rect",
    "status": "free",
    "x": 445,
    "y": 165,
    "w": 96,
    "h": 46
  },
  {
    "id": 14,
    "label": "№14",
    "seats": 4,
    "zone": "center",
    "shape": "rect",
    "status": "occupied",
    "x": 220,
    "y": 250,
    "w": 76,
    "h": 46
  },
  {
    "id": 15,
    "label": "№15",
    "seats": 4,
    "zone": "center",
    "shape": "rect",
    "status": "free",
    "x": 330,
    "y": 250,
    "w": 76,
    "h": 46
  },
  {
    "id": 16,
    "label": "№16",
    "seats": 6,
    "zone": "center",
    "shape": "rect",
    "status": "free",
    "x": 445,
    "y": 250,
    "w": 96,
    "h": 46
  },
  {
    "id": 17,
    "label": "№17",
    "seats": 4,
    "zone": "center",
    "shape": "rect",
    "status": "occupied",
    "x": 220,
    "y": 335,
    "w": 76,
    "h": 46
  },
  {
    "id": 18,
    "label": "№18",
    "seats": 4,
    "zone": "center",
    "shape": "rect",
    "status": "free",
    "x": 330,
    "y": 335,
    "w": 76,
    "h": 46
  },
  {
    "id": 19,
    "label": "№19",
    "seats": 6,
    "zone": "center",
    "shape": "rect",
    "status": "free",
    "x": 445,
    "y": 335,
    "w": 96,
    "h": 46
  },
  {
    "id": 20,
    "label": "№20",
    "seats": 4,
    "zone": "center",
    "shape": "round",
    "status": "free",
    "x": 575,
    "y": 250,
    "w": 52,
    "h": 52
  },
  {
    "id": 21,
    "label": "№21",
    "seats": 6,
    "zone": "vip",
    "shape": "booth",
    "status": "occupied",
    "x": 715,
    "y": 175,
    "w": 92,
    "h": 54
  },
  {
    "id": 22,
    "label": "№22",
    "seats": 6,
    "zone": "vip",
    "shape": "booth",
    "status": "free",
    "x": 715,
    "y": 260,
    "w": 92,
    "h": 54
  },
  {
    "id": 23,
    "label": "№23",
    "seats": 8,
    "zone": "vip",
    "shape": "booth",
    "status": "free",
    "x": 715,
    "y": 345,
    "w": 108,
    "h": 58
  },
  {
    "id": 24,
    "label": "№24",
    "seats": 4,
    "zone": "vip",
    "shape": "round",
    "status": "occupied",
    "x": 845,
    "y": 175,
    "w": 50,
    "h": 50
  },
  {
    "id": 25,
    "label": "№25",
    "seats": 4,
    "zone": "vip",
    "shape": "round",
    "status": "free",
    "x": 845,
    "y": 260,
    "w": 50,
    "h": 50
  },
  {
    "id": 26,
    "label": "№26",
    "seats": 6,
    "zone": "vip",
    "shape": "booth",
    "status": "free",
    "x": 715,
    "y": 435,
    "w": 96,
    "h": 52
  },
  {
    "id": 27,
    "label": "№27",
    "seats": 4,
    "zone": "vip",
    "shape": "rect",
    "status": "occupied",
    "x": 835,
    "y": 435,
    "w": 64,
    "h": 48
  },
  {
    "id": 28,
    "label": "№28",
    "seats": 2,
    "zone": "vip",
    "shape": "round",
    "status": "free",
    "x": 605,
    "y": 165,
    "w": 44,
    "h": 44
  },
  {
    "id": 29,
    "label": "№29",
    "seats": 2,
    "zone": "vip",
    "shape": "round",
    "status": "occupied",
    "x": 605,
    "y": 335,
    "w": 44,
    "h": 44
  },
  {
    "id": 30,
    "label": "№30",
    "seats": 6,
    "zone": "vip",
    "shape": "rect",
    "status": "free",
    "x": 845,
    "y": 345,
    "w": 58,
    "h": 58
  }
];

const readJson = <T>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};

const writeJson = (key: string, value: unknown) => {
  localStorage.setItem(key, JSON.stringify(value));
};

export const getDemoTables = (): DemoTable[] => readJson(KEYS.tables, DEFAULT_TABLES);
export const getDemoBookings = (): DemoBooking[] => readJson(KEYS.bookings, []);
export const getDemoTgMessages = (): DemoTgMessage[] => readJson(KEYS.tgMessages, []);

export const resetDemoData = () => {
  localStorage.removeItem(KEYS.tables);
  localStorage.removeItem(KEYS.bookings);
  localStorage.removeItem(KEYS.tgMessages);
  localStorage.removeItem(KEYS.admin);
  localStorage.removeItem(KEYS.adminCreds);
  window.dispatchEvent(new CustomEvent('mariko:demo-updated'));
};

export const setBookingDecision = (bookingId: string, decision: 'confirmed' | 'rejected') => {
  const bookings = getDemoBookings();
  const target = bookings.find((b) => b.id === bookingId);
  if (!target) return;

  target.status = decision;
  writeJson(KEYS.bookings, bookings);

  if (decision === 'confirmed') {
    const tables = getDemoTables();
    const tbl = tables.find((t) => t.id === target.tableId);
    if (tbl) {
      tbl.status = 'occupied';
      writeJson(KEYS.tables, tables);
    }
  } else if (decision === 'rejected') {
    const tables = getDemoTables();
    const hasOther = bookings.some(
      (b) => b.tableId === target.tableId && b.id !== bookingId && (b.status === 'new' || b.status === 'confirmed'),
    );
    const tbl = tables.find((t) => t.id === target.tableId);
    if (tbl && !hasOther) {
      tbl.status = 'free';
      writeJson(KEYS.tables, tables);
    }
  }

  const msgs = getDemoTgMessages().map((m) =>
    m.bookingId === bookingId ? { ...m, status: decision } : m,
  );
  writeJson(KEYS.tgMessages, msgs);
  window.dispatchEvent(new CustomEvent('mariko:demo-updated'));
};


export const requestDemoPasswordReset = () => {
  const msgs = getDemoTgMessages();
  // Не плодим дубли, если уже есть активный запрос на сброс
  const hasPending = msgs.some((m) => m.status === 'reset_ask');
  if (!hasPending) {
    msgs.push({
      id: `msg_reset_${Date.now()}`,
      status: 'reset_ask',
      time: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }),
      text: 'Запрос сброса пароля администратора.\nТекущая учётка и сессия будут удалены. Подтвердить сброс?',
    });
    writeJson(KEYS.tgMessages, msgs);
  }
  window.dispatchEvent(new CustomEvent('mariko:tg-open-reset'));
  window.dispatchEvent(new CustomEvent('mariko:demo-updated'));
};

export const resolveDemoPasswordReset = (msgId: string, confirm: boolean) => {
  const msgs = getDemoTgMessages().map((m) =>
    m.id === msgId ? { ...m, status: confirm ? ('reset_done' as const) : ('reset_cancelled' as const) } : m,
  );
  writeJson(KEYS.tgMessages, msgs);

  if (confirm) {
    localStorage.removeItem(KEYS.admin);
    localStorage.removeItem(KEYS.adminCreds);
    window.dispatchEvent(new CustomEvent('mariko:demo-updated'));
    // Перезагружаем админку, чтобы сразу открылась форма «Первый вход»
    window.setTimeout(() => window.location.reload(), 450);
    return;
  }
  window.dispatchEvent(new CustomEvent('mariko:demo-updated'));
};

export const cleanupPendingResetAlerts = () => {
  const msgs = getDemoTgMessages();
  let changed = false;
  const cleaned = msgs.map((m) => {
    if (m.status === 'reset_ask') {
      changed = true;
      return { ...m, status: 'reset_cancelled' as const };
    }
    return m;
  });
  if (changed) writeJson(KEYS.tgMessages, cleaned);
};

const jsonResponse = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

export const installDemoApiInterceptor = () => {
  if (import.meta.env.VITE_DEMO_MODE !== 'true') return;
  if ((window as unknown as { __marikoDemoInstalled?: boolean }).__marikoDemoInstalled) return;
  (window as unknown as { __marikoDemoInstalled?: boolean }).__marikoDemoInstalled = true;

  const originalFetch = window.fetch.bind(window);

  window.fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const urlStr = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
    const path = urlStr.replace(/^https?:\/\/[^/]+/, '');

    if (!path.startsWith('/api/')) {
      return originalFetch(input, init);
    }

    const method = (init?.method ?? 'GET').toUpperCase();
    const bodyText = typeof init?.body === 'string' ? init.body : '';
    const body = bodyText ? (JSON.parse(bodyText) as Record<string, unknown>) : {};

    if (path === '/api/health') {
      return jsonResponse({ ok: true, demo: true });
    }

    if (path === '/api/tables' && method === 'GET') {
      return jsonResponse(getDemoTables());
    }

    if (path.startsWith('/api/tables/') && method === 'PATCH') {
      const id = Number(path.split('/').pop());
      const tables = getDemoTables();
      const tbl = tables.find((t) => t.id === id);
      if (!tbl) return jsonResponse({ error: 'Стол не найден' }, 404);
      Object.assign(tbl, body);
      writeJson(KEYS.tables, tables);
      window.dispatchEvent(new CustomEvent('mariko:demo-updated'));
      return jsonResponse(tbl);
    }

    if (path === '/api/bookings' && method === 'GET') {
      return jsonResponse(getDemoBookings());
    }

    if (path === '/api/bookings' && method === 'POST') {
      const tableId = Number(body.tableId);
      const tables = getDemoTables();
      const tbl = tables.find((t) => t.id === tableId);
      if (!tbl) return jsonResponse({ error: 'Стол не найден' }, 404);
      if (tbl.status === 'occupied') return jsonResponse({ error: 'Стол уже занят' }, 409);

      const booking: DemoBooking = {
        id: `demo_${Date.now()}`,
        tableId,
        tableLabel: tbl.label,
        name: String(body.name ?? 'Гость'),
        phone: String(body.phone ?? ''),
        guests: Number(body.guests ?? 2),
        datetime: String(body.datetime ?? ''),
        comment: String(body.comment ?? ''),
        status: 'new',
        createdAt: new Date().toISOString(),
      };

      const bookings = getDemoBookings();
      bookings.unshift(booking);
      writeJson(KEYS.bookings, bookings);

      const msgs = getDemoTgMessages();
      msgs.push({
        id: `msg_${Date.now()}`,
        bookingId: booking.id,
        status: 'new',
        time: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }),
        text: `Новая бронь!\nГость: ${booking.name}\nТел: ${booking.phone}\nСтол: ${booking.tableLabel} (${booking.guests} гост.)\nВремя: ${booking.datetime}${booking.comment ? `\nКоммент: ${booking.comment}` : ''}`,
      });
      writeJson(KEYS.tgMessages, msgs);
      window.dispatchEvent(new CustomEvent('mariko:tg-notify'));
      window.dispatchEvent(new CustomEvent('mariko:demo-updated'));

      return jsonResponse(booking, 201);
    }

    if (path === '/api/admin/status') {
      const creds = readJson<{ username: string; password: string } | null>(KEYS.adminCreds, null);
      return jsonResponse({ initialized: Boolean(creds), demo: true });
    }

    if (path === '/api/admin/setup' && method === 'POST') {
      const existing = readJson<{ username: string; password: string } | null>(KEYS.adminCreds, null);
      if (existing) {
        return jsonResponse({ error: 'Администратор уже создан' }, 403);
      }
      const username = String(body.username ?? '').trim();
      const password = String(body.password ?? '');
      if (username.length < 3 || password.length < 4) {
        return jsonResponse({ error: 'Логин от 3 символов, пароль от 4 символов' }, 400);
      }
      writeJson(KEYS.adminCreds, { username, password });
      localStorage.setItem(KEYS.admin, 'demo-token');
      return jsonResponse({ token: 'demo-token', username }, 201);
    }

    if (path === '/api/admin/login' && method === 'POST') {
      const creds = readJson<{ username: string; password: string } | null>(KEYS.adminCreds, null);
      if (!creds) {
        return jsonResponse({ error: 'Администратор ещё не создан' }, 403);
      }
      const username = String(body.username ?? '').trim();
      const password = String(body.password ?? '');
      if (username !== creds.username || password !== creds.password) {
        return jsonResponse({ error: 'Неверный логин или пароль' }, 401);
      }
      localStorage.setItem(KEYS.admin, 'demo-token');
      return jsonResponse({ token: 'demo-token', username: creds.username });
    }

    if (path === '/api/admin/logout' && method === 'POST') {
      localStorage.removeItem(KEYS.admin);
      return jsonResponse({ ok: true });
    }

        // mariko-booking-patch-fix
    const bookingPatchMatch = path.match(/^\/api\/bookings\/([^/]+)$/);
    if (bookingPatchMatch && method === 'PATCH') {
      const bookingId = decodeURIComponent(bookingPatchMatch[1]);
      const nextStatus = String(body.status ?? '');
      if (nextStatus === 'confirmed' || nextStatus === 'rejected') {
        setBookingDecision(bookingId, nextStatus);
        const updated = readJson<any[]>(KEYS.bookings, []).find((b) => String(b.id) === bookingId);
        return jsonResponse(updated ?? { ok: true, id: bookingId, status: nextStatus });
      }
      return jsonResponse({ error: 'Некорректный статус' }, 400);
    }

    if (path === '/api/menu' && method === 'GET') {
      // Отдаём пустой массив — menuTabs.ts подтянет локальный каталог MENU_CATEGORIES / fallback
      return jsonResponse([]);
    }

    return jsonResponse({ ok: true, demo: true });
  };
};
