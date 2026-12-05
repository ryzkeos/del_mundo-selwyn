import { Router } from "express";
import { z } from "zod";
import { require_auth } from "../../core/middleware/authentication_middleware";
import { MAX_LINE_QUANTITY, MAX_ORDER_LINES, ORDER_STATUSES, PAYMENT_METHODS } from "../../shared/constants/user_roles";
import { client_ip, parse_id, parse_page } from "../../shared/utils/route_utils";
import { write_audit } from "../audit/audit_service";
import { change_status, create_order, get_order, list_orders } from "./orders_service";

const order_schema = z.object({
  items: z.array(z.object({
    product_id: z.number().int().positive(),
    quantity: z.number({ message: "Enter The Quantity" }).int().min(1, "Use At Least 1").max(MAX_LINE_QUANTITY, `Use ${MAX_LINE_QUANTITY} Or Less`),
  })).min(1, "Your cart is empty").max(MAX_ORDER_LINES, `Use ${MAX_ORDER_LINES} Items Or Less`),
  customer_name: z.string().trim().min(2, "Enter Your Name").max(120, "Use At Most 120 Characters"),
  contact_number: z.string().trim().min(7, "Enter A Valid Contact Number").max(20, "Use At Most 20 Characters").regex(/^[0-9+\- ]+$/, "Use Digits Only"),
  address: z.string().trim().min(5, "Enter Your Delivery Address").max(300, "Use At Most 300 Characters"),
  notes: z.string().trim().max(300, "Use At Most 300 Characters").optional().nullable().transform((v) => v || null),
  payment_method: z.enum(PAYMENT_METHODS, { message: "Choose A Payment Method" }),
});

export const orders_router = Router();
orders_router.use(require_auth);

orders_router.get("/", (req, res) => {
  const { page, page_size, offset } = parse_page(req);
  const status = typeof req.query.status === "string" && req.query.status ? req.query.status : null;
  const q = typeof req.query.q === "string" && req.query.q.trim() ? req.query.q.trim() : null;
  const { items, total } = list_orders(req.user!, { scope_all: req.query.scope === "all", status, q, limit: page_size, offset });
  res.json({ data: items, meta: { page, page_size, total } });
});

orders_router.post("/", (req, res) => {
  const input = order_schema.parse(req.body);
  const id = create_order(req.user!.id, input);
  write_audit(req.user!.id, "order_placed", "order", id, { method: input.payment_method, lines: input.items.length }, client_ip(req));
  res.status(201).json({ data: get_order(id, req.user!) });
});

orders_router.get("/:id", (req, res) => {
  res.json({ data: get_order(parse_id(req.params.id), req.user!) });
});

orders_router.post("/:id/status", (req, res) => {
  const id = parse_id(req.params.id);
  const { status } = z.object({ status: z.enum(ORDER_STATUSES, { message: "Choose A Status" }) }).parse(req.body);
  change_status(id, status, req.user!);
  write_audit(req.user!.id, `order_${status}`, "order", id, null, client_ip(req));
  res.json({ data: get_order(id, req.user!) });
});
