import { conflict, forbidden, not_found } from "../../core/errors/application_error.js";
import { db } from "../../infrastructure/database/database_client.js";
import { DEFAULT_TASK_MINUTES } from "../../shared/constants/domain.js";
import type { CategoryRow, OrderItemRow, OrderRow, SessionUser, TaskRow } from "../../shared/types/rows.js";
import { get_category } from "../../shared/utils/lookups.js";
import { now_iso, today_key } from "../../shared/utils/time_utils.js";
import { get_line, refresh_if_changed } from "./queue_registry.js";

export function get_task(id: number): TaskRow {
  const row = db.prepare("SELECT * FROM station_tasks WHERE id = ?").get(id) as TaskRow | undefined;
  if (!row) throw not_found("Task not found.");
  return row;
}

export function preparing_task(category_id: number): TaskRow | undefined {
  return db.prepare("SELECT * FROM station_tasks WHERE category_id = ? AND status = 'preparing'").get(category_id) as TaskRow | undefined;
}

export function average_task_minutes(category_id: number): number {
  const row = db
    .prepare(
      `SELECT AVG((julianday(done_at) - julianday(started_at)) * 1440) AS minutes FROM (
         SELECT done_at, started_at FROM station_tasks WHERE category_id = ? AND status = 'done' AND started_at IS NOT NULL AND done_at IS NOT NULL ORDER BY id DESC LIMIT 20)`,
    )
    .get(category_id) as { minutes: number | null };
  if (row.minutes === null || row.minutes < 0.2) return DEFAULT_TASK_MINUTES;
  return Math.min(row.minutes, 30);
}

export function task_items(task: TaskRow): OrderItemRow[] {
  return db.prepare("SELECT * FROM order_items WHERE order_id = ? AND category_id = ? ORDER BY id").all(task.order_id, task.category_id) as OrderItemRow[];
}

export function task_eta(task: TaskRow): { ahead: number; eta_minutes: number } {
  if (task.status === "done" || task.status === "cancelled") return { ahead: 0, eta_minutes: 0 };
  const avg = average_task_minutes(task.category_id);
  if (task.status === "preparing") return { ahead: 0, eta_minutes: Math.max(Math.ceil(avg / 2), 1) };
  const ahead = Math.max(get_line(task.category_id).index_of((id) => id === task.id), 0);
  const busy = preparing_task(task.category_id) ? 1 : 0;
  return { ahead, eta_minutes: Math.max(Math.ceil((ahead + busy + 1) * avg), 1) };
}

export function assert_station_access(user: SessionUser, category: CategoryRow): void {
  if (user.role === "admin") return;
  if (user.role === "staff" && category.staff_user_id === user.id) return;
  throw forbidden("This station is not assigned to you.");
}

function task_card(task: TaskRow, include_names: boolean) {
  const order = db.prepare("SELECT number, customer_name, created_at FROM orders WHERE id = ?").get(task.order_id) as { number: string; customer_name: string; created_at: string };
  return {
    id: task.id,
    order_id: task.order_id,
    number: order.number,
    customer_name: include_names ? order.customer_name : undefined,
    created_at: order.created_at,
    status: task.status,
    started_at: task.started_at,
    items: include_names ? task_items(task).map((item) => ({ name: item.product_name, unit: item.unit, quantity: item.quantity })) : undefined,
  };
}

export function station_state(category: CategoryRow, include_names: boolean) {
  refresh_if_changed();
  const date = today_key();
  const staff = category.staff_user_id ? (db.prepare("SELECT id, name FROM users WHERE id = ?").get(category.staff_user_id) as { id: number; name: string } | undefined) ?? null : null;
  const current = preparing_task(category.id);
  const waiting = get_line(category.id).to_array().map((id) => task_card(get_task(id), include_names));
  const recent_done = db
    .prepare(
      `SELECT t.id FROM station_tasks t JOIN orders o ON o.id = t.order_id
       WHERE t.category_id = ? AND t.status = 'done' AND o.business_date = ? ORDER BY t.done_at DESC LIMIT 3`,
    )
    .all(category.id, date) as { id: number }[];
  const stats = db
    .prepare("SELECT COUNT(*) AS done_count FROM station_tasks t JOIN orders o ON o.id = t.order_id WHERE t.category_id = ? AND t.status = 'done' AND o.business_date = ?")
    .get(category.id, date) as { done_count: number };
  return {
    id: category.id,
    name: category.name,
    active: Boolean(category.active),
    staff,
    now_preparing: current ? task_card(current, include_names) : null,
    waiting,
    recent_done: recent_done.map((row) => task_card(get_task(row.id), include_names)).reverse(),
    done_count: stats.done_count,
    avg_task_minutes: Math.round(average_task_minutes(category.id) * 10) / 10,
  };
}

export function list_stations(user: SessionUser | null, include_names: boolean) {
  const rows = db.prepare("SELECT * FROM categories WHERE active = 1 ORDER BY sort_order, name").all() as CategoryRow[];
  const visible = user && user.role === "staff" ? rows.filter((row) => row.staff_user_id === user.id) : rows;
  return visible.map((row) => station_state(row, include_names));
}

export function prepare_next(category_id: number, user: SessionUser) {
  refresh_if_changed();
  const category = get_category(category_id);
  assert_station_access(user, category);
  if (preparing_task(category_id)) throw conflict("Finish the order being prepared first.");
  const task_id = get_line(category_id).dequeue();
  if (task_id === undefined) throw conflict("Nobody is waiting at this station.");
  db.prepare("UPDATE station_tasks SET status = 'preparing', started_at = ?, prepared_by_user_id = ? WHERE id = ?").run(now_iso(), user.id, task_id);
  return task_card(get_task(task_id), true);
}

export function finish_task(category_id: number, user: SessionUser) {
  const category = get_category(category_id);
  assert_station_access(user, category);
  const task = preparing_task(category_id);
  if (!task) throw conflict("No order is being prepared at this station.");
  const now = now_iso();
  db.transaction(() => {
    db.prepare("UPDATE station_tasks SET status = 'done', done_at = ? WHERE id = ?").run(now, task.id);
    const open = db.prepare("SELECT COUNT(*) AS c FROM station_tasks WHERE order_id = ? AND status IN ('waiting','preparing')").get(task.order_id) as { c: number };
    if (open.c === 0) db.prepare("UPDATE orders SET status = 'ready', ready_at = ? WHERE id = ? AND status = 'preparing'").run(now, task.order_id);
  })();
  return task_card(get_task(task.id), true);
}

export function drop_order_tasks(order: OrderRow): void {
  refresh_if_changed();
  const tasks = db.prepare("SELECT * FROM station_tasks WHERE order_id = ? AND status IN ('waiting','preparing')").all(order.id) as TaskRow[];
  for (const task of tasks) if (task.status === "waiting") get_line(task.category_id).remove((id) => id === task.id);
  db.prepare("UPDATE station_tasks SET status = 'cancelled' WHERE order_id = ? AND status IN ('waiting','preparing')").run(order.id);
}
