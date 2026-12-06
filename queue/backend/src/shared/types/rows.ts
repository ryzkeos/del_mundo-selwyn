import type { OrderStatus, TaskStatus, UserRole } from "../constants/domain.js";

export interface UserRow {
  id: number;
  name: string;
  email: string;
  password_hash: string;
  role: UserRole;
  active: number;
  created_at: string;
  updated_at: string;
}

export interface SessionUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}

export interface CategoryRow {
  id: number;
  name: string;
  sort_order: number;
  active: number;
  staff_user_id: number | null;
  created_at: string;
}

export interface ProductRow {
  id: number;
  category_id: number;
  name: string;
  description: string | null;
  unit: string;
  price_minor: number;
  active: number;
  image_type: string | null;
  image_version: number;
  created_at: string;
  updated_at: string;
}

export interface OrderRow {
  id: number;
  business_date: string;
  seq: number;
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
  claimed_by_user_id: number | null;
}

export interface OrderItemRow {
  id: number;
  order_id: number;
  product_id: number;
  category_id: number;
  product_name: string;
  unit: string;
  price_minor: number;
  quantity: number;
  line_total_minor: number;
}

export interface TaskRow {
  id: number;
  order_id: number;
  category_id: number;
  status: TaskStatus;
  created_at: string;
  started_at: string | null;
  done_at: string | null;
  prepared_by_user_id: number | null;
}
