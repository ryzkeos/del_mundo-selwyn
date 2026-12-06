import { randomBytes } from "node:crypto";
import { conflict, invalid, not_found } from "../../core/errors/application_error.js";
import { db } from "../../infrastructure/database/database_client.js";
import { MAX_LINE_QUANTITY, MAX_ORDER_LINES, ORDER_TOKEN_ALPHABET } from "../../shared/constants/domain.js";
import type { OrderItemRow, OrderRow, ProductRow, SessionUser, TaskRow } from "../../shared/types/rows.js";
import { get_order } from "../../shared/utils/lookups.js";
import { now_iso, pad_number, today_key } from "../../shared/utils/time_utils.js";
import { get_line, refresh_if_changed } from "../stations/queue_registry.js";
import { drop_order_tasks, task_eta } from "../stations/station_service.js";

export interface OrderInput {
  customer_name: string;
  contact_number: string;
  address: string;
  notes: string | null;
  items: { product_id: number; quantity: number }[];
}

const make_token = () => Array.from(randomBytes(10), (byte) => ORDER_TOKEN_ALPHABET[byte % ORDER_TOKEN_ALPHABET.length]).join("");

export function order_view(order: OrderRow) {
  const items = db.prepare("SELECT * FROM order_items WHERE order_id = ? ORDER BY id").all(order.id) as OrderItemRow[];
  const tasks = db.prepare("SELECT t.*, c.name AS station_name FROM station_tasks t JOIN categories c ON c.id = t.category_id WHERE t.order_id = ? ORDER BY c.sort_order, c.name").all(order.id) as (TaskRow & { station_name: string })[];
  const ahead_orders = order.status === "preparing" ? (db.prepare("SELECT COUNT(*) AS c FROM orders WHERE business_date = ? AND status = 'preparing' AND id < ?").get(order.business_date, order.id) as { c: number }).c : 0;
  const task_views = tasks.map((task) => ({ station: task.station_name, status: task.status, ...task_eta(task) }));
  const eta = order.status === "preparing" ? Math.max(...task_views.map((task) => task.eta_minutes), 1) : 0;
  return {
    id: order.id,
    number: order.number,
    token: order.token,
    customer_name: order.customer_name,
    contact_number: order.contact_number,
    address: order.address,
    notes: order.notes,
    status: order.status,
    total_minor: order.total_minor,
    created_at: order.created_at,
    ready_at: order.ready_at,
    claimed_at: order.claimed_at,
    cancelled_at: order.cancelled_at,
    ahead_orders,
    eta_minutes: eta,
    tasks: task_views,
    items: items.map((item) => ({ product_id: item.product_id, name: item.product_name, unit: item.unit, price_minor: item.price_minor, quantity: item.quantity, line_total_minor: item.line_total_minor })),
  };
}

export function place_order(input: OrderInput) {
  const merged = new Map<number, number>();
  for (const item of input.items) merged.set(item.product_id, (merged.get(item.product_id) ?? 0) + item.quantity);
  if (merged.size === 0) throw invalid("Your order is empty.", { items: "Add at least one product." });
  if (merged.size > MAX_ORDER_LINES) throw invalid("Your order has too many products.", { items: `Use ${MAX_ORDER_LINES} products or fewer.` });
  refresh_if_changed();

  const created_tasks: { id: number; category_id: number }[] = [];
  const order_id = db.transaction(() => {
    const lines: { product: ProductRow; quantity: number }[] = [];
    for (const [product_id, quantity] of merged) {
      if (quantity > MAX_LINE_QUANTITY) throw invalid("Some items need attention.", { items: `Order ${MAX_LINE_QUANTITY} or fewer of one product.` });
      const product = db.prepare("SELECT id, category_id, name, description, unit, price_minor, active, image_type, image_version, created_at, updated_at FROM products WHERE id = ?").get(product_id) as ProductRow | undefined;
      const station = product ? (db.prepare("SELECT active FROM categories WHERE id = ?").get(product.category_id) as { active: number } | undefined) : undefined;
      if (!product || !product.active || !station?.active) throw conflict("A product in your order is no longer available. Remove it and try again.");
      lines.push({ product, quantity });
    }
    const total = lines.reduce((sum, line) => sum + line.product.price_minor * line.quantity, 0);
    const business_date = today_key();
    const next = db.prepare("SELECT COALESCE(MAX(seq), 0) + 1 AS value FROM orders WHERE business_date = ?").get(business_date) as { value: number };
    const number = `T-${pad_number(next.value, 3)}`;
    const now = now_iso();
    const result = db
      .prepare("INSERT INTO orders (business_date, seq, number, token, customer_name, contact_number, address, notes, status, total_minor, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'preparing', ?, ?)")
      .run(business_date, next.value, number, make_token(), input.customer_name, input.contact_number, input.address, input.notes, total, now);
    const id = Number(result.lastInsertRowid);
    for (const line of lines) {
      db.prepare("INSERT INTO order_items (order_id, product_id, category_id, product_name, unit, price_minor, quantity, line_total_minor) VALUES (?, ?, ?, ?, ?, ?, ?, ?)").run(id, line.product.id, line.product.category_id, line.product.name, line.product.unit, line.product.price_minor, line.quantity, line.product.price_minor * line.quantity);
    }
    for (const category_id of new Set(lines.map((line) => line.product.category_id))) {
      const task = db.prepare("INSERT INTO station_tasks (order_id, category_id, status, created_at) VALUES (?, ?, 'waiting', ?)").run(id, category_id, now);
      created_tasks.push({ id: Number(task.lastInsertRowid), category_id });
    }
    return id;
  })();
  for (const task of created_tasks) get_line(task.category_id).enqueue(task.id);
  return order_view(get_order(order_id));
}

export function order_by_token(token: string): OrderRow {
  const row = db.prepare("SELECT * FROM orders WHERE token = ?").get(token) as OrderRow | undefined;
  if (!row) throw not_found("This order was not found.");
  return row;
}

export function cancel_order(order: OrderRow) {
  if (order.status !== "preparing") throw conflict("Only an order that is still being prepared can be cancelled.");
  db.transaction(() => {
    drop_order_tasks(order);
    db.prepare("UPDATE orders SET status = 'cancelled', cancelled_at = ? WHERE id = ?").run(now_iso(), order.id);
  })();
  return order_view(get_order(order.id));
}

export function claim_order(order: OrderRow, user: SessionUser) {
  if (order.status !== "ready") throw conflict(order.status === "claimed" ? "This order was already claimed." : "This order is not on the dock yet.");
  db.prepare("UPDATE orders SET status = 'claimed', claimed_at = ?, claimed_by_user_id = ? WHERE id = ?").run(now_iso(), user.id, order.id);
  return order_view(get_order(order.id));
}

export function dock_orders() {
  const rows = db.prepare("SELECT * FROM orders WHERE status = 'ready' ORDER BY ready_at, id").all() as OrderRow[];
  return rows.map(order_view);
}

export function close_old_days(): void {
  const old = db.prepare("SELECT * FROM orders WHERE business_date < ? AND status IN ('preparing','ready')").all(today_key()) as OrderRow[];
  if (old.length === 0) return;
  db.transaction(() => {
    for (const order of old) {
      db.prepare("UPDATE station_tasks SET status = 'cancelled' WHERE order_id = ? AND status IN ('waiting','preparing')").run(order.id);
      db.prepare("UPDATE orders SET status = 'cancelled', cancelled_at = ? WHERE id = ?").run(now_iso(), order.id);
    }
  })();
}
