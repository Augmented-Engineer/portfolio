# ARCHITECTURE.md — Грузинский дом

## Архитектурные слои и поток данных
```text
UI (index.html, admin.html, src/modules/*)
  -> API Client (fetch / apiFetch)
    -> Express API (server/src/index.ts) + Telegram Bot (server/src/telegram.ts)
      -> SQLite (server/src/db.ts, better-sqlite3)
```
На текущем этапе (MVP → Pre-Prod) отдельные `Store`/`Service` не вводятся там, где логика тривиальна, чтобы избежать пустых обёрток.

## Зоны ответственности файлов
- `index.html` — публичный лендинг, галерея интерьера, модалка бронирования (счётчик гостей, «Особое событие?», 3 чекбокса ПДн, лоадер «4 ромба»).
- `admin.html` — панель управления (Заявки, Столы по SVG-схеме с заметками, Меню).
- `src/modules/menuTabs.ts` — рендер табов, карточек меню и блока «Избранное», fallback-изображения Unsplash + `esc()` против XSS.
- `src/modules/bookingModal.ts` — логика выбора стола, счётчик `− / +`, показ `#booking-loader`, отправка `POST /api/bookings`.
- `src/modules/scrollEffects.ts` — `IntersectionObserver` для `.reveal` и плавное проявление `img.lazy-fade` со снятием `.img-skeleton`.
- `server/src/db.ts` — инициализация таблиц, миграции (`PRAGMA table_info`), экспорт `db`.
- `server/src/index.ts` — HTTP-эндпоинты, заголовки безопасности, auth (`Bearer`), rate limit, `POST /api/bookings`, CRUD меню и столов.
- `server/src/telegram.ts` — long-polling (`getUpdates`), команды `/start`, `/menu`, `/login`, `/logout`, inline-кнопки `confirm:<id>`, `reject:<id>`, сброс пароля (`admin:reset_ask` → `admin:reset_confirm`).

## Схема БД (SQLite: `server/data/mariko.db`)
- **`admins`**: `id` (PK), `username` (UNIQUE), `passwordHash` (`salt:scrypt_hex`).
- **`admin_sessions`**: `token` (PK), `adminId` (FK → `admins.id` ON DELETE CASCADE), `createdAt`.
- **`tg_subscribers`**: `chatId` (TEXT PK), `adminId` (FK → `admins.id` ON DELETE CASCADE), `createdAt`.
- **`tables_map`**: `id` (PK), `label`, `status` (`'free' | 'occupied'`), координаты/вместимость/заметка (`note`).
- **`bookings`**: `id` (TEXT PK), `tableId`, `tableLabel`, `name`, `phone`, `guests`, `datetime`, `comment`, `status` (`'new' | 'confirmed' | 'rejected'`).
- **`dishes`**: `id` (PK), `categoryId`, `title`, `price`, `description`, `tag`, `featured`, `story`, `image` (URL, мигрировано через `ALTER TABLE`).

*Инвариант*: удаление записи из `admins` каскадно чистит `admin_sessions` и `tg_subscribers`. Сброс пароля из Telegram выполняется внутри `db.transaction()`.

## API-контракты и Trust Boundaries
| Метод и путь | Доступ | Назначение и ключевые проверки |
| --- | --- | --- |
| `GET /api/health` | Public | Проверка живости сервера (`200 { ok: true }`), заголовки `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`. |
| `GET /api/tables` | Public | Список столов и их текущих статусов для схемы зала. |
| `POST /api/bookings` | Public | Создание заявки. Проверки: `Number.isInteger(tableId)`, `Number.isInteger(guests)` (1–20), длина `name` ≤ 80, `phone` ≤ 30 (≥ 10 цифр), `datetime` ≤ 60, `comment` ≤ 500, стол существует (`404`) и **не занят** (`409`). Для прода — лимит 2 заявки/час. |
| `GET /api/admin/status` | Public | Флаг `initialized` (если `false`, открывается форма «Первый вход»). |
| `POST /api/admin/setup` | Public (1 раз) | Создание первого админа. Повторный вызов возвращает `403`. |
| `POST /api/admin/login` | Public | Вход, выдача Bearer-токена. Rate limit: 5 неудачных попыток / 15 мин с очисткой `Map`. |
| `GET /api/bookings` | Bearer | Список заявок. |
| `PATCH /api/tables/:id` | Bearer | Смена статуса, вместимости и заметки стола. |
| `POST/PUT /api/menu`, `DELETE /api/menu/:id` | Bearer | CRUD блюд, включая поле `image`. |

*Лимит тела запроса*: `100kb` (больше → `413`), битый JSON → `400`.