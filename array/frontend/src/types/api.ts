export type UserRole = "admin" | "customer";
export type PaymentMethod = "cod" | "online";
export type OrderStatus = "pending" | "preparing" | "delivered" | "cancelled";
export type PaymentStatus = "unpaid" | "paid" | "refunded";

export interface Profile {
  id: number; full_name: string; username: string; email: string; phone: string | null; role: UserRole;
  last_login_at: string | null; created_at: string; avatar_version: string | null;
}
export interface UserRecord extends Profile { is_active: number }
export interface Category { id: number; name: string; description: string | null; sort_order: number; is_active: number; product_count: number; in_stock_count: number }
export interface Product {
  id: number; category_id: number; category_name: string; position: number; name: string; description: string | null; unit: string;
  price_cents: number; stock: number; low_stock_level: number; is_active: number; image_version: string | null; updated_at: string;
}
export interface OrderItem { id: number; product_id: number; product_name: string; unit: string; price_cents: number; quantity: number; line_total_cents: number }
export interface Order {
  id: number; order_no: string; user_id: number; customer_name: string; contact_number: string; address: string; notes: string | null;
  status: OrderStatus; payment_method: PaymentMethod; payment_status: PaymentStatus; total_cents: number; created_at: string;
  updated_at: string; delivered_at: string | null; customer_email: string; item_count: number; items: OrderItem[];
}
export interface SalesReport {
  sales_cents: number; orders: number; items: number; collected_cents: number;
  by_status: { status: OrderStatus; orders: number; total_cents: number }[];
  by_category: { category_id: number; category_name: string; items: number; sales_cents: number }[];
  top_products: { product_id: number; product_name: string; unit: string; quantity: number; sales_cents: number }[];
  by_method: { method: PaymentMethod; orders: number; sales_cents: number }[];
  low_stock: { product_id: number; product_name: string; category_name: string; stock: number; low_stock_level: number }[];
}
export interface AuditEntry {
  id: number; action: string; entity: string; entity_id: number | null; details: string | null;
  ip_address: string | null; created_at: string; user_name: string | null; user_role: UserRole | null;
}
export interface Paged<T> { data: T[]; meta: { page: number; page_size: number; total: number } }
