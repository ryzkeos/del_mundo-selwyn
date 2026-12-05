import { query_all, query_one, run, with_transaction } from "../../infrastructure/database/database_connection";
import { bad_request, conflict, not_found } from "../../core/errors/application_error";

export interface CategoryInput { name: string; description: string | null; sort_order: number; is_active: boolean }
export interface ProductInput { category_id: number; name: string; description: string | null; unit: string; price_cents: number; low_stock_level: number; is_active: boolean }

const PRODUCT_COLUMNS = `p.id, p.category_id, c.name AS category_name, p.position, p.name, p.description, p.unit, p.price_cents, p.stock,
  p.low_stock_level, p.is_active, p.image_updated_at AS image_version, p.updated_at`;

export function list_categories(scope_all: boolean) {
  return query_all(
    `SELECT c.id, c.name, c.description, c.sort_order, c.is_active,
       (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id ${scope_all ? "" : "AND p.is_active = 1"}) AS product_count,
       (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id AND p.is_active = 1 AND p.stock > 0) AS in_stock_count
     FROM categories c ${scope_all ? "" : "WHERE c.is_active = 1"} ORDER BY c.sort_order, c.name`,
  );
}

export function create_category(input: CategoryInput): number {
  return run("INSERT INTO categories (name, description, sort_order, is_active) VALUES (?,?,?,?)", input.name, input.description, input.sort_order, input.is_active ? 1 : 0).id;
}

export function update_category(id: number, input: Partial<CategoryInput>) {
  const current = query_one<{ name: string; description: string | null; sort_order: number; is_active: number }>("SELECT name, description, sort_order, is_active FROM categories WHERE id = ?", id);
  if (!current) throw not_found("Category");
  run(
    "UPDATE categories SET name = ?, description = ?, sort_order = ?, is_active = ? WHERE id = ?",
    input.name ?? current.name,
    input.description === undefined ? current.description : input.description,
    input.sort_order ?? current.sort_order,
    input.is_active === undefined ? current.is_active : input.is_active ? 1 : 0,
    id,
  );
}

export function delete_category(id: number) {
  if (!query_one("SELECT id FROM categories WHERE id = ?", id)) throw not_found("Category");
  if (query_one("SELECT id FROM products WHERE category_id = ? LIMIT 1", id)) throw conflict("This category still has products. Move or remove them first", "category_in_use");
  run("DELETE FROM categories WHERE id = ?", id);
}

export function list_products(filters: { category_id: number | null; q: string | null; scope_all: boolean }) {
  const where: string[] = [];
  const params: (string | number)[] = [];
  if (!filters.scope_all) where.push("p.is_active = 1 AND c.is_active = 1");
  if (filters.category_id) { where.push("p.category_id = ?"); params.push(filters.category_id); }
  if (filters.q) { where.push("(p.name LIKE ? OR p.description LIKE ? OR c.name LIKE ?)"); params.push(...Array(3).fill(`%${filters.q}%`)); }
  const clause = where.length ? `WHERE ${where.join(" AND ")}` : "";
  return query_all(`SELECT ${PRODUCT_COLUMNS} FROM products p JOIN categories c ON c.id = p.category_id ${clause} ORDER BY c.sort_order, c.name, p.position, p.id`, ...params);
}

export function get_product(id: number) {
  const product = query_one(`SELECT ${PRODUCT_COLUMNS} FROM products p JOIN categories c ON c.id = p.category_id WHERE p.id = ?`, id);
  if (!product) throw not_found("Product");
  return product;
}

function ensure_category(id: number) {
  if (!query_one("SELECT id FROM categories WHERE id = ?", id)) throw bad_request("Category Not Found", { category_id: "Choose A Valid Category" });
}

export function create_product(input: ProductInput, stock: number, user_id: number): number {
  ensure_category(input.category_id);
  return with_transaction(() => {
    const position = (query_one<{ n: number | null }>("SELECT MAX(position) n FROM products WHERE category_id = ?", input.category_id)?.n ?? -1) + 1;
    const id = run(
      "INSERT INTO products (category_id, position, name, description, unit, price_cents, stock, low_stock_level, is_active) VALUES (?,?,?,?,?,?,?,?,?)",
      input.category_id, position, input.name, input.description, input.unit, input.price_cents, stock, input.low_stock_level, input.is_active ? 1 : 0,
    ).id;
    if (stock > 0) run("INSERT INTO stock_movements (product_id, change, stock_after, reason, note, user_id) VALUES (?,?,?,?,?,?)", id, stock, stock, "replenish", "Opening stock", user_id);
    return id;
  });
}

export function update_product(id: number, input: Partial<ProductInput>) {
  const current = query_one<{ category_id: number; name: string; description: string | null; unit: string; price_cents: number; low_stock_level: number; is_active: number }>(
    "SELECT category_id, name, description, unit, price_cents, low_stock_level, is_active FROM products WHERE id = ?", id,
  );
  if (!current) throw not_found("Product");
  const category_id = input.category_id ?? current.category_id;
  if (category_id !== current.category_id) ensure_category(category_id);
  with_transaction(() => {
    let position: number | null = null;
    if (category_id !== current.category_id) position = (query_one<{ n: number | null }>("SELECT MAX(position) n FROM products WHERE category_id = ?", category_id)?.n ?? -1) + 1;
    run(
      `UPDATE products SET category_id = ?, position = COALESCE(?, position), name = ?, description = ?, unit = ?, price_cents = ?, low_stock_level = ?, is_active = ?, updated_at = ? WHERE id = ?`,
      category_id, position, input.name ?? current.name, input.description === undefined ? current.description : input.description, input.unit ?? current.unit,
      input.price_cents ?? current.price_cents, input.low_stock_level ?? current.low_stock_level, input.is_active === undefined ? current.is_active : input.is_active ? 1 : 0, new Date().toISOString(), id,
    );
  });
}

export function change_stock(id: number, mode: "add" | "set", quantity: number, note: string | null, user_id: number) {
  return with_transaction(() => {
    const product = query_one<{ stock: number }>("SELECT stock FROM products WHERE id = ?", id);
    if (!product) throw not_found("Product");
    const next = mode === "add" ? product.stock + quantity : quantity;
    if (next < 0) throw bad_request("Stock cannot be negative", { quantity: "Stock cannot be negative" });
    run("UPDATE products SET stock = ?, updated_at = ? WHERE id = ?", next, new Date().toISOString(), id);
    run("INSERT INTO stock_movements (product_id, change, stock_after, reason, note, user_id) VALUES (?,?,?,?,?,?)", id, next - product.stock, next, mode === "add" ? "replenish" : "adjust", note, user_id);
    return next;
  });
}

export function list_movements(id: number) {
  if (!query_one("SELECT id FROM products WHERE id = ?", id)) throw not_found("Product");
  return query_all(
    `SELECT m.id, m.change, m.stock_after, m.reason, m.note, m.created_at, u.full_name AS user_name FROM stock_movements m LEFT JOIN users u ON u.id = m.user_id WHERE m.product_id = ? ORDER BY m.id DESC LIMIT 30`,
    id,
  );
}
