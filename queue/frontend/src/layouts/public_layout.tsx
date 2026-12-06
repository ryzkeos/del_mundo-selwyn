import Link from "next/link";
import { useRouter } from "next/router";
import type { ReactNode } from "react";
import { Icon } from "@/components/common/icon";
import { IconButton } from "@/components/common/icon_button";
import { Logo } from "@/components/common/logo";
import { APP_NAME } from "@/config/app_config";
import { use_auth } from "@/state/auth_context";
import { use_cart } from "@/state/cart_context";
import { use_theme } from "@/state/theme_context";
import { format_text } from "@/shared/utils/format_text";

export function PublicLayout({ children, wide = false }: { children: ReactNode; wide?: boolean }) {
  const { theme, toggle } = use_theme();
  const { count } = use_cart();
  const { user } = use_auth();
  const router = useRouter();
  return (
    <div className="site_shell">
      <a href="#main" className="skip_link">Skip to Content</a>
      <header className="shop_header">
        <div className="shop_header_inner">
          <Link href="/" className="brand" aria-label={`${APP_NAME} home`}>
            <Logo size={36} />
            <span className="brand_name">{APP_NAME}</span>
          </Link>
          <nav className="shop_links" aria-label="Main">
            <Link href="/" className={router.pathname === "/" ? "shop_link_active" : ""}>{format_text("Shop")}</Link>
            <Link href="/board" className={router.pathname === "/board" ? "shop_link_active" : ""}>{format_text("Queue Board")}</Link>
            <Link href="/track" className={router.pathname === "/track" ? "shop_link_active" : ""}>{format_text("Track Order")}</Link>
          </nav>
          <div className="header_tools">
            <Link href="/home" className="header_link">{format_text(user ? "Dashboard" : "Staff Login")}</Link>
            <IconButton icon={theme === "dark" ? "sun" : "moon"} label={theme === "dark" ? "Use Light Theme" : "Use Dark Theme"} onClick={toggle} />
            <Link href="/order" className="cart_button" aria-label={`Order sheet, ${count} items`}>
              <Icon name="cart" size={20} />
              <span className="cart_label">{format_text("Order")}</span>
              {count > 0 ? <span className="cart_badge" aria-hidden="true">{count}</span> : null}
            </Link>
          </div>
        </div>
      </header>
      <main id="main" className={["shop_frame", wide ? "shop_frame_wide" : ""].join(" ")}>{children}</main>
      <footer className="shop_footer">
        <span className="muted">{format_text("Fresh dairy, ready for pickup.")}</span>
      </footer>
    </div>
  );
}
