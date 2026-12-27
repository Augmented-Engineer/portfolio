"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const node_crypto_1 = __importDefault(require("node:crypto"));
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const db_js_1 = require("./db.js");
const telegram_js_1 = require("./telegram.js");
const app = (0, express_1.default)();
const PORT = Number(process.env.PORT ?? 3001);
const CORS_ORIGIN = process.env.CORS_ORIGIN ?? '*';
const TG_BOT_TOKEN = process.env.TG_BOT_TOKEN ?? '';
const TG_CHAT_ID = process.env.TG_CHAT_ID ?? '';
const HOUR_MS = 60 * 60 * 1000;
const SESSION_TTL_MS = 24 * HOUR_MS;
const MAX_BOOKINGS_PER_HOUR = 2;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const MAX_LOGIN_ATTEMPTS = 5;
const loginAttempts = new Map();
app.set('trust proxy', 1);
app.use((0, cors_1.default)({ origin: CORS_ORIGIN }));
app.use(express_1.default.json({ limit: '100kb' }));
// Базовые заголовки безопасности
app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
});
function hashPassword(password) {
    const salt = node_crypto_1.default.randomBytes(16).toString('hex');
    const hash = node_crypto_1.default.scryptSync(password, salt, 64).toString('hex');
    return `${salt}:${hash}`;
}
function verifyPassword(password, stored) {
    const [salt, keyHex] = stored.split(':');
    if (!salt || !keyHex)
        return false;
    const keyBuf = Buffer.from(keyHex, 'hex');
    const derivedBuf = node_crypto_1.default.scryptSync(password, salt, 64);
    if (keyBuf.length !== derivedBuf.length)
        return false;
    return node_crypto_1.default.timingSafeEqual(keyBuf, derivedBuf);
}
function hasAnyAdmin() {
    const row = db_js_1.db.prepare('SELECT COUNT(*) as cnt FROM admins').get();
    return row.cnt > 0;
}
function createSession(adminId) {
    const token = node_crypto_1.default.randomBytes(32).toString('hex');
    const now = Date.now();
    db_js_1.db.prepare('DELETE FROM admin_sessions WHERE expiresAt < ?').run(now);
    db_js_1.db.prepare('INSERT INTO admin_sessions (token, adminId, expiresAt, createdAt) VALUES (?, ?, ?, ?)').run(token, adminId, now + SESSION_TTL_MS, now);
    return token;
}
function requireAdmin(req, res, next) {
    const header = req.headers.authorization ?? '';
    const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
    if (!token) {
        res.status(401).json({ error: 'Требуется авторизация.' });
        return;
    }
    const session = db_js_1.db
        .prepare('SELECT token, adminId, expiresAt FROM admin_sessions WHERE token = ?')
        .get(token);
    if (!session || session.expiresAt < Date.now()) {
        if (session)
            db_js_1.db.prepare('DELETE FROM admin_sessions WHERE token = ?').run(token);
        res.status(401).json({ error: 'Сессия истекла. Войдите снова.' });
        return;
    }
    next();
}
function isLoginRateLimited(ip) {
    const now = Date.now();
    const attempts = (loginAttempts.get(ip) ?? []).filter((t) => now - t < LOGIN_WINDOW_MS);
    loginAttempts.set(ip, attempts);
    return attempts.length >= MAX_LOGIN_ATTEMPTS;
}
function recordFailedLogin(ip) {
    const now = Date.now();
    if (loginAttempts.size > 1000) {
        for (const [key, list] of loginAttempts) {
            const fresh = list.filter((t) => now - t < LOGIN_WINDOW_MS);
            if (fresh.length === 0)
                loginAttempts.delete(key);
            else
                loginAttempts.set(key, fresh);
        }
    }
    const attempts = (loginAttempts.get(ip) ?? []).filter((t) => now - t < LOGIN_WINDOW_MS);
    attempts.push(now);
    loginAttempts.set(ip, attempts);
}
async function notifyTelegram(text) {
    if (!TG_BOT_TOKEN || !TG_CHAT_ID)
        return;
    try {
        await fetch(`https://api.telegram.org/bot${TG_BOT_TOKEN}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                chat_id: TG_CHAT_ID,
                text,
                parse_mode: 'HTML',
            }),
        });
    }
    catch (err) {
        console.error('Telegram notify error:', err);
    }
}
app.get('/api/health', (_req, res) => {
    res.json({ ok: true, time: new Date().toISOString() });
});
// Проверка, нужна ли первичная настройка админа
app.get('/api/admin/status', (_req, res) => {
    res.json({ initialized: hasAnyAdmin() });
});
// Создание первого администратора (работает только один раз)
app.post('/api/admin/setup', (req, res) => {
    if (hasAnyAdmin()) {
        res.status(403).json({ error: 'Администратор уже создан.' });
        return;
    }
    const username = String(req.body?.username ?? '').trim().toLowerCase();
    const password = String(req.body?.password ?? '');
    if (username.length < 3 || !/^[a-z0-9._-]+$/.test(username)) {
        res.status(400).json({ error: 'Логин: минимум 3 символа (латиница, цифры, . _ -).' });
        return;
    }
    if (password.length < 8) {
        res.status(400).json({ error: 'Пароль должен быть не короче 8 символов.' });
        return;
    }
    const result = db_js_1.db
        .prepare('INSERT INTO admins (username, passwordHash, createdAt) VALUES (?, ?, ?)')
        .run(username, hashPassword(password), Date.now());
    const token = createSession(Number(result.lastInsertRowid));
    res.status(201).json({ ok: true, token, username });
});
// Вход в админку
app.post('/api/admin/login', (req, res) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    if (isLoginRateLimited(ip)) {
        res.status(429).json({ error: 'Слишком много попыток входа. Подождите 15 минут.' });
        return;
    }
    if (!hasAnyAdmin()) {
        res.status(400).json({ error: 'Сначала создайте администратора.' });
        return;
    }
    const username = String(req.body?.username ?? '').trim().toLowerCase();
    const password = String(req.body?.password ?? '');
    const admin = db_js_1.db
        .prepare('SELECT id, username, passwordHash FROM admins WHERE username = ?')
        .get(username);
    if (!admin || !verifyPassword(password, admin.passwordHash)) {
        recordFailedLogin(ip);
        res.status(401).json({ error: 'Неверный логин или пароль.' });
        return;
    }
    loginAttempts.delete(ip);
    const token = createSession(admin.id);
    res.json({ ok: true, token, username: admin.username });
});
// Выход (удаляем сессию в БД)
app.post('/api/admin/logout', (req, res) => {
    const header = req.headers.authorization ?? '';
    const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
    if (token)
        db_js_1.db.prepare('DELETE FROM admin_sessions WHERE token = ?').run(token);
    res.json({ ok: true });
});
// --- МЕНЮ ---
app.get('/api/menu', (_req, res) => {
    const rows = db_js_1.db.prepare('SELECT * FROM dishes ORDER BY rowid ASC').all();
    res.json(rows.map((r) => ({ ...r, featured: Boolean(r.featured) })));
});
app.post('/api/menu', requireAdmin, (req, res) => {
    const { id, categoryId, title, price, description, tag, featured, story, image } = req.body ?? {};
    const cleanTitle = String(title ?? '').trim();
    const cleanCat = String(categoryId ?? '').trim();
    const cleanDesc = String(description ?? '').trim();
    const cleanPrice = Math.round(Number(price));
    if (!cleanTitle || !cleanCat || !cleanDesc || !Number.isFinite(cleanPrice) || cleanPrice < 1) {
        res.status(400).json({ error: 'Заполните корректно название, категорию, цену и описание.' });
        return;
    }
    const dishId = id ? String(id) : `dish-${Date.now()}`;
    db_js_1.db.prepare(`
    INSERT INTO dishes (id, categoryId, title, price, description, tag, featured, story, image)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(dishId, cleanCat, cleanTitle, cleanPrice, cleanDesc, tag ? String(tag) : null, featured ? 1 : 0, story ? String(story).trim() : null, image ? String(image).trim() : null);
    res.status(201).json({ ok: true, id: dishId });
});
app.put('/api/menu/:id', requireAdmin, (req, res) => {
    const { categoryId, title, price, description, tag, featured, story, image } = req.body ?? {};
    const cleanPrice = Math.round(Number(price));
    if (!title || !categoryId || !description || !Number.isFinite(cleanPrice) || cleanPrice < 1) {
        res.status(400).json({ error: 'Заполните все обязательные поля.' });
        return;
    }
    const info = db_js_1.db.prepare(`
    UPDATE dishes
    SET categoryId = ?, title = ?, price = ?, description = ?, tag = ?, featured = ?, story = ?, image = ?
    WHERE id = ?
  `).run(String(categoryId), String(title).trim(), cleanPrice, String(description).trim(), tag ? String(tag) : null, featured ? 1 : 0, story ? String(story).trim() : null, image ? String(image).trim() : null, req.params.id);
    if (info.changes === 0) {
        res.status(404).json({ error: 'Блюдо не найдено.' });
        return;
    }
    res.json({ ok: true });
});
app.delete('/api/menu/:id', requireAdmin, (req, res) => {
    const info = db_js_1.db.prepare('DELETE FROM dishes WHERE id = ?').run(req.params.id);
    if (info.changes === 0) {
        res.status(404).json({ error: 'Блюдо не найдено.' });
        return;
    }
    res.json({ ok: true });
});
// --- СТОЛЫ ---
app.get('/api/tables', (_req, res) => {
    res.json(db_js_1.db.prepare('SELECT * FROM tables_map ORDER BY id ASC').all());
});
app.patch('/api/tables/:id', requireAdmin, (req, res) => {
    const tableId = Number(req.params.id);
    const current = db_js_1.db.prepare('SELECT id, status, seats, note FROM tables_map WHERE id = ?').get(tableId);
    if (!current) {
        res.status(404).json({ error: 'Стол не найден.' });
        return;
    }
    const nextStatus = req.body?.status !== undefined ? String(req.body.status) : current.status;
    if (nextStatus !== 'free' && nextStatus !== 'occupied') {
        res.status(400).json({ error: 'Статус должен быть free или occupied.' });
        return;
    }
    const nextSeats = req.body?.seats !== undefined ? Math.round(Number(req.body.seats)) : current.seats;
    if (!Number.isFinite(nextSeats) || nextSeats < 1 || nextSeats > 20) {
        res.status(400).json({ error: 'Количество мест должно быть от 1 до 20.' });
        return;
    }
    const nextNote = req.body?.note !== undefined ? String(req.body.note).trim().slice(0, 300) : (current.note ?? '');
    db_js_1.db.prepare('UPDATE tables_map SET status = ?, seats = ?, note = ? WHERE id = ?').run(nextStatus, nextSeats, nextNote, tableId);
    res.json({ ok: true, table: { id: tableId, status: nextStatus, seats: nextSeats, note: nextNote } });
});
// --- ЗАЯВКИ НА БРОНЬ ---
app.post('/api/bookings', (req, res) => {
    const { tableId, name, phone, guests, datetime, comment } = req.body ?? {};
    const cleanName = String(name ?? '').trim().slice(0, 80);
    const cleanPhone = String(phone ?? '').trim().slice(0, 30);
    const digits = cleanPhone.replace(/\D/g, '');
    const cleanGuests = Number(guests ?? 0);
    const cleanDatetime = String(datetime ?? '').trim().slice(0, 60);
    const cleanComment = String(comment ?? '').trim().slice(0, 500);
    if (!Number.isInteger(Number(tableId)) ||
        cleanName.length < 2 ||
        digits.length < 10 ||
        !Number.isInteger(cleanGuests) ||
        cleanGuests < 1 ||
        cleanGuests > 20 ||
        !cleanDatetime) {
        res.status(400).json({ error: 'Проверьте правильность заполнения формы.' });
        return;
    }
    const table = db_js_1.db
        .prepare('SELECT id, label, status FROM tables_map WHERE id = ?')
        .get(Number(tableId));
    if (!table) {
        res.status(404).json({ error: 'Выбранный стол не найден.' });
        return;
    }
    if (table.status === 'occupied') {
        res.status(409).json({ error: 'Этот стол уже занят. Выберите другой свободный стол.' });
        return;
    }
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const since = Date.now() - HOUR_MS;
    // Лимит 2 заявки в час временно отключён для тестирования
    /*
    const recent = db
      .prepare(
        `SELECT createdAt FROM bookings WHERE createdAt > ? AND (ip = ? OR phone = ?) ORDER BY createdAt ASC`,
      )
      .all(since, ip, cleanPhone) as Array<{ createdAt: number }>;
  
    if (recent.length >= MAX_BOOKINGS_PER_HOUR) {
      const retryAfterMin = Math.max(1, Math.ceil((recent[0].createdAt + HOUR_MS - Date.now()) / 60000));
      res.status(429).json({
        error: `Лимит заявок: не более ${MAX_BOOKINGS_PER_HOUR} столов в час. Попробуйте через ${retryAfterMin} мин. или позвоните администратору.`,
        retryAfterMin,
      });
      return;
    }
    */
    const id = `req-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const createdAt = Date.now();
    db_js_1.db.prepare(`
    INSERT INTO bookings (id, tableId, tableLabel, name, phone, guests, datetime, comment, ip, status, createdAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', ?)
  `).run(id, table.id, table.label, cleanName, cleanPhone, cleanGuests, cleanDatetime, cleanComment || null, ip, createdAt);
    void (0, telegram_js_1.sendBookingToTelegram)({
        id,
        tableLabel: table.label,
        guests: cleanGuests,
        datetime: cleanDatetime,
        name: cleanName,
        phone: cleanPhone,
        comment: cleanComment || null,
    });
    res.status(201).json({
        ok: true,
        booking: { id, tableId: table.id, tableLabel: table.label, status: 'new' },
    });
});
app.get('/api/bookings', requireAdmin, (_req, res) => {
    res.json(db_js_1.db.prepare('SELECT * FROM bookings ORDER BY createdAt DESC LIMIT 100').all());
});
app.patch('/api/bookings/:id', requireAdmin, (req, res) => {
    const { status } = req.body ?? {};
    if (!['new', 'confirmed', 'rejected'].includes(status)) {
        res.status(400).json({ error: 'Недопустимый статус заявки.' });
        return;
    }
    const booking = db_js_1.db.prepare('SELECT tableId FROM bookings WHERE id = ?').get(req.params.id);
    if (!booking) {
        res.status(404).json({ error: 'Заявка не найдена.' });
        return;
    }
    db_js_1.db.prepare('UPDATE bookings SET status = ? WHERE id = ?').run(status, req.params.id);
    if (status === 'confirmed') {
        db_js_1.db.prepare("UPDATE tables_map SET status = 'occupied' WHERE id = ?").run(booking.tableId);
    }
    res.json({ ok: true });
});
app.listen(PORT, () => {
    console.log(`Demo Bistro API running on http://localhost:${PORT}`);
    (0, telegram_js_1.startTelegramBot)();
});
//# sourceMappingURL=index.js.map