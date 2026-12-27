"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.db = void 0;
const node_fs_1 = __importDefault(require("node:fs"));
const node_path_1 = __importDefault(require("node:path"));
const better_sqlite3_1 = __importDefault(require("better-sqlite3"));
const dataDir = node_path_1.default.resolve(process.cwd(), 'data');
if (!node_fs_1.default.existsSync(dataDir)) {
    node_fs_1.default.mkdirSync(dataDir, { recursive: true });
}
exports.db = new better_sqlite3_1.default(node_path_1.default.join(dataDir, 'mariko.db'));
exports.db.pragma('journal_mode = WAL');
exports.db.exec(`
  CREATE TABLE IF NOT EXISTS admins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    passwordHash TEXT NOT NULL,
    createdAt INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS admin_sessions (
    token TEXT PRIMARY KEY,
    adminId INTEGER NOT NULL,
    expiresAt INTEGER NOT NULL,
    createdAt INTEGER NOT NULL,
    FOREIGN KEY (adminId) REFERENCES admins(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS dishes (
    id TEXT PRIMARY KEY,
    categoryId TEXT NOT NULL,
    title TEXT NOT NULL,
    price INTEGER NOT NULL,
    description TEXT NOT NULL,
    tag TEXT,
    featured INTEGER DEFAULT 0,
    story TEXT
  );

  CREATE TABLE IF NOT EXISTS tables_map (
    id INTEGER PRIMARY KEY,
    label TEXT NOT NULL,
    seats INTEGER NOT NULL,
    zone TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'free',
    shape TEXT NOT NULL,
    x INTEGER NOT NULL,
    y INTEGER NOT NULL,
    w INTEGER NOT NULL,
    h INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS bookings (
    id TEXT PRIMARY KEY,
    tableId INTEGER NOT NULL,
    tableLabel TEXT NOT NULL,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    guests INTEGER NOT NULL,
    datetime TEXT NOT NULL,
    comment TEXT,
    ip TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'new',
    createdAt INTEGER NOT NULL
  );
`);
const tablesCount = exports.db.prepare('SELECT COUNT(*) as cnt FROM tables_map').get();
if (tablesCount.cnt === 0) {
    const occupiedIds = new Set([2, 5, 8, 12, 14, 17, 21, 24, 27, 29]);
    const insertTable = exports.db.prepare(`
    INSERT INTO tables_map (id, label, seats, zone, status, shape, x, y, w, h)
    VALUES (@id, @label, @seats, @zone, @status, @shape, @x, @y, @w, @h)
  `);
    const make = (id, seats, zone, shape, x, y, w, h) => ({
        id,
        label: `№${id}`,
        seats,
        zone,
        shape,
        status: occupiedIds.has(id) ? 'occupied' : 'free',
        x,
        y,
        w,
        h,
    });
    const seedTables = [
        make(1, 2, 'window', 'round', 70, 145, 44, 44),
        make(2, 2, 'window', 'round', 70, 210, 44, 44),
        make(3, 4, 'window', 'round', 70, 280, 52, 52),
        make(4, 4, 'window', 'round', 70, 355, 52, 52),
        make(5, 2, 'window', 'round', 70, 430, 44, 44),
        make(6, 2, 'window', 'round', 265, 480, 44, 44),
        make(7, 2, 'window', 'round', 340, 480, 44, 44),
        make(8, 4, 'window', 'round', 425, 480, 52, 52),
        make(9, 4, 'window', 'round', 515, 480, 52, 52),
        make(10, 2, 'window', 'round', 600, 480, 44, 44),
        make(11, 4, 'center', 'rect', 220, 165, 76, 46),
        make(12, 4, 'center', 'rect', 330, 165, 76, 46),
        make(13, 6, 'center', 'rect', 445, 165, 96, 46),
        make(14, 4, 'center', 'rect', 220, 250, 76, 46),
        make(15, 4, 'center', 'rect', 330, 250, 76, 46),
        make(16, 6, 'center', 'rect', 445, 250, 96, 46),
        make(17, 4, 'center', 'rect', 220, 335, 76, 46),
        make(18, 4, 'center', 'rect', 330, 335, 76, 46),
        make(19, 6, 'center', 'rect', 445, 335, 96, 46),
        make(20, 4, 'center', 'round', 575, 250, 52, 52),
        make(21, 6, 'vip', 'booth', 715, 175, 92, 54),
        make(22, 6, 'vip', 'booth', 715, 260, 92, 54),
        make(23, 8, 'vip', 'booth', 715, 345, 108, 58),
        make(24, 4, 'vip', 'round', 845, 175, 50, 50),
        make(25, 4, 'vip', 'round', 845, 260, 50, 50),
        make(26, 6, 'vip', 'booth', 715, 435, 96, 52),
        make(27, 4, 'vip', 'rect', 835, 435, 64, 48),
        make(28, 2, 'vip', 'round', 605, 165, 44, 44),
        make(29, 2, 'vip', 'round', 605, 335, 44, 44),
        make(30, 6, 'vip', 'rect', 845, 345, 58, 58),
    ];
    const tx = exports.db.transaction((rows) => {
        for (const row of rows)
            insertTable.run(row);
    });
    tx(seedTables);
}
// Миграция: добавляем поле note (комментарий к столу), если его ещё нет
const tableCols = exports.db.prepare('PRAGMA table_info(tables_map)').all();
if (!tableCols.some((c) => c.name === 'note')) {
    exports.db.exec("ALTER TABLE tables_map ADD COLUMN note TEXT DEFAULT ''");
}
// Подписчики Telegram-бота (авторизованные по логину и паролю из таблицы admins)
exports.db.exec(`
  CREATE TABLE IF NOT EXISTS tg_subscribers (
    chatId TEXT PRIMARY KEY,
    adminId INTEGER NOT NULL,
    createdAt INTEGER NOT NULL,
    FOREIGN KEY (adminId) REFERENCES admins(id) ON DELETE CASCADE
  );
`);
// Миграция: добавляем поле image (URL фото блюда), если его ещё нет
const dishCols = exports.db.prepare('PRAGMA table_info(dishes)').all();
if (!dishCols.some((c) => c.name === 'image')) {
    exports.db.exec("ALTER TABLE dishes ADD COLUMN image TEXT DEFAULT ''");
}
//# sourceMappingURL=db.js.map