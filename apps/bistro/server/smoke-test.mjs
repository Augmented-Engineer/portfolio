const BASE = process.env.API_URL || 'http://localhost:3001';

let passed = 0;
let failed = 0;

async function test(name, fn) {
  try {
    await fn();
    console.log(`✅ PASS: ${name}`);
    passed++;
  } catch (err) {
    console.error(`❌ FAIL: ${name}\n   -> ${err.message}`);
    failed++;
  }
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

async function req(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, options);
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    // not json
  }
  return { status: res.status, headers: res.headers, json, text };
}

console.log(`Запуск тестов против ${BASE}\n`);

// 1. Health & Security Headers
await test('Healthcheck и заголовки безопасности', async () => {
  const r = await req('/api/health');
  assert(r.status === 200 && r.json?.ok === true, `Ожидали 200 ok, получили ${r.status}`);
  assert(r.headers.get('x-content-type-options') === 'nosniff', 'Нет X-Content-Type-Options: nosniff');
  assert(r.headers.get('x-frame-options') === 'DENY', 'Нет X-Frame-Options: DENY');
});

// 2. Закрытые админ-эндпоинты без токена
await test('Защита админских эндпоинтов без токена (401)', async () => {
  const endpoints = [
    ['GET', '/api/bookings'],
    ['POST', '/api/menu'],
    ['DELETE', '/api/menu/nonexistent'],
    ['PATCH', '/api/tables/1'],
  ];
  for (const [method, path] of endpoints) {
    const r = await req(path, { method, headers: { 'Content-Type': 'application/json' }, body: method === 'GET' ? undefined : '{}' });
    assert(r.status === 401, `${method} ${path} вернул ${r.status} вместо 401`);
  }
});

// 3. Поддельный Bearer токен
await test('Отклонение поддельного токена (401)', async () => {
  const r = await req('/api/bookings', {
    headers: { Authorization: 'Bearer fake_token_123456' },
  });
  assert(r.status === 401, `Ожидали 401, получили ${r.status}`);
});

// 4. Повторный setup закрыт (если админ уже создан)
await test('Повторный /api/admin/setup заблокирован (403)', async () => {
  const st = await req('/api/admin/status');
  if (!st.json?.initialized) {
    console.log('   (пропуск: админ ещё не создан)');
    return;
  }
  const r = await req('/api/admin/setup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'hacker', password: 'password123' }),
  });
  assert(r.status === 403, `Ожидали 403, получили ${r.status}`);
});

// 5. Битый JSON не роняет сервер
await test('Битый JSON возвращает 400, сервер жив', async () => {
  const r = await req('/api/bookings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{broken json,,,',
  });
  assert(r.status === 400, `Ожидали 400, получили ${r.status}`);
});

// 6. Слишком большой payload (> 100kb)
await test('Защита от переполнения тела запроса (> 100kb -> 413)', async () => {
  const big = 'A'.repeat(150 * 1024);
  const r = await req('/api/bookings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: big }),
  });
  assert(r.status === 413, `Ожидали 413, получили ${r.status}`);
});

// 7. Валидация брони: несуществующий стол и плохие данные
await test('Отклонение некорректной брони (несуществующий стол / кривые поля)', async () => {
  const bad1 = await req('/api/bookings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ tableId: 9999, name: 'Тест', phone: '+79991112233', guests: 2, datetime: '2026-12-31 19:00' }),
  });
  assert(bad1.status === 404, `Несуществующий стол: ожидали 404, получили ${bad1.status}`);

  const bad2 = await req('/api/bookings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ tableId: 1, name: 'А', phone: '123', guests: 0, datetime: '' }),
  });
  assert(bad2.status === 400, `Кривые поля: ожидали 400, получили ${bad2.status}`);
});

// 8. Проверка бага: бронь на уже занятый стол
await test('Запрет бронирования уже занятого стола (409/400)', async () => {
  const tablesRes = await req('/api/tables');
  const occupied = (tablesRes.json || []).find((t) => t.status === 'occupied');
  if (!occupied) {
    console.log('   (пропуск: нет занятых столов)');
    return;
  }
  const r = await req('/api/bookings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      tableId: occupied.id,
      name: 'Тест Занятого',
      phone: '+79990001122',
      guests: 2,
      datetime: '2026-12-31 20:00',
    }),
  });
  assert(r.status === 400 || r.status === 409, `БАГ: удалось забронировать занятый стол №${occupied.id} (статус ${r.status})`);
});

// 9. Проверка бага: дробное количество гостей
await test('Запрет дробного количества гостей (guests: 2.5)', async () => {
  const tablesRes = await req('/api/tables');
  const free = (tablesRes.json || []).find((t) => t.status === 'free');
  if (!free) return;
  const r = await req('/api/bookings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      tableId: free.id,
      name: 'Тест Дроби',
      phone: '+79990001123',
      guests: 2.5,
      datetime: '2026-12-31 20:00',
    }),
  });
  assert(r.status === 400, `БАГ: сервер принял guests=2.5 (статус ${r.status})`);
});

// 10. SQL-инъекция в логин
await test('SQL-инъекция в /api/admin/login не проходит', async () => {
  const r = await req('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: "' OR '1'='1", password: "' OR '1'='1" }),
  });
  assert(r.status === 401 || r.status === 429, `Ожидали 401/429, получили ${r.status}`);
});

console.log(`\nИтого: ${passed} пройдено, ${failed} провалено.`);
if (failed > 0) process.exit(1);
