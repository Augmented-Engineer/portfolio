import {
  cleanupPendingResetAlerts,
  getDemoTgMessages,
  requestDemoPasswordReset,
  resetDemoData,
  resolveDemoPasswordReset,
  setBookingDecision,
  type DemoTgMessage,
} from '../lib/demoApi';

export const initDemoTelegramWidget = () => {
  if (import.meta.env.VITE_DEMO_MODE !== 'true') return;
  if (document.getElementById('demo-tg-widget')) return;

  cleanupPendingResetAlerts();
  let unread = getDemoTgMessages().filter((m) => m.status === 'new').length;
  let isOpen = false;

  const root = document.createElement('div');
  root.id = 'demo-tg-widget';
  root.className = 'fixed right-4 bottom-4 z-[9999] flex flex-col items-end gap-2 font-sans';
  root.innerHTML = `
    <div id="demo-tg-panel" class="hidden w-[320px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-black/10 bg-[#0e1621] text-white shadow-2xl">
      <div class="flex items-center justify-between bg-[#17212b] px-4 py-3">
        <div>
          <div class="text-sm font-semibold">Admin Bot (Demo)</div>
          <div class="text-[11px] text-[#7f91a4]">Эмуляция Telegram-уведомлений</div>
        </div>
        <div class="flex items-center gap-2">
          <button id="demo-tg-reset" type="button" title="Сбросить демо-данные" class="rounded-lg bg-white/10 px-2 py-1 text-[11px] hover:bg-white/20">Сброс</button>
          <button id="demo-tg-close" type="button" class="rounded-lg px-2 py-1 text-sm text-[#7f91a4] hover:bg-white/10 hover:text-white">✕</button>
        </div>
      </div>
      <div id="demo-tg-messages" class="max-h-[340px] space-y-2.5 overflow-y-auto p-3 text-xs"></div>
    </div>
    <div class="flex items-center gap-2">
      ${window.location.pathname.endsWith('admin.html') ? `<button id="demo-reset-pw-btn" type="button" class="flex items-center gap-1.5 rounded-full bg-rose-700 px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-rose-600 active:scale-95"><span>Сброс пароля</span></button>` : `<a id="demo-admin-link" href="${import.meta.env.BASE_URL}admin.html" class="flex items-center gap-1.5 rounded-full bg-[#2a211d] px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-[#3d302a] active:scale-95"><span>Админка</span></a>`}
      <button id="demo-tg-toggle" type="button" class="relative flex items-center gap-2 rounded-full bg-[#2aabee] px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:brightness-110 active:scale-95">
        <span>TG Bot</span>
        <span id="demo-tg-badge" class="hidden rounded-full bg-red-500 px-1.5 py-0.5 text-[10px] font-bold leading-none text-white">0</span>
      </button>
    </div>
  `;
  document.body.appendChild(root);

  const panel = document.getElementById('demo-tg-panel')!;
  const messagesEl = document.getElementById('demo-tg-messages')!;
  const badgeEl = document.getElementById('demo-tg-badge')!;
  const toggleBtn = document.getElementById('demo-tg-toggle')!;
  const closeBtn = document.getElementById('demo-tg-close')!;
  const resetBtn = document.getElementById('demo-tg-reset')!;

  const updateBadge = () => {
    if (unread > 0 && !isOpen) {
      badgeEl.textContent = String(unread);
      badgeEl.classList.remove('hidden');
    } else {
      badgeEl.classList.add('hidden');
    }
  };

  const renderMessages = () => {
    const msgs = getDemoTgMessages();
    if (msgs.length === 0) {
      messagesEl.innerHTML =
        '<div class="rounded-xl bg-[#182533] p-3 text-center text-[#8fa2b7]">Пока пусто. Забронируй столик на сайте — заявка прилетит сюда.</div>';
      return;
    }

    messagesEl.innerHTML = msgs
      .map((m: DemoTgMessage) => {
        const escaped = m.text
          .replaceAll('&', '&amp;')
          .replaceAll('<', '&lt;')
          .replaceAll('>', '&gt;')
          .replaceAll('\n', '<br>');

        const actions =
          m.bookingId && m.status === 'new'
            ? `<div class="mt-2 grid grid-cols-2 gap-1.5">
                <button data-tg-action="confirmed" data-id="${m.bookingId}" class="rounded-lg bg-emerald-600 py-1.5 font-medium text-white hover:bg-emerald-500">Подтвердить</button>
                <button data-tg-action="rejected" data-id="${m.bookingId}" class="rounded-lg bg-rose-600 py-1.5 font-medium text-white hover:bg-rose-500">Отклонить</button>
              </div>`
            : m.status === 'confirmed'
              ? '<div class="mt-1.5 text-[11px] font-medium text-emerald-400">✓ Подтверждено (стол занят)</div>'
              : m.status === 'rejected'
                ? '<div class="mt-1.5 text-[11px] font-medium text-rose-400">✕ Отклонено</div>'
                : m.status === 'reset_ask'
                  ? `<div class="mt-2 grid grid-cols-2 gap-1.5">
                      <button data-tg-reset="confirm" data-msg-id="${m.id}" class="rounded-lg bg-rose-600 py-1.5 font-medium text-white hover:bg-rose-500">Да, сбросить</button>
                      <button data-tg-reset="cancel" data-msg-id="${m.id}" class="rounded-lg bg-white/10 py-1.5 font-medium text-white hover:bg-white/20">Отмена</button>
                    </div>`
                  : m.status === 'reset_done'
                    ? '<div class="mt-1.5 text-[11px] font-medium text-emerald-400">✓ Пароль сброшен (можно задать новый)</div>'
                    : m.status === 'reset_cancelled'
                      ? '<div class="mt-1.5 text-[11px] font-medium text-[#8fa2b7]">✕ Сброс отменён</div>'
                      : '';

        return `<div class="rounded-xl bg-[#182533] p-2.5 leading-relaxed">
          <div>${escaped}</div>
          ${actions}
          <div class="mt-1 text-right text-[10px] text-[#6c8094]">${m.time}</div>
        </div>`;
      })
      .join('');
    messagesEl.scrollTop = messagesEl.scrollHeight;
  };

    let panelCloseTimer: number | undefined;
  const openPanelAnimated = () => {
    if (panelCloseTimer) {
      window.clearTimeout(panelCloseTimer);
      panelCloseTimer = undefined;
    }
    isOpen = true;
    unread = 0;
    panel.classList.remove('hidden', 'tg-panel-closing');
    renderMessages();
    updateBadge();
  };

  const closePanelAnimated = () => {
    if (panel.classList.contains('hidden')) return;
    isOpen = false;
    panel.classList.add('tg-panel-closing');
    updateBadge();
    panelCloseTimer = window.setTimeout(() => {
      panel.classList.add('hidden');
      panel.classList.remove('tg-panel-closing');
      panelCloseTimer = undefined;
    }, 180);
  };

  toggleBtn.addEventListener('click', () => {
    if (isOpen) {
      closePanelAnimated();
    } else {
      openPanelAnimated();
    }
  });

  closeBtn.addEventListener('click', closePanelAnimated);

  // Плавное закрытие при клике мимо окна виджета
  document.addEventListener('click', (e) => {
    if (!isOpen) return;
    if (!root.contains(e.target as Node)) {
      closePanelAnimated();
    }
  }); // mariko-outside-close

  resetBtn.addEventListener('click', () => {
    resetDemoData();
    unread = 0;
    renderMessages();
    updateBadge();
  });

  messagesEl.addEventListener('click', (e) => {
    const resetActionBtn = (e.target as Element).closest<HTMLButtonElement>('button[data-tg-reset]');
    if (resetActionBtn) {
      const msgId = resetActionBtn.dataset.msgId;
      const isConfirm = resetActionBtn.dataset.tgReset === 'confirm';
      if (msgId) resolveDemoPasswordReset(msgId, isConfirm);
      return;
    }

    const btn = (e.target as Element).closest<HTMLButtonElement>('button[data-tg-action]');
    if (!btn) return;
    const action = btn.dataset.tgAction as 'confirmed' | 'rejected';
    const id = btn.dataset.id;
    if (!id) return;
    setBookingDecision(id, action);
  });

  window.addEventListener('mariko:tg-notify', () => {
    if (!isOpen) unread += 1;
    renderMessages();
    updateBadge();
  });

  window.addEventListener('mariko:demo-updated', () => {
    renderMessages();
    updateBadge();
  });

  document.getElementById('demo-reset-pw-btn')?.addEventListener('click', () => {
    requestDemoPasswordReset();
  });

  window.addEventListener('mariko:tg-open-reset', openPanelAnimated);

  renderMessages();
  updateBadge();
};
