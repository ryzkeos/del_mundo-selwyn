import { useState } from "react";
import { Button } from "@/components/common/button";
import { Modal } from "@/components/common/modal";
import { StatusTag } from "@/components/common/status_tag";
import { TableWrapper } from "@/components/common/table_wrapper";
import { use_toast } from "@/components/common/toast";
import { api_post } from "@/services/api_service";
import { error_message } from "@/shared/utils/form_utils";
import { format_text } from "@/shared/utils/format_text";
import { format_date_time, format_money } from "@/shared/utils/formatters";
import type { Order } from "@/types/models";

export function OrderDetail({ order, onClose, onChanged }: { order: Order; onClose: () => void; onChanged: () => void }) {
  const toast = use_toast();
  const [busy, set_busy] = useState(false);

  async function cancel() {
    set_busy(true);
    try {
      await api_post(`/orders/${order.id}/cancel`);
      toast("Order cancelled.");
      onChanged();
    } catch (error) {
      toast(error_message(error), "error");
    } finally {
      set_busy(false);
    }
  }

  return (
    <Modal open title={`Order ${order.number}`} onClose={onClose} wide footer={<><Button onClick={onClose} grow>Close</Button>{order.status === "preparing" ? <Button variant="danger" loading={busy} onClick={() => void cancel()} grow>Cancel Order</Button> : null}</>}>
      <dl className="meta_list">
        <div><dt>{format_text("Status")}</dt><dd><StatusTag value={order.status} /></dd></div>
        <div><dt>{format_text("Customer")}</dt><dd title={order.customer_name}>{order.customer_name}</dd></div>
        <div><dt>C.N</dt><dd>{order.contact_number}</dd></div>
        <div><dt>{format_text("Address")}</dt><dd title={order.address}>{order.address}</dd></div>
        <div><dt>{format_text("Placed")}</dt><dd>{format_date_time(order.created_at)}</dd></div>
        <div><dt>{format_text("On dock")}</dt><dd>{order.ready_at ? format_date_time(order.ready_at) : "–"}</dd></div>
        <div><dt>{format_text("Claimed")}</dt><dd>{order.claimed_at ? format_date_time(order.claimed_at) : "–"}</dd></div>
      </dl>
      <TableWrapper label="Items">
        <table className="order_table">
          <thead><tr><th>Item</th><th data-align="center">Qty</th><th data-align="center">Price</th><th data-align="center">Subtotal</th></tr></thead>
          <tbody>{order.items.map((item) => <tr key={item.product_id}><td>{item.name} <span className="muted">{item.unit}</span></td><td data-align="center" data-numeric>{item.quantity}</td><td data-align="center" data-numeric>{format_money(item.price_minor)}</td><td data-align="center" data-numeric>{format_money(item.line_total_minor)}</td></tr>)}</tbody>
        </table>
      </TableWrapper>
      <dl className="meta_list sheet_totals"><div className="summary_total"><dt>{format_text("Total")}</dt><dd>{format_money(order.total_minor)}</dd></div></dl>
    </Modal>
  );
}
