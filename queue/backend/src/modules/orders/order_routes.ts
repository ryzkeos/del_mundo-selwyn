import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { require_user } from "../../core/middleware/authentication.js";
import { db } from "../../infrastructure/database/database_client.js";
import { ORDER_STATUSES } from "../../shared/constants/domain.js";
import type { OrderRow } from "../../shared/types/rows.js";
import { get_order } from "../../shared/utils/lookups.js";
import { id_param, parse_input } from "../../shared/utils/validation.js";
import { cancel_order, claim_order, dock_orders, order_view } from "./order_service.js";

const params_schema = z.object({ id: id_param });
const search_schema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  status: z.enum(ORDER_STATUSES).optional(),
  q: z.string().trim().max(60).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(15),
  offset: z.coerce.number().int().min(0).default(0),
});

export async function order_routes(app: FastifyInstance): Promise<void> {
  app.get("/api/orders", async (request) => {
    require_user(request, "admin");
    const filters = parse_input(search_schema, request.query);
    const where: string[] = [];
    const params: (string | number)[] = [];
    if (filters.date) { where.push("o.business_date = ?"); params.push(filters.date); }
    if (filters.status) { where.push("o.status = ?"); params.push(filters.status); }
    if (filters.q) { where.push("(o.number LIKE ? OR o.customer_name LIKE ? OR o.contact_number LIKE ?)"); params.push(`%${filters.q}%`, `%${filters.q}%`, `%${filters.q}%`); }
    const clause = where.length ? `WHERE ${where.join(" AND ")}` : "";
    const total = (db.prepare(`SELECT COUNT(*) AS c FROM orders o ${clause}`).get(...params) as { c: number }).c;
    const rows = db.prepare(`SELECT o.* FROM orders o ${clause} ORDER BY o.id DESC LIMIT ? OFFSET ?`).all(...params, filters.limit, filters.offset) as OrderRow[];
    return { total, orders: rows.map(order_view) };
  });

  app.get("/api/orders/:id", async (request) => {
    require_user(request, "admin");
    return { order: order_view(get_order(parse_input(params_schema, request.params).id)) };
  });

  app.post("/api/orders/:id/cancel", async (request) => {
    require_user(request, "admin");
    return { order: cancel_order(get_order(parse_input(params_schema, request.params).id)) };
  });

  app.get("/api/dock", async (request) => {
    require_user(request, "admin", "staff");
    return { orders: dock_orders() };
  });

  app.post("/api/orders/:id/claim", async (request) => {
    const user = require_user(request, "admin", "staff");
    return { order: claim_order(get_order(parse_input(params_schema, request.params).id), user) };
  });
}
