import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { require_user } from "../../core/middleware/authentication.js";
import { db } from "../../infrastructure/database/database_client.js";
import { date_key } from "../../shared/utils/time_utils.js";
import { parse_input } from "../../shared/utils/validation.js";

const query_schema = z.object({ days: z.coerce.number().int().refine((value) => [7, 14, 30].includes(value), "Use 7, 14, or 30 days.").default(7) });

export async function report_routes(app: FastifyInstance): Promise<void> {
  app.get("/api/reports/summary", async (request) => {
    require_user(request, "admin");
    const { days } = parse_input(query_schema, request.query);
    const from = date_key(new Date(Date.now() - (days - 1) * 86_400_000));
    const totals = db
      .prepare(
        `SELECT COUNT(*) AS orders, COALESCE(SUM(total_minor), 0) AS revenue_minor, COALESCE(SUM(status = 'claimed'), 0) AS claimed,
                COALESCE(SUM(status = 'preparing'), 0) AS preparing, COALESCE(SUM(status = 'ready'), 0) AS ready,
                AVG(CASE WHEN ready_at IS NOT NULL THEN (julianday(ready_at) - julianday(created_at)) * 1440 END) AS avg_prepare
         FROM orders WHERE business_date >= ? AND status != 'cancelled'`,
      )
      .get(from) as { orders: number; revenue_minor: number; claimed: number; preparing: number; ready: number; avg_prepare: number | null };
    const cancelled = (db.prepare("SELECT COUNT(*) AS c FROM orders WHERE business_date >= ? AND status = 'cancelled'").get(from) as { c: number }).c;
    const items_sold = (db.prepare("SELECT COALESCE(SUM(i.quantity), 0) AS c FROM order_items i JOIN orders o ON o.id = i.order_id WHERE o.business_date >= ? AND o.status != 'cancelled'").get(from) as { c: number }).c;
    const daily: { date: string; orders: number; revenue_minor: number }[] = [];
    for (let offset = days - 1; offset >= 0; offset -= 1) {
      const day = date_key(new Date(Date.now() - offset * 86_400_000));
      const row = db.prepare("SELECT COUNT(*) AS orders, COALESCE(SUM(total_minor), 0) AS revenue_minor FROM orders WHERE business_date = ? AND status != 'cancelled'").get(day) as { orders: number; revenue_minor: number };
      daily.push({ date: day, ...row });
    }
    const by_category = db
      .prepare(
        `SELECT c.name, COALESCE(SUM(i.quantity), 0) AS quantity, COALESCE(SUM(i.line_total_minor), 0) AS revenue_minor
         FROM categories c LEFT JOIN order_items i ON i.category_id = c.id AND i.order_id IN (SELECT id FROM orders WHERE business_date >= ? AND status != 'cancelled')
         GROUP BY c.id ORDER BY revenue_minor DESC`,
      )
      .all(from);
    const top_products = db
      .prepare("SELECT i.product_name AS name, i.unit, SUM(i.quantity) AS quantity, SUM(i.line_total_minor) AS revenue_minor FROM order_items i JOIN orders o ON o.id = i.order_id WHERE o.business_date >= ? AND o.status != 'cancelled' GROUP BY i.product_id ORDER BY quantity DESC LIMIT 6")
      .all(from);
    const round = (value: number | null) => (value === null ? null : Math.round(value * 10) / 10);
    return { days, totals: { ...totals, avg_prepare: round(totals.avg_prepare), cancelled, items_sold, average_minor: totals.orders ? Math.round(totals.revenue_minor / totals.orders) : 0 }, daily, by_category, top_products };
  });
}
