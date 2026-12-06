import { not_found } from "../../core/errors/application_error.js";
import { db } from "../../infrastructure/database/database_client.js";
import type { CategoryRow, OrderRow, ProductRow } from "../types/rows.js";

export function get_category(id: number): CategoryRow {
  const row = db.prepare("SELECT * FROM categories WHERE id = ?").get(id) as CategoryRow | undefined;
  if (!row) throw not_found("Station not found.");
  return row;
}

export function get_product(id: number): ProductRow {
  const row = db.prepare("SELECT id, category_id, name, description, unit, price_minor, active, image_type, image_version, created_at, updated_at FROM products WHERE id = ?").get(id) as ProductRow | undefined;
  if (!row) throw not_found("Product not found.");
  return row;
}

export function get_order(id: number): OrderRow {
  const row = db.prepare("SELECT * FROM orders WHERE id = ?").get(id) as OrderRow | undefined;
  if (!row) throw not_found("Order not found.");
  return row;
}
