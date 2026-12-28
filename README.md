# Portfolio (`Augmented-Engineer/portfolio`)

Репозиторий для хостинга собранной версии портфолио и интерактивных демо-проектов на **GitHub Pages**.

Исходный код проектов вынесен в отдельные репозитории — здесь хранится готовый статический бандл (`dist/`), который публикуется через GitHub Actions.

**Живой сайт:** https://augmented-engineer.github.io/portfolio/

## Демо-проекты

Все приложения доступны как поддиректории `/projects/<name>/`:

| Проект | Демо | Исходный код |
| :--- | :--- | :--- |
| **Demo Bistro** — бронирование столов, админ-панель и демо-режим Telegram-бота | [Открыть](https://augmented-engineer.github.io/portfolio/projects/bistro/) | [bistro-demo-cafe](https://github.com/Augmented-Engineer/bistro-demo-cafe) |
| **CardCraft** — конструктор карточек | [Открыть](https://augmented-engineer.github.io/portfolio/projects/cards/) | [card-create](https://github.com/Augmented-Engineer/card-create) |
| **Tasks & Finance Planner** — трекер задач и финансов | [Открыть](https://augmented-engineer.github.io/portfolio/projects/tasks/) | [tasksWeb](https://github.com/Augmented-Engineer/tasksWeb) |
| **Life Roadmap Planner** — планировщик целей | [Открыть](https://augmented-engineer.github.io/portfolio/projects/roadmap/) | [Life-roadMap](https://github.com/Augmented-Engineer/Life-roadMap) |
| **ProjectPulse** — дашборд проектов | [Открыть](https://augmented-engineer.github.io/portfolio/projects/pulse/index.html) | [project-pulse](https://augmented-engineer.github.io/portfolio/projects/pulse/index.html) |

## Структура репозитория

- `dist/` — готовый собранный сайт (главная витрина + папка `projects/` со всеми SPA).
- `.github/workflows/` — пайплайн публикации `dist/` на GitHub Pages.
- `build_portfolio.py` — локальный скрипт сборки (собирает проекты из локальной папки `apps/`, которая добавлена в `.gitignore`).
- `.nojekyll` — отключает обработку Jekyll на GitHub Pages.
- `nginx.conf.example` — пример конфигурации для раздачи статики через Nginx.

## Локальная сборка и обновление

Поскольку исходники в `apps/` исключены из Git, пересборка выполняется локально, после чего в репозиторий пушится только обновлённый `dist/`:

```bash
# 1. Пересобрать сайт и все подпроекты в dist/
python3 build_portfolio.py

# 2. Локально проверить сборку перед пушем
python3 -m http.server 8080 --directory dist

# 3. Закоммитить и отправить обновлённый бандл
git add dist/ build_portfolio.py
git commit -m "chore: update built portfolio dist"
git pull --rebase origin main
git push origin main
