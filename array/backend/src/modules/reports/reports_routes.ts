import { Router } from "express";
import { z } from "zod";
import { query_all, query_one } from "../../infrastructure/database/database_connection";
import { require_auth } from "../../core/middleware/authentication_middleware";
import { require_role } from "../../core/middleware/authorization_middleware";

const range_schema = z.object({
  from: z.string().datetime({ message: "Use A Valid Start Date" }).optional(),
  to: z.string().datetime({ message: "Use A Valid End Date" }).optional(),
});

export const reports_router = Router();
reports_router.use(require_auth, require_role("admin"));

reports_router.get("/sales", (req, res) => {
  const range = range_schema.parse(req.query);
  const where = ["o.status <> 'cancelled'"];
  const params: string[] = [];
  if (range.from) { where.push("o.created_at >= ?"); params.push(range.from); }
  if (range.to) { where.push("o.created_at < ?"); params.push(range.to); }
  const clause = where.join(" AND ");
  const totals = query_one<{ sales_cents: number; orders: number; items: number; collected_cents: number }>(
    `SELECT COALESCE(SUM(o.total_cents), 0) AS sales_cents, COUNT(*) AS orders,
       COALESCE(SUM((SELECT SUM(quantity) FROM order_items i WHERE i.order_id = o.id)), 0) AS items,
       COALESCE(SUM(CASE WHEN o.payment_status = 'paid' THEN o.total_cents ELSE 0 END), 0) AS collected_cents
     FROM orders o WHERE ${clause}`,
    ...params,
  );
  const by_status = query_all("SELECT status, COUNT(*) AS orders, COALESCE(SUM(total_cents), 0) AS total_cents FROM orders GROUP BY status ORDER BY status");
  const by_category = query_all(
    `SELECT c.id AS category_id, c.name AS category_name, COALESCE(SUM(i.quantity), 0) AS items, COALESCE(SUM(i.line_total_cents), 0) AS sales_cents
     FROM categories c LEFT JOIN products p ON p.category_id = c.id
     LEFT JOIN order_items i ON i.product_id = p.id AND i.order_id IN (SELECT o.id FROM orders o WHERE ${clause})
     GROUP BY c.id ORDER BY sales_cents DESC, c.sort_order`,
    ...params,
  );
  const top_products = query_all(
    `SELECT i.product_id, i.product_name, i.unit, SUM(i.quantity) AS quantity, SUM(i.line_total_cents) AS sales_cents
     FROM order_items i JOIN orders o ON o.id = i.order_id WHERE ${clause} GROUP BY i.product_id ORDER BY quantity DESC, sales_cents DESC LIMIT 10`,
    ...params,
  );
  const by_method = query_all(`SELECT o.payment_method AS method, COUNT(*) AS orders, SUM(o.total_cents) AS sales_cents FROM orders o WHERE ${clause} GROUP BY o.payment_method ORDER BY o.payment_method`, ...params);
  const low_stock = query_all(
    `SELECT p.id AS product_id, p.name AS product_name, c.name AS category_name, p.stock, p.low_stock_level
     FROM products p JOIN categories c ON c.id = p.category_id WHERE p.is_active = 1 AND p.stock <= p.low_stock_level ORDER BY p.stock, p.name LIMIT 20`,
  );
  res.json({ data: { ...totals, by_status, by_category, top_products, by_method, low_stock } });
});
