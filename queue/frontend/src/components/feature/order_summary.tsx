import { format_text } from "@/shared/utils/format_text";
import { format_money } from "@/shared/utils/formatters";

interface SummaryLine {
  key: string | number;
  name: string;
  unit: string;
  quantity: number;
  total_minor: number;
}

export function OrderSummary({ lines, subtotal_minor, delivery_fee_minor, total_minor }: { lines: SummaryLine[]; subtotal_minor: number; delivery_fee_minor: number; total_minor: number }) {
  return (
    <div className="summary">
      <ul className="plain_list summary_lines">
        {lines.map((line) => (
          <li key={line.key}>
            <span className="summary_name"><strong>{line.quantity}×</strong> {line.name} <span className="muted">{line.unit}</span></span>
            <span>{format_money(line.total_minor)}</span>
          </li>
        ))}
      </ul>
      <dl className="meta_list">
        <div><dt>{format_text("Subtotal")}</dt><dd>{format_money(subtotal_minor)}</dd></div>
        <div><dt>{format_text("Delivery")}</dt><dd>{delivery_fee_minor === 0 ? "Free" : format_money(delivery_fee_minor)}</dd></div>
        <div className="summary_total"><dt>{format_text("Total")}</dt><dd>{format_money(total_minor)}</dd></div>
      </dl>
    </div>
  );
}
