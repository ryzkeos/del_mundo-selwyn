import { query_all, query_one, run, with_transaction } from "../../infrastructure/database/database_connection";
import { bad_request, conflict, not_found } from "../../core/errors/application_error";
import type { OrderStatus, PaymentMethod } from "../../shared/constants/user_roles";
import { dated_number } from "../../shared/utils/order_utils";

export interface Viewer { id: number; role: string }
export interface OrderInput {
  items: { product_id: number; quantity: number }[];
  customer_name: string; contact_number: string; address: string; notes: string | null; payment_method: PaymentMethod;
}

const ORDER_SELECT = `
  SELECT o.id, o.order_no, o.user_id, o.customer_name, o.contact_number, o.address, o.notes, o.status, o.payment_method, o.payment_status,
         o.total_cents, o.created_at, o.updated_at, o.delivered_at, u.email AS customer_email,
         (SELECT COALESCE(SUM(quantity), 0) FROM order_items i WHERE i.order_id = o.id) AS item_count
  FROM orders o JOIN users u ON u.id = o.user_id`;

function visible(order: { user_id: number }, viewer: Viewer) {
  if (order.user_id !== viewer.id && viewer.role !== "admin") throw not_found("Order");
}

export function get_order(id: number, viewer: Viewer) {
  const order = query_one<{ user_id: number }>(`${ORDER_SELECT} WHERE o.id = ?`, id);
  if (!order) throw not_found("Order");
  visible(order, viewer);
  const items = query_all("SELECT id, product_id, product_name, unit, price_cents, quantity, line_total_cents FROM order_items WHERE order_id = ? ORDER BY id", id);
  return { ...order, items };
}

export function list_orders(viewer: Viewer, filters: { scope_all: boolean; status: string | null; q: string | null; limit: number; offset: number }) {
  const where: string[] = [];
  const params: (string | number)[] = [];
  if (!filters.scope_all || viewer.role !== "admin") { where.push("o.user_id = ?"); params.push(viewer.id); }
  if (filters.status) { where.push("o.status = ?"); params.push(filters.status); }
  if (filters.q) { where.push("(o.order_no LIKE ? OR o.customer_name LIKE ? OR o.contact_number LIKE ? OR u.email LIKE ?)"); params.push(...Array(4).fill(`%${filters.q}%`)); }
  const clause = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const total = query_one<{ n: number }>(`SELECT COUNT(*) n FROM orders o JOIN users u ON u.id = o.user_id ${clause}`, ...params)?.n ?? 0;
  const items = query_all(`${ORDER_SELECT} ${clause} ORDER BY o.id DESC LIMIT ? OFFSET ?`, ...params, filters.limit, filters.offset);
  return { items, total };
}

export function create_order(user_id: number, input: OrderInput): number {
  const merged = new Map<number, number>();
  for (const line of input.items) merged.set(line.product_id, (merged.get(line.product_id) ?? 0) + line.quantity);
  return with_transaction(() => {
    const now = new Date().toISOString();
    let total = 0;
    const lines: { product_id: number; name: string; unit: string; price_cents: number; quantity: number; stock: number }[] = [];
    for (const [product_id, quantity] of merged) {
      const product = query_one<{ name: string; unit: string; price_cents: number; stock: number; is_active: number; category_active: number }>(
        "SELECT p.name, p.unit, p.price_cents, p.stock, p.is_active, c.is_active AS category_active FROM products p JOIN categories c ON c.id = p.category_id WHERE p.id = ?",
        product_id,
      );
      if (!product || !product.is_active || !product.category_active) throw conflict("One of the products is no longer available", "product_unavailable");
      if (product.stock <= 0) throw conflict(`${product.name} is sold out`, "sold_out");
      if (product.stock < quantity) throw conflict(`Only ${product.stock} left for ${product.name}`, "not_enough_stock");
      total += product.price_cents * quantity;
      lines.push({ product_id, name: product.name, unit: product.unit, price_cents: product.price_cents, quantity, stock: product.stock });
    }
    const payment_status = input.payment_method === "online" ? "paid" : "unpaid";
    const order_id = run(
      "INSERT INTO orders (user_id, customer_name, contact_number, address, notes, payment_method, payment_status, total_cents, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,?,?)",
      user_id, input.customer_name, input.contact_number, input.address, input.notes, input.payment_method, payment_status, total, now, now,
    ).id;
    run("UPDATE orders SET order_no = ? WHERE id = ?", dated_number("ORD", now, order_id), order_id);
    for (const line of lines) {
      run("INSERT INTO order_items (order_id, product_id, product_name, unit, price_cents, quantity, line_total_cents) VALUES (?,?,?,?,?,?,?)", order_id, line.product_id, line.name, line.unit, line.price_cents, line.quantity, line.price_cents * line.quantity);
      const left = line.stock - line.quantity;
      run("UPDATE products SET stock = ?, updated_at = ? WHERE id = ?", left, now, line.product_id);
      run("INSERT INTO stock_movements (product_id, change, stock_after, reason, note, user_id, created_at) VALUES (?,?,?,?,?,?,?)", line.product_id, -line.quantity, left, "sale", dated_number("ORD", now, order_id), user_id, now);
    }
    return order_id;
  });
}

const NEXT: Record<OrderStatus, OrderStatus[]> = { pending: ["preparing", "cancelled"], preparing: ["delivered", "cancelled"], delivered: [], cancelled: [] };

export function change_status(id: number, next: OrderStatus, viewer: Viewer) {
  with_transaction(() => {
    const order = query_one<{ user_id: number; status: OrderStatus; payment_method: PaymentMethod; payment_status: string }>("SELECT user_id, status, payment_method, payment_status FROM orders WHERE id = ?", id);
    if (!order) throw not_found("Order");
    visible(order, viewer);
    if (viewer.role !== "admin" && !(next === "cancelled" && order.status === "pending")) throw bad_request("You can only cancel an order that is still pending");
    if (!NEXT[order.status].includes(next)) throw conflict(`An order that is ${order.status} cannot become ${next}`, "invalid_status");
    const now = new Date().toISOString();
    if (next === "cancelled") {
      for (const item of query_all<{ product_id: number; quantity: number }>("SELECT product_id, quantity FROM order_items WHERE order_id = ?", id)) {
        const stock = (query_one<{ stock: number }>("SELECT stock FROM products WHERE id = ?", item.product_id)?.stock ?? 0) + item.quantity;
        run("UPDATE products SET stock = ?, updated_at = ? WHERE id = ?", stock, now, item.product_id);
        run("INSERT INTO stock_movements (product_id, change, stock_after, reason, note, user_id, created_at) VALUES (?,?,?,?,?,?,?)", item.product_id, item.quantity, stock, "cancel", "Order cancelled", viewer.id, now);
      }
      run("UPDATE orders SET status = 'cancelled', payment_status = ?, updated_at = ? WHERE id = ?", order.payment_status === "paid" ? "refunded" : order.payment_status, now, id);
    } else if (next === "delivered") {
      run("UPDATE orders SET status = 'delivered', payment_status = 'paid', delivered_at = ?, updated_at = ? WHERE id = ?", now, now, id);
    } else {
      run("UPDATE orders SET status = ?, updated_at = ? WHERE id = ?", next, now, id);
    }
  });
}
