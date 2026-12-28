# Portfolio (`Augmented-Engineer/portfolio`)

Монорепозиторий портфолио со сборкой статической витрины и подпроектов (SPA) в общую папку `dist/` для публикации на GitHub Pages.

## Структура проекта

- `apps/main-site/` — основная витрина портфолио (HTML, SCSS/CSS, JS, `img/`, `sitemap.xml`). **Вложенный git-репозиторий.**
- `apps/dashboard/` — ProjectPulse (собирается в `dist/projects/pulse`).
- `apps/cards/` — CardCraft (собирается в `dist/projects/cards`).
- `apps/tasksWeb/` — Tasks & Finance Planner (собирается в `dist/projects/tasks`). **Вложенный git-репозиторий.**
- `apps/roadMap/` — Life Roadmap Planner (собирается в `dist/projects/roadmap`).
- `apps/bistro/` — Demo Bistro, система бронирования столов с админ-панелью и демо-режимом Telegram-бота (собирается в `dist/projects/bistro` с `VITE_DEMO_MODE=true`).
- `build_portfolio.py` — основной скрипт сборки: компилирует проекты из `apps/`, пересоздаёт `dist/` и копирует всё на свои места.
- `dist/` — готовый собранный бандл, который **коммитится в Git** и отдаётся на GitHub Pages.

## Локальная сборка и проверка

```bash
# Собрать все проекты + основной сайт в dist/
python3 build_portfolio.py

# Поднять локальный сервер на собранном dist/
python3 -m http.server 8080 --directory dist
```

Открывать в браузере: `http://localhost:8080`

## Как правильно пушить изменения

В репозитории есть вложенные `.git` (`apps/main-site`, `apps/tasksWeb`). Если правился основной сайт, сначала коммитим внутри него, потом в корне:

```bash
# 1. Если меняли файлы в apps/main-site/
git -C apps/main-site status
git -C apps/main-site add index.html sitemap.xml img/...
git -C apps/main-site commit -m "feat: описание изменений"

# 2. Пересобираем dist/
python3 build_portfolio.py

# 3. Коммитим и пушим основной репозиторий
git add build_portfolio.py apps/<проект>/ dist/ apps/main-site
git pull --rebase origin main
git push origin main
```

**Важно:** перед коммитом убедись, что в индекс не попали `node_modules/`:

```bash
git status --short | grep node_modules || echo "OK: node_modules не попал"
```

## Как добавить новый проект

1. Скопировать исходники в `apps/<name>/` (без `node_modules`, `dist` и `.git`).
2. Проверить конфиг Vite/сборщика — **обязательно** `base: './'`.
3. Все внутренние ссылки и пути к ассетам делать относительными (`./logo.svg`, `./index.html`), без ведущего `/`.
4. Прописать проект в списке `PROJECTS` в `build_portfolio.py`.
5. Положить превью-скриншот в `apps/main-site/img/` (не в `dist/img/` — при пересборке `dist/` удаляется).
6. Добавить карточку в `apps/main-site/index.html` и URL в `apps/main-site/sitemap.xml`.
7. Запустить `python3 build_portfolio.py`, проверить локально и запушить.

## Частые грабли (GitHub Pages)

- **404 при переходах внутри подпроекта:** проверь, что нигде не осталось абсолютных ссылок вида `href="/"` или `src="/logo.svg"`. Используй `href="./index.html"` и `src="./logo.svg"`.
- **Пропала картинка после сборки:** файлы, положенные напрямую в `dist/`, перезаписываются скриптом `build_portfolio.py`. Всё храним в `apps/main-site/` или в `public/` конкретного проекта.
- **Кнопка возврата к портфолио из демо-проекта:** должна вести на `../../index.html` (так как проекты лежат в `projects/<name>/index.html`).
- **Если `git push` отклонён (`fetch first`):** сначала выполни `git pull --rebase origin main`, потом `git push origin main`.