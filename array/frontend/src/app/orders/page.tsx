"use client";
import { RoleGuard } from "@/components/auth/role_guard";
import { OrdersView } from "@/components/shop/orders_view";

export default function MyOrdersPage() {
  return <RoleGuard><OrdersView admin={false} /></RoleGuard>;
}
