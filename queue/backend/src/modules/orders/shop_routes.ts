import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { AppError } from "../../core/errors/application_error.js";
import { db } from "../../infrastructure/database/database_client.js";
import { MAX_LINE_QUANTITY, MAX_ORDERS_PER_WINDOW, ORDER_WINDOW_MS } from "../../shared/constants/domain.js";
import { id_param, optional_text, parse_input, text_field } from "../../shared/utils/validation.js";
import { cancel_order, order_by_token, order_view, place_order } from "./order_service.js";

const token_schema = z.object({ token: z.string().min(4).max(24) });
const order_schema = z.object({
  customer_name: text_field("Name", 2, 80),
  contact_number: z.string({ error: "Contact number is required." }).trim().regex(/^[+0-9()\-\s]{7,20}$/, "Enter a valid contact number."),
  address: text_field("Address", 8, 240),
  notes: optional_text("Notes", 200),
  items: z.array(z.object({ product_id: id_param, quantity: z.coerce.number().int().min(1, "Use 1 or more.").max(MAX_LINE_QUANTITY, `Use ${MAX_LINE_QUANTITY} or fewer.`) }), { error: "Add at least one product." }).min(1, "Add at least one product."),
});
const track_schema = z.object({ number: z.string({ error: "T.N. is required." }).trim().toUpperCase().min(3, "Enter your T.N.").max(20), contact_number: z.string({ error: "Contact number is required." }).trim().min(7, "Enter your contact number.").max(20) });
const list_schema = z.object({ category_id: id_param.optional(), q: z.string().trim().max(60).optional() });
const placed = new Map<string, { count: number; reset_at: number }>();

function limit_orders(key: string): void {
  const now = Date.now();
  const entry = placed.get(key);
  if (!entry || entry.reset_at <= now) {
    placed.set(key, { count: 1, reset_at: now + ORDER_WINDOW_MS });
    return;
  }
  if (entry.count >= MAX_ORDERS_PER_WINDOW) throw new AppError(429, "too_many_orders", "Too many orders were placed from this device. Please try again later.");
  entry.count += 1;
}

const digits = (value: string) => value.replace(/\D/g, "");

export async function shop_routes(app: FastifyInstance): Promise<void> {
  app.get("/api/shop/categories", async () => ({
    categories: db.prepare("SELECT c.id, c.name, (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id AND p.active = 1) AS product_count FROM categories c WHERE c.active = 1 ORDER BY c.sort_order, c.name").all(),
  }));

  app.get("/api/shop/products", async (request) => {
    const filters = parse_input(list_schema, request.query);
    const where = ["p.active = 1", "c.active = 1"];
    const params: (string | number)[] = [];
    if (filters.category_id) {
      where.push("p.category_id = ?");
      params.push(filters.category_id);
    }
    if (filters.q) {
      where.push("(p.name LIKE ? OR p.description LIKE ?)");
      params.push(`%${filters.q}%`, `%${filters.q}%`);
    }
    return { products: db.prepare(`SELECT p.id, p.category_id, c.name AS category_name, p.name, p.description, p.unit, p.price_minor, p.image_version FROM products p JOIN categories c ON c.id = p.category_id WHERE ${where.join(" AND ")} ORDER BY c.sort_order, c.name, p.name`).all(...params) };
  });

  app.post("/api/shop/orders", async (request, reply) => {
    limit_orders(request.ip);
    const input = parse_input(order_schema, request.body);
    reply.code(201);
    return { order: place_order({ ...input, customer_name: input.customer_name.trim(), address: input.address.trim() }) };
  });

  app.get("/api/shop/orders/:token", async (request) => ({ order: order_view(order_by_token(parse_input(token_schema, request.params).token)) }));

  app.post("/api/shop/orders/:token/cancel", async (request) => ({ order: cancel_order(order_by_token(parse_input(token_schema, request.params).token)) }));

  app.post("/api/shop/track", async (request) => {
    limit_orders(`track:${request.ip}`);
    const input = parse_input(track_schema, request.body);
    const row = db.prepare("SELECT token, contact_number FROM orders WHERE number = ? ORDER BY id DESC LIMIT 5").all(input.number) as { token: string; contact_number: string }[];
    const match = row.find((item) => digits(item.contact_number) === digits(input.contact_number));
    if (!match) throw new AppError(404, "not_found", "No order matches that T.N. and contact number.");
    return { token: match.token };
  });
}
