export const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin','staff')),
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id),
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  active INTEGER NOT NULL DEFAULT 1,
  staff_user_id INTEGER REFERENCES users(id),
  created_at TEXT NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS station_one_staff ON categories (staff_user_id) WHERE staff_user_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  category_id INTEGER NOT NULL REFERENCES categories(id),
  name TEXT NOT NULL,
  description TEXT,
  unit TEXT NOT NULL,
  price_minor INTEGER NOT NULL CHECK (price_minor >= 0),
  active INTEGER NOT NULL DEFAULT 1,
  image_data BLOB,
  image_type TEXT,
  image_version INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE (category_id, name, unit)
);

CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  business_date TEXT NOT NULL,
  seq INTEGER NOT NULL,
  number TEXT NOT NULL,
  token TEXT NOT NULL UNIQUE,
  customer_name TEXT NOT NULL,
  contact_number TEXT NOT NULL,
  address TEXT NOT NULL,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'preparing' CHECK (status IN ('preparing','ready','claimed','cancelled')),
  total_minor INTEGER NOT NULL,
  created_at TEXT NOT NULL,
  ready_at TEXT,
  claimed_at TEXT,
  cancelled_at TEXT,
  claimed_by_user_id INTEGER REFERENCES users(id),
  UNIQUE (business_date, seq),
  UNIQUE (business_date, number)
);
CREATE INDEX IF NOT EXISTS order_lookup ON orders (business_date, status);

CREATE TABLE IF NOT EXISTS order_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER NOT NULL REFERENCES orders(id),
  product_id INTEGER NOT NULL REFERENCES products(id),
  category_id INTEGER NOT NULL REFERENCES categories(id),
  product_name TEXT NOT NULL,
  unit TEXT NOT NULL,
  price_minor INTEGER NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  line_total_minor INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS item_by_order ON order_items (order_id);

CREATE TABLE IF NOT EXISTS station_tasks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER NOT NULL REFERENCES orders(id),
  category_id INTEGER NOT NULL REFERENCES categories(id),
  status TEXT NOT NULL DEFAULT 'waiting' CHECK (status IN ('waiting','preparing','done','cancelled')),
  created_at TEXT NOT NULL,
  started_at TEXT,
  done_at TEXT,
  prepared_by_user_id INTEGER REFERENCES users(id),
  UNIQUE (order_id, category_id)
);
CREATE INDEX IF NOT EXISTS task_lookup ON station_tasks (category_id, status);
CREATE UNIQUE INDEX IF NOT EXISTS station_one_preparing ON station_tasks (category_id) WHERE status = 'preparing';
`;
