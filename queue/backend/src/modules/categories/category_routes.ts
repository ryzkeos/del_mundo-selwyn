import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { conflict, invalid } from "../../core/errors/application_error.js";
import { require_user } from "../../core/middleware/authentication.js";
import { db } from "../../infrastructure/database/database_client.js";
import type { CategoryRow } from "../../shared/types/rows.js";
import { get_category } from "../../shared/utils/lookups.js";
import { id_param, parse_input, text_field } from "../../shared/utils/validation.js";

const params_schema = z.object({ id: id_param });
const category_schema = z.object({
  name: text_field("Name", 2, 40),
  sort_order: z.coerce.number({ error: "Sort order is required." }).int("Use a whole number.").min(0, "Use 0 or more.").max(999, "Use 999 or less.").default(0),
  active: z.boolean().default(true),
  staff_user_id: z.number().int().positive().nullable().optional().transform((value) => value ?? null),
});

const select_all = `SELECT c.*, (SELECT name FROM users u WHERE u.id = c.staff_user_id) AS staff_name, (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id) AS product_count FROM categories c`;

function check_staff(staff_user_id: number | null, category_id: number): void {
  if (staff_user_id === null) return;
  if (!db.prepare("SELECT id FROM users WHERE id = ? AND role = 'staff' AND active = 1").get(staff_user_id)) throw invalid("Some fields need attention.", { staff_user_id: "Pick an active staff member." });
  if (db.prepare("SELECT id FROM categories WHERE staff_user_id = ? AND id != ?").get(staff_user_id, category_id)) throw invalid("Some fields need attention.", { staff_user_id: "This staff member already runs a station." });
}

export async function category_routes(app: FastifyInstance): Promise<void> {
  app.get("/api/categories", async (request) => {
    require_user(request, "admin");
    const rows = db.prepare(`${select_all} ORDER BY c.sort_order, c.name`).all() as (CategoryRow & { product_count: number })[];
    return { categories: rows.map((row) => ({ ...row, active: Boolean(row.active) })) };
  });

  app.post("/api/categories", async (request, reply) => {
    require_user(request, "admin");
    const input = parse_input(category_schema, request.body);
    if (db.prepare("SELECT id FROM categories WHERE name = ? COLLATE NOCASE").get(input.name)) throw invalid("Some fields need attention.", { name: "This category already exists." });
    check_staff(input.staff_user_id, 0);
    const result = db.prepare("INSERT INTO categories (name, sort_order, active, staff_user_id, created_at) VALUES (?, ?, ?, ?, ?)").run(input.name, input.sort_order, input.active ? 1 : 0, input.staff_user_id, new Date().toISOString());
    reply.code(201);
    return { category: get_category(Number(result.lastInsertRowid)) };
  });

  app.patch("/api/categories/:id", async (request) => {
    require_user(request, "admin");
    const { id } = parse_input(params_schema, request.params);
    const current = get_category(id);
    const input = parse_input(category_schema, { ...current, active: Boolean(current.active), ...(typeof request.body === "object" && request.body ? request.body : {}) });
    if (db.prepare("SELECT id FROM categories WHERE name = ? COLLATE NOCASE AND id != ?").get(input.name, id)) throw invalid("Some fields need attention.", { name: "This category already exists." });
    check_staff(input.staff_user_id, id);
    db.prepare("UPDATE categories SET name = ?, sort_order = ?, active = ?, staff_user_id = ? WHERE id = ?").run(input.name, input.sort_order, input.active ? 1 : 0, input.staff_user_id, id);
    return { category: get_category(id) };
  });

  app.delete("/api/categories/:id", async (request) => {
    require_user(request, "admin");
    const { id } = parse_input(params_schema, request.params);
    get_category(id);
    if (db.prepare("SELECT id FROM products WHERE category_id = ? LIMIT 1").get(id)) throw conflict("This category still has products. Move or remove them first.");
    db.prepare("DELETE FROM categories WHERE id = ?").run(id);
    return { ok: true };
  });
}
