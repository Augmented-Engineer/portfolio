"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendBookingToTelegram = sendBookingToTelegram;
exports.startTelegramBot = startTelegramBot;
const node_crypto_1 = __importDefault(require("node:crypto"));
const db_js_1 = require("./db.js");
const TG_BOT_TOKEN = process.env.TG_BOT_TOKEN ?? '';
const ENV_CHAT_ID = process.env.TG_CHAT_ID ?? '';
const API_BASE = TG_BOT_TOKEN ? `https://api.telegram.org/bot${TG_BOT_TOKEN}` : '';
let lastUpdateId = 0;
const TG_LOGIN_WINDOW_MS = 15 * 60 * 1000;
const TG_MAX_LOGIN_ATTEMPTS = 5;
const tgLoginAttempts = new Map();
function isTgLoginLimited(chatId) {
    const now = Date.now();
    const list = (tgLoginAttempts.get(chatId) ?? []).filter((t) => now - t < TG_LOGIN_WINDOW_MS);
    tgLoginAttempts.set(chatId, list);
    return list.length >= TG_MAX_LOGIN_ATTEMPTS;
}
function recordTgFailedLogin(chatId) {
    const now = Date.now();
    const list = (tgLoginAttempts.get(chatId) ?? []).filter((t) => now - t < TG_LOGIN_WINDOW_MS);
    list.push(now);
    tgLoginAttempts.set(chatId, list);
}
let pollingActive = false;
const escHtml = (s) => String(s ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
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
function getTargetChatIds() {
    const rows = db_js_1.db.prepare('SELECT chatId FROM tg_subscribers').all();
    const ids = new Set(rows.map((r) => String(r.chatId)));
    if (ENV_CHAT_ID)
        ids.add(String(ENV_CHAT_ID));
    return Array.from(ids);
}
function isAuthorizedChat(chatId) {
    if (ENV_CHAT_ID && chatId === String(ENV_CHAT_ID))
        return true;
    const row = db_js_1.db.prepare('SELECT chatId FROM tg_subscribers WHERE chatId = ?').get(chatId);
    return Boolean(row);
}
const ADMIN_MENU_KEYBOARD = {
    inline_keyboard: [
        [{ text: '🔄 Сбросить пароль на сайте', callback_data: 'admin:reset_ask' }],
    ],
};
async function tgCall(method, body) {
    if (!API_BASE)
        return null;
    const res = await fetch(`${API_BASE}/${method}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
    });
    return res.json().catch(() => null);
}
async function sendBookingToTelegram(booking) {
    if (!TG_BOT_TOKEN)
        return;
    const chatIds = getTargetChatIds();
    if (chatIds.length === 0)
        return;
    const text = [
        `<b>Новая заявка на бронь</b>`,
        `Стол: <b>${escHtml(booking.tableLabel)}</b> (${booking.guests} чел.)`,
        `Время: ${escHtml(booking.datetime)}`,
        `Гость: ${escHtml(booking.name)}`,
        `Телефон: <code>${escHtml(booking.phone)}</code>`,
        booking.comment ? `Комментарий: ${escHtml(booking.comment)}` : '',
    ]
        .filter(Boolean)
        .join('\n');
    const replyMarkup = {
        inline_keyboard: [
            [
                { text: '✅ Подтвердить', callback_data: `confirm:${booking.id}` },
                { text: '❌ Отклонить', callback_data: `reject:${booking.id}` },
            ],
        ],
    };
    for (const chatId of chatIds) {
        try {
            await tgCall('sendMessage', {
                chat_id: chatId,
                text,
                parse_mode: 'HTML',
                reply_markup: replyMarkup,
            });
        }
        catch (err) {
            console.error(`Telegram sendBooking error (${chatId}):`, err);
        }
    }
}
async function handleMessage(msg) {
    const chatId = String(msg.chat?.id ?? '');
    const text = String(msg.text ?? '').trim();
    const messageId = msg.message_id;
    if (!chatId || !text)
        return;
    if (text === '/start' || text === '/help' || text === '/menu') {
        const auth = isAuthorizedChat(chatId);
        if (auth) {
            await tgCall('sendMessage', {
                chat_id: chatId,
                text: 'Вы авторизованы и получаете заявки на бронь.\nЧтобы отключить уведомления, отправьте /logout.',
                reply_markup: ADMIN_MENU_KEYBOARD,
            });
        }
        else {
            await tgCall('sendMessage', {
                chat_id: chatId,
                text: 'Для получения заявок войдите под логином и паролем от админки:\n<code>/login логин пароль</code>',
                parse_mode: 'HTML',
            });
        }
        return;
    }
    if (text === '/logout') {
        db_js_1.db.prepare('DELETE FROM tg_subscribers WHERE chatId = ?').run(chatId);
        await tgCall('sendMessage', {
            chat_id: chatId,
            text: 'Уведомления отключены. Чтобы войти снова: /login логин пароль',
        });
        return;
    }
    if (text.startsWith('/login')) {
        if (isTgLoginLimited(chatId)) {
            if (messageId)
                void tgCall('deleteMessage', { chat_id: chatId, message_id: messageId });
            await tgCall('sendMessage', {
                chat_id: chatId,
                text: 'Слишком много неудачных попыток. Подождите 15 минут.',
            });
            return;
        }
        const parts = text.split(/\s+/);
        const username = (parts[1] ?? '').trim().toLowerCase();
        const password = parts.slice(2).join(' ');
        if (messageId) {
            void tgCall('deleteMessage', { chat_id: chatId, message_id: messageId });
        }
        if (!username || !password) {
            await tgCall('sendMessage', {
                chat_id: chatId,
                text: 'Формат: <code>/login логин пароль</code>',
                parse_mode: 'HTML',
            });
            return;
        }
        const admin = db_js_1.db
            .prepare('SELECT id, username, passwordHash FROM admins WHERE username = ?')
            .get(username);
        if (!admin || !verifyPassword(password, admin.passwordHash)) {
            recordTgFailedLogin(chatId);
            await tgCall('sendMessage', {
                chat_id: chatId,
                text: 'Неверный логин или пароль.',
            });
            return;
        }
        tgLoginAttempts.delete(chatId);
        db_js_1.db.prepare('INSERT OR REPLACE INTO tg_subscribers (chatId, adminId, createdAt) VALUES (?, ?, ?)').run(chatId, admin.id, Date.now());
        await tgCall('sendMessage', {
            chat_id: chatId,
            text: `✅ Готово! Вы вошли как <b>${escHtml(admin.username)}</b>. Сюда будут приходить новые заявки с кнопками подтверждения.`,
            parse_mode: 'HTML',
            reply_markup: ADMIN_MENU_KEYBOARD,
        });
    }
}
async function handleCallbackQuery(query) {
    const queryId = String(query.id ?? '');
    const chatId = String(query.message?.chat?.id ?? '');
    const messageId = query.message?.message_id;
    const data = String(query.data ?? '');
    const originalText = String(query.message?.text ?? '');
    if (!isAuthorizedChat(chatId)) {
        await tgCall('answerCallbackQuery', {
            callback_query_id: queryId,
            text: 'Сначала авторизуйтесь: /login логин пароль',
            show_alert: true,
        });
        return;
    }
    // --- Сброс пароля админки ---
    if (data === 'admin:reset_ask') {
        await tgCall('editMessageText', {
            chat_id: chatId,
            message_id: messageId,
            text: '⚠️ <b>Сбросить пароль админки?</b>\n\nВсе текущие сессии на сайте и подписки в боте будут сброшены. При следующем заходе в админку откроется форма создания нового логина и пароля.',
            parse_mode: 'HTML',
            reply_markup: {
                inline_keyboard: [
                    [
                        { text: '⚠️ Да, сбросить', callback_data: 'admin:reset_confirm' },
                        { text: 'Отмена', callback_data: 'admin:reset_cancel' },
                    ],
                ],
            },
        });
        await tgCall('answerCallbackQuery', { callback_query_id: queryId });
        return;
    }
    if (data === 'admin:reset_cancel') {
        await tgCall('editMessageText', {
            chat_id: chatId,
            message_id: messageId,
            text: 'Сброс отменён. Вы продолжаете получать заявки на бронь.',
            reply_markup: ADMIN_MENU_KEYBOARD,
        });
        await tgCall('answerCallbackQuery', { callback_query_id: queryId, text: 'Отменено' });
        return;
    }
    if (data === 'admin:reset_confirm') {
        const tx = db_js_1.db.transaction(() => {
            db_js_1.db.prepare('DELETE FROM admin_sessions').run();
            db_js_1.db.prepare('DELETE FROM tg_subscribers').run();
            db_js_1.db.prepare('DELETE FROM admins').run();
        });
        tx();
        await tgCall('editMessageText', {
            chat_id: chatId,
            message_id: messageId,
            text: '✅ <b>Пароль админки сброшен.</b>\n\nОткройте <code>admin.html</code> на сайте — появится форма «Первый вход» для создания нового логина и пароля.\nПосле этого заново войдите в бота командой <code>/login логин пароль</code>.',
            parse_mode: 'HTML',
        });
        await tgCall('answerCallbackQuery', {
            callback_query_id: queryId,
            text: 'Пароль сброшен',
        });
        return;
    }
    // --- Подтверждение / отклонение брони ---
    const [action, bookingId] = data.split(':');
    if (!bookingId || (action !== 'confirm' && action !== 'reject')) {
        await tgCall('answerCallbackQuery', { callback_query_id: queryId });
        return;
    }
    const booking = db_js_1.db
        .prepare('SELECT id, tableId, tableLabel, status FROM bookings WHERE id = ?')
        .get(bookingId);
    if (!booking) {
        await tgCall('answerCallbackQuery', {
            callback_query_id: queryId,
            text: 'Заявка не найдена.',
            show_alert: true,
        });
        return;
    }
    if (booking.status !== 'new') {
        await tgCall('answerCallbackQuery', {
            callback_query_id: queryId,
            text: 'Эта заявка уже обработана.',
        });
        return;
    }
    const newStatus = action === 'confirm' ? 'confirmed' : 'rejected';
    db_js_1.db.prepare('UPDATE bookings SET status = ? WHERE id = ?').run(newStatus, bookingId);
    if (newStatus === 'confirmed') {
        db_js_1.db.prepare("UPDATE tables_map SET status = 'occupied' WHERE id = ?").run(booking.tableId);
    }
    const statusLine = newStatus === 'confirmed'
        ? `\n\n✅ <b>Подтверждено</b> (стол ${escHtml(booking.tableLabel)} занят)`
        : `\n\n❌ <b>Отклонено</b> (стол остался свободным)`;
    if (messageId) {
        await tgCall('editMessageText', {
            chat_id: chatId,
            message_id: messageId,
            text: `${escHtml(originalText)}${statusLine}`,
            parse_mode: 'HTML',
        });
    }
    await tgCall('answerCallbackQuery', {
        callback_query_id: queryId,
        text: newStatus === 'confirmed' ? `Стол ${booking.tableLabel} подтверждён` : 'Заявка отклонена',
    });
}
async function pollLoop() {
    while (pollingActive) {
        try {
            const allowed = encodeURIComponent(JSON.stringify(['message', 'callback_query']));
            const res = await fetch(`${API_BASE}/getUpdates?offset=${lastUpdateId + 1}&timeout=25&allowed_updates=${allowed}`);
            const json = (await res.json());
            if (!json.ok) {
                console.error('Telegram API error:', json.error_code, json.description);
                await new Promise((r) => setTimeout(r, 3000));
                continue;
            }
            if (Array.isArray(json.result)) {
                for (const update of json.result) {
                    if (update.update_id > lastUpdateId)
                        lastUpdateId = update.update_id;
                    if (update.message) {
                        await handleMessage(update.message);
                    }
                    else if (update.callback_query) {
                        await handleCallbackQuery(update.callback_query);
                    }
                }
            }
        }
        catch (err) {
            console.error('Telegram polling error:', err);
            await new Promise((r) => setTimeout(r, 3000));
        }
    }
}
function startTelegramBot() {
    if (!TG_BOT_TOKEN) {
        console.log('Telegram bot disabled (TG_BOT_TOKEN not set)');
        return;
    }
    if (pollingActive)
        return;
    pollingActive = true;
    console.log('Telegram bot polling started (auth via /login)');
    void pollLoop();
}
//# sourceMappingURL=telegram.js.map