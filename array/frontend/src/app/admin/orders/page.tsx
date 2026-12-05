"use client";
import { RoleGuard } from "@/components/auth/role_guard";
import { OrdersView } from "@/components/shop/orders_view";

export default function AdminOrdersPage() {
  return <RoleGuard roles={["admin"]}><OrdersView admin /></RoleGuard>;
}
