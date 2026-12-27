# ROADMAP.md — Грузинский дом

## Выполнено
- [x] **Этап 1: Базовый каркас и схема БД** — `server/src/db.ts`, `server/src/index.ts`, миграции `dishes.image` и `tg_subscribers`.
- [x] **Этап 2: Публичный сайт и анимации** — `index.html` (очищен дубль шрифтов, Hero с `fetchpriority="high"`, галерея интерьера), `src/styles/main.css` (лоадер «4 ромба», shimmer-скелетон, `.reveal`, плавный зум `cubic-bezier`), `src/modules/scrollEffects.ts`.
- [x] **Этап 3: Форма бронирования** — `src/modules/bookingModal.ts` (выбор стола, счётчик `− / +`, «Особое событие?», 3 чекбокса ПДн, оверлей загрузки).
- [x] **Этап 4: Telegram-бот с авторизацией** — `server/src/telegram.ts` (long-polling с `allowed_updates: ["message", "callback_query"]`, `/login` с автоудалением пароля, `/logout`, inline-кнопки `Подтвердить`/`Отклонить`, сброс пароля админки с подтверждением).
- [x] **Этап 5: Меню и стоковые фото** — `src/modules/menuTabs.ts` (оптимизированные `w=640&q=75`, `decoding="async"`, `lazy-fade`, fallback Unsplash).
- [x] **Этап 6: Аудит ИБ и smoke-тесты** — создан `server/smoke-test.mjs` (10 проверок), закрыты дыры: бронь занятого стола (`409`), дробные гости, обрезка длины строк, очистка `loginAttempts`, rate limit в `/login` бота, `esc()` от XSS в `menuTabs.ts`.

## Впереди (Pre-Prod и деплой)
- [ ] **Этап 7: Финальная подготовка к продакшену**
  - Раскомментировать лимит `MAX_BOOKINGS_PER_HOUR` (2 заявки/час) в `server/src/index.ts`.
  - Ограничить `CORS_ORIGIN` в `server/.env` реальным доменом вместо `*`.
  - Перевыпустить `TG_BOT_TOKEN` в `@BotFather` (`Revoke current token`).
  - Убрать `__dirname` → `import.meta.dirname` в `vite.config.ts:22`.
  - Прогнать `node server/smoke-test.mjs` (10/10 PASS) и `npm run typecheck && npm run build`.
- [ ] **Этап 8: Деплой и передача заказчику**
  - Подготовить `server/.env.example` (без секретов).
  - Настроить `Nginx` (прокси `/api/` → `3001`, раздача `dist/`) + `systemd`-юнит для автозапуска бэкенда.
  - Заменить временные ссылки Unsplash на реальные фото в `public/images/` (и опционально добавить поле `image` в форму редактирования блюда в `admin.html`).