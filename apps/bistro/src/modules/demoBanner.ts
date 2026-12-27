const DISMISS_KEY = 'mariko_demo_banner_dismissed';
const PORTFOLIO_URL = '../../index.html'; // TODO: заменить на реальный URL портфолио перед деплоем

export function initDemoBanner(): void {
  if (import.meta.env.VITE_DEMO_MODE !== 'true') return;
  if (document.getElementById('demo-info-banner')) return;

  const isAdmin = window.location.pathname.endsWith('admin.html');

  // 1. Компактная верхняя плашка
  const banner = document.createElement('div');
  banner.id = 'demo-info-banner';
  banner.className =
    'relative z-40 flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 border-b border-amber-500/25 bg-amber-50/95 px-4 py-2 text-xs text-amber-950 backdrop-blur-sm dark:border-amber-400/20 dark:bg-[#2a2118]/95 dark:text-amber-100';

  if (sessionStorage.getItem(DISMISS_KEY) === '1') {
    banner.classList.add('hidden');
  }

  banner.innerHTML = `
    <a
      href="${PORTFOLIO_URL}"
      class="inline-flex items-center gap-1 rounded-full border border-amber-700/25 bg-white/70 px-2.5 py-0.5 font-semibold text-amber-950 transition hover:bg-white dark:border-amber-300/25 dark:bg-white/10 dark:text-amber-100 dark:hover:bg-white/20"
    >
      ← К портфолио
    </a>
    <span class="inline-flex items-center gap-1.5 font-semibold">
      <span class="h-2 w-2 rounded-full bg-amber-500"></span>
      Демо-режим
    </span>
    <span class="opacity-85">
      ${isAdmin ? 'Все изменения столов, меню и пароля сохраняются только в вашем браузере.' : 'Заявки на бронь и уведомления имитируются локально в браузере (без реального сервера).'}
    </span>
    <button
      id="demo-how-it-works-btn"
      type="button"
      class="cursor-pointer rounded-full bg-amber-600/15 px-2.5 py-0.5 font-semibold text-amber-900 transition hover:bg-amber-600/25 dark:bg-amber-400/15 dark:text-amber-200 dark:hover:bg-amber-400/25"
    >
      Как это работает в реальном проекте
    </button>
    <button
      id="demo-banner-close"
      type="button"
      aria-label="Скрыть плашку"
      class="ml-1 cursor-pointer rounded-full px-1.5 py-0.5 text-sm leading-none opacity-60 transition hover:opacity-100"
    >
      ×
    </button>
  `;

  document.body.prepend(banner);

  // 2. Модалка «Демо vs Реальный проект»
  const modal = document.createElement('div');
  modal.id = 'demo-info-modal';
  modal.className = 'fixed inset-0 z-[120] hidden items-center justify-center bg-black/55 p-4 backdrop-blur-xs';
  modal.innerHTML = `
    <div class="w-full max-w-2xl rounded-2xl border border-black/10 bg-[#fbf6ee] p-5 text-[#2a211d] shadow-2xl dark:border-white/10 dark:bg-[#1e1815] dark:text-[#f4ece2] sm:p-6">
      <div class="flex items-start justify-between gap-4">
        <div>
          <span class="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 dark:text-amber-300">
            Демо-версия проекта Demo Bistro
          </span>
          <h3 class="mt-2 text-lg font-bold">Как это устроено сейчас и в бою</h3>
          <p class="mt-1 text-xs opacity-75">
            Интерфейс полностью интерактивен: можно бронировать столы, менять схему зала, редактировать меню и тестировать вход/сброс пароля в админке.
          </p>
        </div>
        <button
          id="demo-info-modal-close"
          type="button"
          aria-label="Закрыть"
          class="cursor-pointer rounded-full border border-black/10 px-2.5 py-1 text-sm opacity-70 transition hover:opacity-100 dark:border-white/15"
        >
          ×
        </button>
      </div>

      <div class="mt-4 grid gap-3 sm:grid-cols-2">
        <div class="rounded-xl border border-amber-500/25 bg-amber-500/5 p-3.5 text-xs leading-relaxed">
          <div class="mb-2 font-bold text-amber-900 dark:text-amber-300">Сейчас (Демо)</div>
          <ul class="space-y-1.5 opacity-90">
            <li>• Запросы перехватываются локально, данные лежат в <b>localStorage</b>.</li>
            <li>• Виджет <b>TG Bot</b> внизу имитирует Telegram-бота для администратора.</li>
            <li>• Вход и сброс пароля в админке работают локально на вашем устройстве.</li>
            <li>• Изменения не видят другие пользователи и можно сбросить одной кнопкой.</li>
          </ul>
        </div>

        <div class="rounded-xl border border-emerald-600/25 bg-emerald-600/5 p-3.5 text-xs leading-relaxed">
          <div class="mb-2 font-bold text-emerald-900 dark:text-emerald-300">В реальном проекте</div>
          <ul class="space-y-1.5 opacity-90">
            <li>• Полноценный backend-API и база данных <b>SQLite</b> (единая для всех).</li>
            <li>• Настоящий <b>Telegram-бот</b>: заявки мгновенно прилетают в чат с кнопками подтверждения.</li>
            <li>• Защищённая авторизация админа и подтверждение сброса пароля через бота.</li>
            <li>• Статусы столов и меню обновляются в реальном времени для всех гостей.</li>
          </ul>
        </div>
      </div>

      <div class="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-black/10 pt-3.5 text-xs dark:border-white/10">
        <span class="opacity-70">Попробуйте: забронируйте стол на сайте и подтвердите заявку в виджете <b>TG Bot</b>.</span>
        <button
          id="demo-info-modal-ok"
          type="button"
          class="cursor-pointer rounded-full bg-[#6e1f2a] px-4 py-2 font-semibold text-white transition hover:opacity-90"
        >
          Понятно
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(modal);

  let closeTimer: number | undefined;
  const openModal = () => {
    if (closeTimer) {
      window.clearTimeout(closeTimer);
      closeTimer = undefined;
    }
    modal.classList.remove('hidden', 'modal-closing');
    modal.classList.add('flex', 'modal-open');
  };

  const closeModal = () => {
    if (modal.classList.contains('hidden')) return;
    modal.classList.remove('modal-open');
    modal.classList.add('modal-closing');
    closeTimer = window.setTimeout(() => {
      modal.classList.add('hidden');
      modal.classList.remove('flex', 'modal-closing');
      closeTimer = undefined;
    }, 180);
  };

  document.getElementById('demo-how-it-works-btn')?.addEventListener('click', openModal);
  document.getElementById('demo-info-modal-close')?.addEventListener('click', closeModal);
  document.getElementById('demo-info-modal-ok')?.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  document.getElementById('demo-banner-close')?.addEventListener('click', () => {
    banner.classList.add('hidden');
    sessionStorage.setItem(DISMISS_KEY, '1');
  });
}
