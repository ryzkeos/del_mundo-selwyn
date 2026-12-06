import { format_text } from "@/shared/utils/format_text";
import { Icon, type IconName } from "./icon";

type Tone = "success" | "warning" | "error" | "info" | "neutral";

const TONES: Record<string, { tone: Tone; icon: IconName }> = {
  pending: { tone: "warning", icon: "clock" },
  confirmed: { tone: "info", icon: "check" },
  delivering: { tone: "info", icon: "truck" },
  delivered: { tone: "success", icon: "check" },
  cancelled: { tone: "neutral", icon: "x" },
  paid: { tone: "success", icon: "check" },
  unpaid: { tone: "warning", icon: "wallet" },
  cod: { tone: "neutral", icon: "wallet" },
  online: { tone: "info", icon: "card" },
  active: { tone: "success", icon: "check" },
  inactive: { tone: "neutral", icon: "x" },
  admin: { tone: "info", icon: "settings" },
  in_stock: { tone: "success", icon: "check" },
  low: { tone: "warning", icon: "alert" },
  sold_out: { tone: "error", icon: "x" },
  replenish: { tone: "success", icon: "plus" },
  order: { tone: "neutral", icon: "cart" },
  cancel: { tone: "info", icon: "refresh" },
  adjust: { tone: "neutral", icon: "edit" },
};

export function StatusTag({ value, label }: { value: string; label?: string }) {
  const style = TONES[value] ?? { tone: "neutral" as Tone, icon: "info" as IconName };
  const text = format_text(label ?? value.replace(/_/g, " "));
  return (
    <span className={`status_tag status_tag_${style.tone}`}>
      <Icon name={style.icon} size={14} />
      <span>{text}</span>
    </span>
  );
}
