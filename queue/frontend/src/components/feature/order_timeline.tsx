import { Icon } from "@/components/common/icon";
import { format_text } from "@/shared/utils/format_text";
import { format_date_time } from "@/shared/utils/formatters";
import type { Order } from "@/types/models";

export function OrderTimeline({ order }: { order: Order }) {
  if (order.status === "cancelled") return <div className="timeline_cancelled"><Icon name="x" size={18} /> {format_text("Order cancelled")} · {format_date_time(order.cancelled_at)}</div>;
  const steps = [
    { label: "Placed", at: order.created_at },
    { label: "Preparing", at: order.created_at },
    { label: "On dock", at: order.ready_at },
    { label: "Claimed", at: order.claimed_at },
  ];
  const current = order.status === "preparing" ? 1 : order.status === "ready" ? 2 : 3;
  return (
    <ol className="timeline" aria-label="Order progress">
      {steps.map((step, index) => {
        const state = index < current || (index === 3 && order.status === "claimed") ? "done" : index === current ? "current" : "todo";
        return (
          <li key={step.label} className={`timeline_step timeline_${state}`} aria-current={state === "current" ? "step" : undefined}>
            <span className="timeline_dot">{state === "done" ? <Icon name="check" size={12} /> : index + 1}</span>
            <span className="timeline_label">{format_text(step.label)}</span>
            <span className="timeline_time muted">{step.at && index !== 1 && (index < current || state === "done") ? format_date_time(step.at) : ""}</span>
          </li>
        );
      })}
    </ol>
  );
}
