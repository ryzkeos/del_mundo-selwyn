import Link from "next/link";
import type { ReactNode } from "react";
import { IconButton } from "@/components/common/icon_button";
import { Logo } from "@/components/common/logo";
import { RouteGuard } from "@/components/navigation/route_guard";
import { SectionNav, type NavItem } from "@/components/navigation/section_nav";
import { UserMenu } from "@/components/navigation/user_menu";
import { APP_NAME } from "@/config/app_config";
import { use_auth } from "@/state/auth_context";
import { use_theme } from "@/state/theme_context";
import type { UserRole } from "@/types/models";

const NAV_BY_ROLE: Record<UserRole, NavItem[]> = {
  staff: [
    { href: "/station", label: "My Station", icon: "box" },
    { href: "/dock", label: "Dock", icon: "truck" },
  ],
  admin: [
    { href: "/admin", label: "Dashboard", icon: "monitor" },
    { href: "/admin/orders", label: "Orders", icon: "cart" },
    { href: "/station", label: "Stations", icon: "box" },
    { href: "/dock", label: "Dock", icon: "truck" },
    { href: "/admin/products", label: "Products", icon: "tag" },
    { href: "/admin/categories", label: "Categories", icon: "queue" },
    { href: "/admin/users", label: "Users", icon: "users" },
  ],
};

export function AppLayout({ roles, children }: { roles?: UserRole[]; children: ReactNode }) {
  const { user } = use_auth();
  const { theme, toggle } = use_theme();
  const items = user ? NAV_BY_ROLE[user.role] : [];

  return (
    <RouteGuard roles={roles}>
      <a href="#main" className="skip_link">Skip to Content</a>
      <header className="app_header">
        <div className="app_header_inner">
          <Link href="/home" className="brand" aria-label={APP_NAME}>
            <Logo size={34} />
            <span className="brand_name">{APP_NAME}</span>
          </Link>
          <div className="header_tools">
            <Link href="/board" className="header_link" aria-label="Open the queue board" title="Open the queue board">Board</Link>
            <IconButton icon={theme === "dark" ? "sun" : "moon"} label={theme === "dark" ? "Use Light Theme" : "Use Dark Theme"} onClick={toggle} />
            <UserMenu />
          </div>
        </div>
        <div className="app_header_inner">
          <SectionNav items={items} label="Main" />
        </div>
      </header>
      <main id="main" className="page_frame">{children}</main>
    </RouteGuard>
  );
}
