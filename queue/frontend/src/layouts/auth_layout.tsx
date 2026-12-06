import Link from "next/link";
import type { ReactNode } from "react";
import { Icon, type IconName } from "@/components/common/icon";
import { IconButton } from "@/components/common/icon_button";
import { Logo } from "@/components/common/logo";
import { APP_NAME } from "@/config/app_config";
import { format_text } from "@/shared/utils/format_text";
import { use_theme } from "@/state/theme_context";

const POINTS: { icon: IconName; text: string }[] = [
  { icon: "queue", text: "Prepare the next order at your station" },
  { icon: "truck", text: "Move finished orders to the dock" },
  { icon: "monitor", text: "Monitor sales and product info" },
];

const PREVIEW = [
  { booth: "Milk station", number: "T-012", live: true },
  { booth: "Cheese station", number: "T-013", live: true },
  { booth: "On dock", number: "T-010", live: false },
];

export function AuthLayout({ children }: { children: ReactNode }) {
  const { theme, toggle } = use_theme();
  return (
    <div className="auth_shell">
      <a href="#main" className="skip_link">Skip to Content</a>
      <aside className="auth_showcase">
        <Link href="/" className="auth_brand" aria-label={`${APP_NAME} home`}>
          <Logo size={44} />
          <span>{APP_NAME}</span>
        </Link>
        <div className="auth_copy">
          <h2>{format_text("Keep the dairy orders moving")}</h2>
          <p className="muted">{format_text("Orders line up in order. Each station prepares its share, and the dock hands them over.")}</p>
        </div>
        <ul className="plain_list auth_points">
          {POINTS.map((point) => (
            <li key={point.text}><span className="auth_point_icon"><Icon name={point.icon} size={18} /></span>{format_text(point.text)}</li>
          ))}
        </ul>
        <div className="auth_preview" aria-hidden="true">
          <div className="auth_preview_head"><span className="board_dot" />{format_text("Queue board")}</div>
          {PREVIEW.map((row) => (
            <div key={row.booth} className={["auth_preview_row", row.live ? "auth_preview_row_live" : ""].join(" ")}>
              <span>{row.booth}</span>
              <strong>{row.number}</strong>
            </div>
          ))}
        </div>
      </aside>
      <main id="main" className="auth_panel">
        <div className="auth_tools"><IconButton icon={theme === "dark" ? "sun" : "moon"} label={theme === "dark" ? "Use Light Theme" : "Use Dark Theme"} onClick={toggle} /></div>
        <div className="auth_form_wrap">{children}</div>
      </main>
    </div>
  );
}
