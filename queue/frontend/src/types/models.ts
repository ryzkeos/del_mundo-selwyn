export type UserRole = "admin" | "staff";
export type OrderStatus = "preparing" | "ready" | "claimed" | "cancelled";
export type TaskStatus = "waiting" | "preparing" | "done" | "cancelled";

export interface SessionUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}

export interface ShopCategory {
  id: number;
  name: string;
  product_count: number;
}

export interface ShopProduct {
  id: number;
  category_id: number;
  category_name: string;
  name: string;
  description: string | null;
  unit: string;
  price_minor: number;
  image_version: number;
}

export interface CartItem {
  product_id: number;
  name: string;
  unit: string;
  price_minor: number;
  quantity: number;
  image_version: number;
}

export interface OrderItem {
  product_id: number;
  name: string;
  unit: string;
  price_minor: number;
  quantity: number;
  line_total_minor: number;
}

export interface OrderTask {
  station: string;
  status: TaskStatus;
  ahead: number;
  eta_minutes: number;
}

export interface Order {
  id: number;
  number: string;
  token: string;
  customer_name: string;
  contact_number: string;
  address: string;
  notes: string | null;
  status: OrderStatus;
  total_minor: number;
  created_at: string;
  ready_at: string | null;
  claimed_at: string | null;
  cancelled_at: string | null;
  ahead_orders: number;
  eta_minutes: number;
  tasks: OrderTask[];
  items: OrderItem[];
}

export interface CategoryRecord {
  id: number;
  name: string;
  sort_order: number;
  active: boolean;
  staff_user_id: number | null;
  staff_name: string | null;
  product_count: number;
}

export interface ProductRecord {
  id: number;
  category_id: number;
  category_name: string;
  name: string;
  description: string | null;
  unit: string;
  price_minor: number;
  active: boolean;
  image_version: number;
}

export interface TaskCard {
  id: number;
  order_id: number;
  number: string;
  customer_name?: string;
  created_at: string;
  status: TaskStatus;
  started_at: string | null;
  items?: { name: string; unit: string; quantity: number }[];
}

export interface StationState {
  id: number;
  name: string;
  active: boolean;
  staff: { id: number; name: string } | null;
  now_preparing: TaskCard | null;
  waiting: TaskCard[];
  recent_done: TaskCard[];
  done_count: number;
  avg_task_minutes: number;
}

export interface BoardData {
  date: string;
  preparing: { number: string; done_tasks: number; total_tasks: number }[];
  dock: { number: string; ready_at: string }[];
  claimed: { number: string }[];
  stations: { id: number; name: string; queue: { number: string; state: "done" | "now" | "waiting" }[]; waiting_count: number }[];
  totals: { orders: number; claimed: number };
}

export interface ManagedUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  active: number;
  created_at: string;
  station_name: string | null;
}

export interface ReportSummary {
  days: number;
  totals: { orders: number; revenue_minor: number; claimed: number; preparing: number; ready: number; avg_prepare: number | null; cancelled: number; items_sold: number; average_minor: number };
  daily: { date: string; orders: number; revenue_minor: number }[];
  by_category: { name: string; quantity: number; revenue_minor: number }[];
  top_products: { name: string; unit: string; quantity: number; revenue_minor: number }[];
}
