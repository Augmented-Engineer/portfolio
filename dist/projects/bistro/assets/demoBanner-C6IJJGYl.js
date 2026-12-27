(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n).catch(()=>{})}})();var e=`mariko-admin-token`,t=class extends Error{status;constructor(e,t){super(e),this.status=t}};function n(){return sessionStorage.getItem(e)??``}function r(t){t?sessionStorage.setItem(e,t):sessionStorage.removeItem(e)}async function i(e,r={},i=!1){let a=new Headers(r.headers);if(!a.has(`Content-Type`)&&r.body&&a.set(`Content-Type`,`application/json`),i){let e=n();e&&a.set(`Authorization`,`Bearer ${e}`)}let o=await fetch(e,{...r,headers:a}),s=await o.json().catch(()=>({}));if(!o.ok)throw new t(s.error||`Ошибка сервера (${o.status})`,o.status);return s}var a=[{id:`starters`,label:`Горячие и холодные закуски`},{id:`salads`,label:`Салаты`},{id:`soups`,label:`Супы и горячее`},{id:`grill`,label:`Гриль и шашлык`},{id:`bakery`,label:`Выпечка и десерты`},{id:`drinks`,label:`Напитки и бар`},{id:`kids`,label:`Детское меню`}],o=[{id:`pkhali-beet`,categoryId:`starters`,title:`Пхали из свеклы`,price:355,description:`Традиционная закуска: перетёртые грецкие орехи с пряностями, зеленью и свеклой.`,tag:`Вег`},{id:`pkhali-spinach`,categoryId:`starters`,title:`Пхали из шпината`,price:385,description:`Нежный шпинат с грецким орехом, чесноком и грузинскими специями.`,tag:`Вег`},{id:`solnce-tbilisi`,categoryId:`salads`,title:`Солнце Тбилиси`,price:490,description:`Ароматные овощи, нежная говядина и пикантный хрустящий картофель в фирменном соусе.`,tag:`Хит`,featured:!0,story:`Традиционный грузинский салат шеф-повара, рецепт которого передаётся из поколения в поколение.`},{id:`ojakhuri`,categoryId:`soups`,title:`Оджахури`,price:540,description:`Нежные куски свинины, обжаренные с картофелем, луком и пикантными специями.`,tag:`Хит`,featured:!0,story:`В переводе с грузинского «оджахури» означает «семейный, домашний» — блюдо для большого стола.`},{id:`khinkali`,categoryId:`soups`,title:`Хинкали`,price:95,description:`Мягкое тесто с сочной начинкой. Подаётся с молотым чёрным перцем.`,tag:`Хит`,featured:!0,story:`Есть легенда, что хинкали символизируют горные вершины, а чёрный перец напоминает о жгучем характере горцев.`},{id:`khachapuri`,categoryId:`bakery`,title:`Хачапури`,price:460,description:`Горячая выпечка в форме лепёшки или лодочки с тягучим сыром.`,tag:`Хит`,featured:!0,story:`Название вобрало в себя два понятия: «хача» — сыр и «пури» — хлеб.`},{id:`bar-wine`,categoryId:`drinks`,title:`Домашнее вино и лимонады`,price:290,description:`В барной карте центральное место занимает вино, настоящие грузинские лимонады и пиво.`}];async function s(){try{let e=await i(`/api/menu`);return e.length>0?e:[...o]}catch{return[...o]}}async function c(e){return i(`/api/menu`,{method:`POST`,body:JSON.stringify(e)},!0)}async function l(e){return i(`/api/menu/${e.id}`,{method:`PUT`,body:JSON.stringify(e)},!0)}async function u(e){return i(`/api/menu/${e}`,{method:`DELETE`},!0)}function d(e){let t=new Blob([JSON.stringify(e,null,2)],{type:`application/json;charset=utf-8`}),n=URL.createObjectURL(t),r=document.createElement(`a`);r.href=n,r.download=`menu.json`,r.click(),URL.revokeObjectURL(n)}var f=`mariko-theme`;function p(e){document.documentElement.classList.toggle(`dark`,e===`dark`),document.querySelectorAll(`[data-theme-toggle]`).forEach(t=>{t.setAttribute(`aria-pressed`,String(e===`dark`)),t.textContent=e===`dark`?`☀️`:`🌙`,t.title=e===`dark`?`Включить светлую тему`:`Включить тёмную тему`})}function m(){let e=function(){let e=localStorage.getItem(f);return e===`dark`||e===`light`?e:window.matchMedia(`(prefers-color-scheme: dark)`).matches?`dark`:`light`}();p(e),document.querySelectorAll(`[data-theme-toggle]`).forEach(t=>{t.addEventListener(`click`,()=>{e=e===`dark`?`light`:`dark`,localStorage.setItem(f,e),p(e)})})}var h={tables:`mariko_demo_tables_v2`,bookings:`mariko_demo_bookings_v1`,tgMessages:`mariko_demo_tg_v1`,admin:`mariko_demo_admin_v1`,adminCreds:`mariko_demo_admin_creds_v1`},g=[{id:1,label:`№1`,seats:2,zone:`window`,shape:`round`,status:`free`,x:70,y:145,w:44,h:44},{id:2,label:`№2`,seats:2,zone:`window`,shape:`round`,status:`occupied`,x:70,y:210,w:44,h:44},{id:3,label:`№3`,seats:4,zone:`window`,shape:`round`,status:`free`,x:70,y:280,w:52,h:52},{id:4,label:`№4`,seats:4,zone:`window`,shape:`round`,status:`free`,x:70,y:355,w:52,h:52},{id:5,label:`№5`,seats:2,zone:`window`,shape:`round`,status:`occupied`,x:70,y:430,w:44,h:44},{id:6,label:`№6`,seats:2,zone:`window`,shape:`round`,status:`free`,x:265,y:480,w:44,h:44},{id:7,label:`№7`,seats:2,zone:`window`,shape:`round`,status:`free`,x:340,y:480,w:44,h:44},{id:8,label:`№8`,seats:4,zone:`window`,shape:`round`,status:`occupied`,x:425,y:480,w:52,h:52},{id:9,label:`№9`,seats:4,zone:`window`,shape:`round`,status:`free`,x:515,y:480,w:52,h:52},{id:10,label:`№10`,seats:2,zone:`window`,shape:`round`,status:`free`,x:600,y:480,w:44,h:44},{id:11,label:`№11`,seats:4,zone:`center`,shape:`rect`,status:`free`,x:220,y:165,w:76,h:46},{id:12,label:`№12`,seats:4,zone:`center`,shape:`rect`,status:`occupied`,x:330,y:165,w:76,h:46},{id:13,label:`№13`,seats:6,zone:`center`,shape:`rect`,status:`free`,x:445,y:165,w:96,h:46},{id:14,label:`№14`,seats:4,zone:`center`,shape:`rect`,status:`occupied`,x:220,y:250,w:76,h:46},{id:15,label:`№15`,seats:4,zone:`center`,shape:`rect`,status:`free`,x:330,y:250,w:76,h:46},{id:16,label:`№16`,seats:6,zone:`center`,shape:`rect`,status:`free`,x:445,y:250,w:96,h:46},{id:17,label:`№17`,seats:4,zone:`center`,shape:`rect`,status:`occupied`,x:220,y:335,w:76,h:46},{id:18,label:`№18`,seats:4,zone:`center`,shape:`rect`,status:`free`,x:330,y:335,w:76,h:46},{id:19,label:`№19`,seats:6,zone:`center`,shape:`rect`,status:`free`,x:445,y:335,w:96,h:46},{id:20,label:`№20`,seats:4,zone:`center`,shape:`round`,status:`free`,x:575,y:250,w:52,h:52},{id:21,label:`№21`,seats:6,zone:`vip`,shape:`booth`,status:`occupied`,x:715,y:175,w:92,h:54},{id:22,label:`№22`,seats:6,zone:`vip`,shape:`booth`,status:`free`,x:715,y:260,w:92,h:54},{id:23,label:`№23`,seats:8,zone:`vip`,shape:`booth`,status:`free`,x:715,y:345,w:108,h:58},{id:24,label:`№24`,seats:4,zone:`vip`,shape:`round`,status:`occupied`,x:845,y:175,w:50,h:50},{id:25,label:`№25`,seats:4,zone:`vip`,shape:`round`,status:`free`,x:845,y:260,w:50,h:50},{id:26,label:`№26`,seats:6,zone:`vip`,shape:`booth`,status:`free`,x:715,y:435,w:96,h:52},{id:27,label:`№27`,seats:4,zone:`vip`,shape:`rect`,status:`occupied`,x:835,y:435,w:64,h:48},{id:28,label:`№28`,seats:2,zone:`vip`,shape:`round`,status:`free`,x:605,y:165,w:44,h:44},{id:29,label:`№29`,seats:2,zone:`vip`,shape:`round`,status:`occupied`,x:605,y:335,w:44,h:44},{id:30,label:`№30`,seats:6,zone:`vip`,shape:`rect`,status:`free`,x:845,y:345,w:58,h:58}],_=(e,t)=>{try{let n=localStorage.getItem(e);return n?JSON.parse(n):t}catch{return t}},v=(e,t)=>{localStorage.setItem(e,JSON.stringify(t))},y=()=>_(h.tables,g),b=()=>_(h.bookings,[]),x=()=>_(h.tgMessages,[]),S=()=>{localStorage.removeItem(h.tables),localStorage.removeItem(h.bookings),localStorage.removeItem(h.tgMessages),localStorage.removeItem(h.admin),localStorage.removeItem(h.adminCreds),window.dispatchEvent(new CustomEvent(`mariko:demo-updated`))},C=(e,t)=>{let n=b(),r=n.find(t=>t.id===e);if(!r)return;if(r.status=t,v(h.bookings,n),t===`confirmed`){let e=y(),t=e.find(e=>e.id===r.tableId);t&&(t.status=`occupied`,v(h.tables,e))}else if(t===`rejected`){let t=y(),i=n.some(t=>t.tableId===r.tableId&&t.id!==e&&(t.status===`new`||t.status===`confirmed`)),a=t.find(e=>e.id===r.tableId);a&&!i&&(a.status=`free`,v(h.tables,t))}let i=x().map(n=>n.bookingId===e?{...n,status:t}:n);v(h.tgMessages,i),window.dispatchEvent(new CustomEvent(`mariko:demo-updated`))},w=()=>{let e=x();e.some(e=>e.status===`reset_ask`)||(e.push({id:`msg_reset_${Date.now()}`,status:`reset_ask`,time:new Date().toLocaleTimeString(`ru-RU`,{hour:`2-digit`,minute:`2-digit`}),text:`Запрос сброса пароля администратора.
Текущая учётка и сессия будут удалены. Подтвердить сброс?`}),v(h.tgMessages,e)),window.dispatchEvent(new CustomEvent(`mariko:tg-open-reset`)),window.dispatchEvent(new CustomEvent(`mariko:demo-updated`))},T=(e,t)=>{let n=x().map(n=>n.id===e?{...n,status:t?`reset_done`:`reset_cancelled`}:n);v(h.tgMessages,n),t?(localStorage.removeItem(h.admin),localStorage.removeItem(h.adminCreds),window.dispatchEvent(new CustomEvent(`mariko:demo-updated`)),window.setTimeout(()=>window.location.reload(),450)):window.dispatchEvent(new CustomEvent(`mariko:demo-updated`))},E=()=>{let e=x(),t=!1,n=e.map(e=>e.status===`reset_ask`?(t=!0,{...e,status:`reset_cancelled`}):e);t&&v(h.tgMessages,n)},D=(e,t=200)=>new Response(JSON.stringify(e),{status:t,headers:{"Content-Type":`application/json`}}),O=()=>{if(window.__marikoDemoInstalled)return;window.__marikoDemoInstalled=!0;let e=window.fetch.bind(window);window.fetch=async(t,n)=>{let r=(typeof t==`string`?t:t instanceof URL?t.toString():t.url).replace(/^https?:\/\/[^/]+/,``);if(!r.startsWith(`/api/`))return e(t,n);let i=(n?.method??`GET`).toUpperCase(),a=typeof n?.body==`string`?n.body:``,o=a?JSON.parse(a):{};if(r===`/api/health`)return D({ok:!0,demo:!0});if(r===`/api/tables`&&i===`GET`)return D(y());if(r.startsWith(`/api/tables/`)&&i===`PATCH`){let e=Number(r.split(`/`).pop()),t=y(),n=t.find(t=>t.id===e);return n?(Object.assign(n,o),v(h.tables,t),window.dispatchEvent(new CustomEvent(`mariko:demo-updated`)),D(n)):D({error:`Стол не найден`},404)}if(r===`/api/bookings`&&i===`GET`)return D(b());if(r===`/api/bookings`&&i===`POST`){let e=Number(o.tableId),t=y().find(t=>t.id===e);if(!t)return D({error:`Стол не найден`},404);if(t.status===`occupied`)return D({error:`Стол уже занят`},409);let n={id:`demo_${Date.now()}`,tableId:e,tableLabel:t.label,name:String(o.name??`Гость`),phone:String(o.phone??``),guests:Number(o.guests??2),datetime:String(o.datetime??``),comment:String(o.comment??``),status:`new`,createdAt:new Date().toISOString()},r=b();r.unshift(n),v(h.bookings,r);let i=x();return i.push({id:`msg_${Date.now()}`,bookingId:n.id,status:`new`,time:new Date().toLocaleTimeString(`ru-RU`,{hour:`2-digit`,minute:`2-digit`}),text:`Новая бронь!
Гость: ${n.name}
Тел: ${n.phone}
Стол: ${n.tableLabel} (${n.guests} гост.)
Время: ${n.datetime}${n.comment?`
Коммент: ${n.comment}`:``}`}),v(h.tgMessages,i),window.dispatchEvent(new CustomEvent(`mariko:tg-notify`)),window.dispatchEvent(new CustomEvent(`mariko:demo-updated`)),D(n,201)}if(r===`/api/admin/status`)return D({initialized:!!_(h.adminCreds,null),demo:!0});if(r===`/api/admin/setup`&&i===`POST`){if(_(h.adminCreds,null))return D({error:`Администратор уже создан`},403);let e=String(o.username??``).trim(),t=String(o.password??``);return e.length<3||t.length<4?D({error:`Логин от 3 символов, пароль от 4 символов`},400):(v(h.adminCreds,{username:e,password:t}),localStorage.setItem(h.admin,`demo-token`),D({token:`demo-token`,username:e},201))}if(r===`/api/admin/login`&&i===`POST`){let e=_(h.adminCreds,null);if(!e)return D({error:`Администратор ещё не создан`},403);let t=String(o.username??``).trim(),n=String(o.password??``);return t!==e.username||n!==e.password?D({error:`Неверный логин или пароль`},401):(localStorage.setItem(h.admin,`demo-token`),D({token:`demo-token`,username:e.username}))}if(r===`/api/admin/logout`&&i===`POST`)return localStorage.removeItem(h.admin),D({ok:!0});let s=r.match(/^\/api\/bookings\/([^/]+)$/);if(s&&i===`PATCH`){let e=decodeURIComponent(s[1]),t=String(o.status??``);return t===`confirmed`||t===`rejected`?(C(e,t),D(_(h.bookings,[]).find(t=>String(t.id)===e)??{ok:!0,id:e,status:t})):D({error:`Некорректный статус`},400)}return D(r===`/api/menu`&&i===`GET`?[]:{ok:!0,demo:!0})}},k=()=>{if(document.getElementById(`demo-tg-widget`))return;E();let e=x().filter(e=>e.status===`new`).length,t=!1,n=document.createElement(`div`);n.id=`demo-tg-widget`,n.className=`fixed right-4 bottom-4 z-[9999] flex flex-col items-end gap-2 font-sans`,n.innerHTML=`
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
      ${window.location.pathname.endsWith(`admin.html`)?`<button id="demo-reset-pw-btn" type="button" class="flex items-center gap-1.5 rounded-full bg-rose-700 px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-rose-600 active:scale-95"><span>Сброс пароля</span></button>`:`<a id="demo-admin-link" href="./admin.html" class="flex items-center gap-1.5 rounded-full bg-[#2a211d] px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-[#3d302a] active:scale-95"><span>Админка</span></a>`}
      <button id="demo-tg-toggle" type="button" class="relative flex items-center gap-2 rounded-full bg-[#2aabee] px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:brightness-110 active:scale-95">
        <span>TG Bot</span>
        <span id="demo-tg-badge" class="hidden rounded-full bg-red-500 px-1.5 py-0.5 text-[10px] font-bold leading-none text-white">0</span>
      </button>
    </div>
  `,document.body.appendChild(n);let r=document.getElementById(`demo-tg-panel`),i=document.getElementById(`demo-tg-messages`),a=document.getElementById(`demo-tg-badge`),o=document.getElementById(`demo-tg-toggle`),s=document.getElementById(`demo-tg-close`),c=document.getElementById(`demo-tg-reset`),l=()=>{e>0&&!t?(a.textContent=String(e),a.classList.remove(`hidden`)):a.classList.add(`hidden`)},u=()=>{let e=x();e.length===0?i.innerHTML=`<div class="rounded-xl bg-[#182533] p-3 text-center text-[#8fa2b7]">Пока пусто. Забронируй столик на сайте — заявка прилетит сюда.</div>`:(i.innerHTML=e.map(e=>`<div class="rounded-xl bg-[#182533] p-2.5 leading-relaxed">
          <div>${e.text.replaceAll(`&`,`&amp;`).replaceAll(`<`,`&lt;`).replaceAll(`>`,`&gt;`).replaceAll(`
`,`<br>`)}</div>
          ${e.bookingId&&e.status===`new`?`<div class="mt-2 grid grid-cols-2 gap-1.5">
                <button data-tg-action="confirmed" data-id="${e.bookingId}" class="rounded-lg bg-emerald-600 py-1.5 font-medium text-white hover:bg-emerald-500">Подтвердить</button>
                <button data-tg-action="rejected" data-id="${e.bookingId}" class="rounded-lg bg-rose-600 py-1.5 font-medium text-white hover:bg-rose-500">Отклонить</button>
              </div>`:e.status===`confirmed`?`<div class="mt-1.5 text-[11px] font-medium text-emerald-400">✓ Подтверждено (стол занят)</div>`:e.status===`rejected`?`<div class="mt-1.5 text-[11px] font-medium text-rose-400">✕ Отклонено</div>`:e.status===`reset_ask`?`<div class="mt-2 grid grid-cols-2 gap-1.5">
                      <button data-tg-reset="confirm" data-msg-id="${e.id}" class="rounded-lg bg-rose-600 py-1.5 font-medium text-white hover:bg-rose-500">Да, сбросить</button>
                      <button data-tg-reset="cancel" data-msg-id="${e.id}" class="rounded-lg bg-white/10 py-1.5 font-medium text-white hover:bg-white/20">Отмена</button>
                    </div>`:e.status===`reset_done`?`<div class="mt-1.5 text-[11px] font-medium text-emerald-400">✓ Пароль сброшен (можно задать новый)</div>`:e.status===`reset_cancelled`?`<div class="mt-1.5 text-[11px] font-medium text-[#8fa2b7]">✕ Сброс отменён</div>`:``}
          <div class="mt-1 text-right text-[10px] text-[#6c8094]">${e.time}</div>
        </div>`).join(``),i.scrollTop=i.scrollHeight)},d,f=()=>{d&&=(window.clearTimeout(d),void 0),t=!0,e=0,r.classList.remove(`hidden`,`tg-panel-closing`),u(),l()},p=()=>{r.classList.contains(`hidden`)||(t=!1,r.classList.add(`tg-panel-closing`),l(),d=window.setTimeout(()=>{r.classList.add(`hidden`),r.classList.remove(`tg-panel-closing`),d=void 0},180))};o.addEventListener(`click`,()=>{t?p():f()}),s.addEventListener(`click`,p),document.addEventListener(`click`,e=>{t&&(n.contains(e.target)||p())}),c.addEventListener(`click`,()=>{S(),e=0,u(),l()}),i.addEventListener(`click`,e=>{let t=e.target.closest(`button[data-tg-reset]`);if(t){let e=t.dataset.msgId,n=t.dataset.tgReset===`confirm`;e&&T(e,n);return}let n=e.target.closest(`button[data-tg-action]`);if(!n)return;let r=n.dataset.tgAction,i=n.dataset.id;i&&C(i,r)}),window.addEventListener(`mariko:tg-notify`,()=>{t||(e+=1),u(),l()}),window.addEventListener(`mariko:demo-updated`,()=>{u(),l()}),document.getElementById(`demo-reset-pw-btn`)?.addEventListener(`click`,()=>{w()}),window.addEventListener(`mariko:tg-open-reset`,f),u(),l()},A=`mariko_demo_banner_dismissed`,j=`../../index.html`;function M(){if(document.getElementById(`demo-info-banner`))return;let e=window.location.pathname.endsWith(`admin.html`),t=document.createElement(`div`);t.id=`demo-info-banner`,t.className=`relative z-40 flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 border-b border-amber-500/25 bg-amber-50/95 px-4 py-2 text-xs text-amber-950 backdrop-blur-sm dark:border-amber-400/20 dark:bg-[#2a2118]/95 dark:text-amber-100`,sessionStorage.getItem(A)===`1`&&t.classList.add(`hidden`),t.innerHTML=`
    <a
      href="${j}"
      class="inline-flex items-center gap-1 rounded-full border border-amber-700/25 bg-white/70 px-2.5 py-0.5 font-semibold text-amber-950 transition hover:bg-white dark:border-amber-300/25 dark:bg-white/10 dark:text-amber-100 dark:hover:bg-white/20"
    >
      ← К портфолио
    </a>
    <span class="inline-flex items-center gap-1.5 font-semibold">
      <span class="h-2 w-2 rounded-full bg-amber-500"></span>
      Демо-режим
    </span>
    <span class="opacity-85">
      ${e?`Все изменения столов, меню и пароля сохраняются только в вашем браузере.`:`Заявки на бронь и уведомления имитируются локально в браузере (без реального сервера).`}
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
  `,document.body.prepend(t);let n=document.createElement(`div`);n.id=`demo-info-modal`,n.className=`fixed inset-0 z-[120] hidden items-center justify-center bg-black/55 p-4 backdrop-blur-xs`,n.innerHTML=`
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
  `,document.body.appendChild(n);let r,i=()=>{r&&=(window.clearTimeout(r),void 0),n.classList.remove(`hidden`,`modal-closing`),n.classList.add(`flex`,`modal-open`)},a=()=>{n.classList.contains(`hidden`)||(n.classList.remove(`modal-open`),n.classList.add(`modal-closing`),r=window.setTimeout(()=>{n.classList.add(`hidden`),n.classList.remove(`flex`,`modal-closing`),r=void 0},180))};document.getElementById(`demo-how-it-works-btn`)?.addEventListener(`click`,i),document.getElementById(`demo-info-modal-close`)?.addEventListener(`click`,a),document.getElementById(`demo-info-modal-ok`)?.addEventListener(`click`,a),n.addEventListener(`click`,e=>{e.target===n&&a()}),document.getElementById(`demo-banner-close`)?.addEventListener(`click`,()=>{t.classList.add(`hidden`),sessionStorage.setItem(A,`1`)})}export{c as a,s as c,t as d,i as f,m as i,l,r as m,k as n,u as o,n as p,O as r,d as s,M as t,a as u};
//# sourceMappingURL=demoBanner-C6IJJGYl.js.map