import type { UserRole } from "@/types/api";

export const APP_NAME = "Fresh Dairy";

export type NavRole = UserRole | "guest";
export interface NavItem { href: string; label: string; icon: string; roles: NavRole[] }

export const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Shop", icon: "milk", roles: ["guest", "customer", "admin"] },
  { href: "/orders", label: "My Orders", icon: "receipt", roles: ["customer"] },
  { href: "/admin/products", label: "Products", icon: "box", roles: ["admin"] },
  { href: "/admin/categories", label: "Categories", icon: "layers", roles: ["admin"] },
  { href: "/admin/inventory", label: "Inventory", icon: "tag", roles: ["admin"] },
  { href: "/admin/orders", label: "Orders", icon: "receipt", roles: ["admin"] },
  { href: "/admin/sales", label: "Sales", icon: "chart", roles: ["admin"] },
  { href: "/users", label: "Users", icon: "users", roles: ["admin"] },
  { href: "/audit_logs", label: "Activity", icon: "clock", roles: ["admin"] },
];
