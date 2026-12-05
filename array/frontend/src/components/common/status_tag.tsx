import { format_text } from "@/shared/utils/format_text";
import { Icon } from "./icon";

const TONES: Record<string, { tone: string; icon: string }> = {
  available: { tone: "success", icon: "check" },
  held: { tone: "warning", icon: "timer" },
  taken: { tone: "info", icon: "seat" },
  blocked: { tone: "error", icon: "lock" },
  pending: { tone: "warning", icon: "timer" },
  preparing: { tone: "info", icon: "box" },
  delivered: { tone: "success", icon: "truck" },
  unpaid: { tone: "warning", icon: "clock" },
  refunded: { tone: "info", icon: "arrow_left" },
  in_stock: { tone: "success", icon: "check" },
  low_stock: { tone: "warning", icon: "alert" },
  sold_out: { tone: "error", icon: "close" },
  published: { tone: "success", icon: "check" },
  draft: { tone: "warning", icon: "edit" },
  cancelled: { tone: "error", icon: "close" },
  paid: { tone: "success", icon: "check" },
  expired: { tone: "error", icon: "clock" },
  valid: { tone: "success", icon: "check" },
  used: { tone: "info", icon: "scan" },
  active: { tone: "success", icon: "check" },
  inactive: { tone: "error", icon: "close" },
};

const LABELS: Record<string, string> = { in_stock: "In Stock", low_stock: "Low Stock", sold_out: "Sold Out", preparing: "Preparing" };

export function StatusTag({ status }: { status: string }) {
  const meta = TONES[status] ?? { tone: "info", icon: "help" };
  return (
    <span className={`status_tag status_tag_${meta.tone}`}>
      <Icon name={meta.icon} size={14} />
      {LABELS[status] ?? format_text(status)}
    </span>
  );
}
