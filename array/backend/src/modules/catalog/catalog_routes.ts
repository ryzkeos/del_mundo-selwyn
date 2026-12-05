import { Router } from "express";
import { z } from "zod";
import { query_one, run } from "../../infrastructure/database/database_connection";
import { not_found } from "../../core/errors/application_error";
import { optional_auth, require_auth } from "../../core/middleware/authentication_middleware";
import { require_role } from "../../core/middleware/authorization_middleware";
import { parse_image_data_url } from "../../shared/utils/image_utils";
import { client_ip, parse_id } from "../../shared/utils/route_utils";
import { write_audit } from "../audit/audit_service";
import { change_stock, create_category, create_product, delete_category, get_product, list_categories, list_movements, list_products, update_category, update_product } from "./catalog_service";

const MAX_IMAGE_BYTES = 500 * 1024;
const text = (label: string, max: number) => z.string().trim().min(2, `Enter ${label}`).max(max, `Use At Most ${max} Characters`);
const optional_text = (max: number) => z.string().trim().max(max, `Use At Most ${max} Characters`).optional().nullable().transform((v) => v || null);

const category_schema = z.object({
  name: text("The Category Name", 60),
  description: optional_text(200),
  sort_order: z.number().int().min(0, "Use 0 Or More").max(999, "Use 999 Or Less").default(0),
  is_active: z.boolean().default(true),
});

const product_schema = z.object({
  category_id: z.number({ message: "Choose A Category" }).int().positive("Choose A Category"),
  name: text("The Product Name", 80),
  description: optional_text(400),
  unit: text("The Unit, Like 1 L", 30),
  price_cents: z.number({ message: "Enter The Price" }).int().min(0, "The Price Cannot Be Negative").max(100000000, "The Price Is Too High"),
  low_stock_level: z.number().int().min(0, "Use 0 Or More").max(1000, "Use 1000 Or Less").default(5),
  is_active: z.boolean().default(true),
});

const create_product_schema = product_schema.extend({ stock: z.number({ message: "Enter The Opening Stock" }).int().min(0, "Stock Cannot Be Negative").max(100000, "Stock Is Too High").default(0) });
const stock_schema = z.object({
  mode: z.enum(["add", "set"], { message: "Choose A Mode" }),
  quantity: z.number({ message: "Enter The Quantity" }).int("Use A Whole Number").min(0, "Use 0 Or More").max(100000, "Quantity Is Too High"),
  note: optional_text(120),
});

export const catalog_router = Router();
const admin_only = [require_auth, require_role("admin")];

catalog_router.get("/categories", optional_auth, (req, res) => {
  res.json({ data: list_categories(req.query.scope === "all" && req.user?.role === "admin") });
});

catalog_router.post("/categories", ...admin_only, (req, res) => {
  const input = category_schema.parse(req.body);
  const id = create_category(input);
  write_audit(req.user!.id, "category_created", "category", id, { name: input.name }, client_ip(req));
  res.status(201).json({ data: { id } });
});

catalog_router.patch("/categories/:id", ...admin_only, (req, res) => {
  const id = parse_id(req.params.id);
  const input = category_schema.partial().parse(req.body);
  update_category(id, input);
  write_audit(req.user!.id, "category_updated", "category", id, input, client_ip(req));
  res.json({ data: { ok: true } });
});

catalog_router.delete("/categories/:id", ...admin_only, (req, res) => {
  const id = parse_id(req.params.id);
  delete_category(id);
  write_audit(req.user!.id, "category_deleted", "category", id, null, client_ip(req));
  res.json({ data: { ok: true } });
});

catalog_router.get("/products", optional_auth, (req, res) => {
  const q = typeof req.query.q === "string" && req.query.q.trim() ? req.query.q.trim() : null;
  const category_id = Number(req.query.category_id) || null;
  res.json({ data: list_products({ q, category_id, scope_all: req.query.scope === "all" && req.user?.role === "admin" }) });
});

catalog_router.get("/products/:id/image", (req, res) => {
  const row = query_one<{ image: Uint8Array | null; image_type: string | null; is_active: number }>("SELECT image, image_type, is_active FROM products WHERE id = ?", parse_id(req.params.id));
  if (!row?.image || !row.image_type) throw not_found("Image");
  res.setHeader("Content-Type", row.image_type);
  res.setHeader("Cache-Control", "public, max-age=3600");
  res.setHeader("Content-Security-Policy", "default-src 'none'");
  res.send(Buffer.from(row.image));
});

catalog_router.get("/products/:id", optional_auth, (req, res) => {
  const product = get_product(parse_id(req.params.id)) as { is_active: number };
  if (!product.is_active && req.user?.role !== "admin") throw not_found("Product");
  res.json({ data: product });
});

catalog_router.post("/products", ...admin_only, (req, res) => {
  const { stock, ...input } = create_product_schema.parse(req.body);
  const id = create_product(input, stock, req.user!.id);
  write_audit(req.user!.id, "product_created", "product", id, { name: input.name, stock }, client_ip(req));
  res.status(201).json({ data: get_product(id) });
});

catalog_router.patch("/products/:id", ...admin_only, (req, res) => {
  const id = parse_id(req.params.id);
  const input = product_schema.partial().parse(req.body);
  update_product(id, input);
  write_audit(req.user!.id, "product_updated", "product", id, { fields: Object.keys(input) }, client_ip(req));
  res.json({ data: get_product(id) });
});

catalog_router.post("/products/:id/stock", ...admin_only, (req, res) => {
  const id = parse_id(req.params.id);
  const body = stock_schema.parse(req.body);
  const stock = change_stock(id, body.mode, body.quantity, body.note, req.user!.id);
  write_audit(req.user!.id, body.mode === "add" ? "stock_replenished" : "stock_adjusted", "product", id, { quantity: body.quantity, stock }, client_ip(req));
  res.json({ data: get_product(id) });
});

catalog_router.get("/products/:id/movements", ...admin_only, (req, res) => {
  res.json({ data: list_movements(parse_id(req.params.id)) });
});

catalog_router.put("/products/:id/image", ...admin_only, (req, res) => {
  const id = parse_id(req.params.id);
  const { image } = z.object({ image: z.string().min(1, "Choose An Image") }).parse(req.body);
  const { type, bytes } = parse_image_data_url(image, MAX_IMAGE_BYTES);
  if (!query_one("SELECT id FROM products WHERE id = ?", id)) throw not_found("Product");
  const stamp = new Date().toISOString();
  run("UPDATE products SET image = ?, image_type = ?, image_updated_at = ?, updated_at = ? WHERE id = ?", bytes, type, stamp, stamp, id);
  write_audit(req.user!.id, "product_image_updated", "product", id, null, client_ip(req));
  res.json({ data: { image_version: stamp } });
});

catalog_router.delete("/products/:id/image", ...admin_only, (req, res) => {
  const id = parse_id(req.params.id);
  run("UPDATE products SET image = NULL, image_type = NULL, image_updated_at = NULL, updated_at = ? WHERE id = ?", new Date().toISOString(), id);
  write_audit(req.user!.id, "product_image_removed", "product", id, null, client_ip(req));
  res.json({ data: { ok: true } });
});
