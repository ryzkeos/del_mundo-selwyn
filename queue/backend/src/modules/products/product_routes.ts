import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { conflict, invalid, not_found } from "../../core/errors/application_error.js";
import { require_user } from "../../core/middleware/authentication.js";
import { db } from "../../infrastructure/database/database_client.js";
import type { ProductRow } from "../../shared/types/rows.js";
import { get_category, get_product } from "../../shared/utils/lookups.js";
import { now_iso } from "../../shared/utils/time_utils.js";
import { id_param, optional_text, parse_input, text_field } from "../../shared/utils/validation.js";

const MAX_IMAGE_BYTES = 400 * 1024;
const params_schema = z.object({ id: id_param });
const product_schema = z.object({
  category_id: id_param,
  name: text_field("Name", 2, 80),
  description: optional_text("Description", 400),
  unit: text_field("Unit", 1, 30),
  price_minor: z.coerce.number({ error: "Price is required." }).int("Use a whole amount in centavos.").min(0, "Use 0 or more.").max(10_000_000, "The price is too high."),
  active: z.boolean().default(true),
});
const image_schema = z.object({ image: z.string({ error: "Choose a photo." }).min(1, "Choose a photo.").max(700_000, "The photo is too large.") });
const list_schema = z.object({ category_id: id_param.optional(), q: z.string().trim().max(60).optional() });

const columns = "p.id, p.category_id, c.name AS category_name, p.name, p.description, p.unit, p.price_minor, p.active, p.image_version, p.created_at, p.updated_at";

function detect_type(bytes: Buffer): string | null {
  if (bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (bytes.length > 8 && bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (bytes.length > 12 && bytes.subarray(0, 4).toString("ascii") === "RIFF" && bytes.subarray(8, 12).toString("ascii") === "WEBP") return "image/webp";
  return null;
}

function view(id: number) {
  const row = db.prepare(`SELECT ${columns} FROM products p JOIN categories c ON c.id = p.category_id WHERE p.id = ?`).get(id) as (ProductRow & { category_name: string }) | undefined;
  if (!row) throw not_found("Product not found.");
  return { ...row, active: Boolean(row.active) };
}

function check_unique(input: { category_id: number; name: string; unit: string }, id: number) {
  get_category(input.category_id);
  if (db.prepare("SELECT id FROM products WHERE category_id = ? AND name = ? COLLATE NOCASE AND unit = ? COLLATE NOCASE AND id != ?").get(input.category_id, input.name, input.unit, id)) {
    throw invalid("Some fields need attention.", { name: "This product with the same unit already exists." });
  }
}

export async function product_routes(app: FastifyInstance): Promise<void> {
  app.get("/api/products", async (request) => {
    require_user(request, "admin");
    const filters = parse_input(list_schema, request.query);
    const where: string[] = [];
    const params: (string | number)[] = [];
    if (filters.category_id) {
      where.push("p.category_id = ?");
      params.push(filters.category_id);
    }
    if (filters.q) {
      where.push("(p.name LIKE ? OR p.description LIKE ?)");
      params.push(`%${filters.q}%`, `%${filters.q}%`);
    }
    const clause = where.length ? `WHERE ${where.join(" AND ")}` : "";
    const rows = db.prepare(`SELECT ${columns} FROM products p JOIN categories c ON c.id = p.category_id ${clause} ORDER BY c.sort_order, c.name, p.name`).all(...params) as (ProductRow & { category_name: string })[];
    return { products: rows.map((row) => ({ ...row, active: Boolean(row.active) })) };
  });

  app.post("/api/products", async (request, reply) => {
    require_user(request, "admin");
    const input = parse_input(product_schema, request.body);
    check_unique(input, 0);
    const now = now_iso();
    const result = db
      .prepare("INSERT INTO products (category_id, name, description, unit, price_minor, active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
      .run(input.category_id, input.name, input.description, input.unit, input.price_minor, input.active ? 1 : 0, now, now);
    const id = Number(result.lastInsertRowid);
    reply.code(201);
    return { product: view(id) };
  });

  app.patch("/api/products/:id", async (request) => {
    require_user(request, "admin");
    const { id } = parse_input(params_schema, request.params);
    const current = get_product(id);
    const input = parse_input(product_schema, { ...current, active: Boolean(current.active), ...(typeof request.body === "object" && request.body ? request.body : {}) });
    check_unique(input, id);
    const now = now_iso();
    db.transaction(() => {
      db.prepare("UPDATE products SET category_id = ?, name = ?, description = ?, unit = ?, price_minor = ?, active = ?, updated_at = ? WHERE id = ?").run(input.category_id, input.name, input.description, input.unit, input.price_minor, input.active ? 1 : 0, now, id);
    })();
    return { product: view(id) };
  });

  app.delete("/api/products/:id", async (request) => {
    require_user(request, "admin");
    const { id } = parse_input(params_schema, request.params);
    get_product(id);
    if (db.prepare("SELECT id FROM order_items WHERE product_id = ? LIMIT 1").get(id)) throw conflict("This product has order history. Turn it off instead of deleting it.");
    db.prepare("DELETE FROM products WHERE id = ?").run(id);
    return { ok: true };
  });

  app.put("/api/products/:id/image", async (request) => {
    require_user(request, "admin");
    const { id } = parse_input(params_schema, request.params);
    get_product(id);
    const { image } = parse_input(image_schema, request.body);
    const match = /^data:image\/(?:jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(image);
    const bytes = match?.[1] ? Buffer.from(match[1], "base64") : null;
    const type = bytes ? detect_type(bytes) : null;
    if (!bytes || !type) throw invalid("Some fields need attention.", { image: "Use a JPG, PNG, or WEBP photo." });
    if (bytes.length > MAX_IMAGE_BYTES) throw invalid("Some fields need attention.", { image: "The photo is too large." });
    db.prepare("UPDATE products SET image_data = ?, image_type = ?, image_version = image_version + 1, updated_at = ? WHERE id = ?").run(bytes, type, now_iso(), id);
    return { product: view(id) };
  });

  app.delete("/api/products/:id/image", async (request) => {
    require_user(request, "admin");
    const { id } = parse_input(params_schema, request.params);
    get_product(id);
    db.prepare("UPDATE products SET image_data = NULL, image_type = NULL, image_version = image_version + 1, updated_at = ? WHERE id = ?").run(now_iso(), id);
    return { product: view(id) };
  });

  app.get("/api/products/:id/image", async (request, reply) => {
    const { id } = parse_input(params_schema, request.params);
    const row = db.prepare("SELECT image_data, image_type FROM products WHERE id = ?").get(id) as { image_data: Buffer | null; image_type: string | null } | undefined;
    if (!row?.image_data || !row.image_type) throw not_found("No photo.");
    reply.header("Content-Type", row.image_type);
    reply.header("Cache-Control", "public, max-age=31536000, immutable");
    reply.header("X-Content-Type-Options", "nosniff");
    reply.header("Content-Security-Policy", "default-src 'none'; style-src 'unsafe-inline'");
    return reply.send(row.image_data);
  });
}
