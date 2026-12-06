import Link from "next/link";
import { useRouter } from "next/router";
import { useState } from "react";
import { Banner } from "@/components/common/banner";
import { Button } from "@/components/common/button";
import { ConfirmDialog } from "@/components/common/confirm_dialog";
import { ErrorState } from "@/components/common/error_state";
import { Skeleton } from "@/components/common/skeleton";
import { StatusTag } from "@/components/common/status_tag";
import { TableWrapper } from "@/components/common/table_wrapper";
import { use_toast } from "@/components/common/toast";
import { OrderTimeline } from "@/components/feature/order_timeline";
import { POLL_MS } from "@/config/app_config";
import { PublicLayout } from "@/layouts/public_layout";
import { api_get, api_post } from "@/services/api_service";
import { use_async_data } from "@/shared/hooks/use_async_data";
import { error_message } from "@/shared/utils/form_utils";
import { format_text } from "@/shared/utils/format_text";
import { format_money } from "@/shared/utils/formatters";
import type { Order } from "@/types/models";

export default function OrderPage() {
  const router = useRouter();
  const toast = use_toast();
  const token = typeof router.query.token === "string" ? router.query.token : "";
  const result = use_async_data((signal) => (token ? api_get<{ order: Order }>(`/shop/orders/${token}`, signal) : Promise.reject(new DOMException("wait", "AbortError"))), [token], POLL_MS / 2);
  const order = result.data?.order ?? null;
  const [cancel_open, set_cancel_open] = useState(false);
  const [busy, set_busy] = useState(false);

  async function cancel() {
    set_busy(true);
    try {
      await api_post(`/shop/orders/${token}/cancel`);
      set_cancel_open(false);
      toast("Your order was cancelled.");
      result.reload();
    } catch (error) {
      toast(error_message(error), "error");
    } finally {
      set_busy(false);
    }
  }

  return (
    <PublicLayout>
      <div className="narrow_frame narrow_wide">
        {result.status === "loading" ? <Skeleton rows={4} height="6rem" /> : null}
        {result.status === "error" ? <ErrorState message={result.error?.message ?? ""} onRetry={result.reload} /> : null}
        {order ? (
          <>
            <section className={["slip", `slip_${order.status}`].join(" ")} aria-label="Your order">
              <div className="card_row"><span className="muted">T.N.</span><StatusTag value={order.status} /></div>
              <div className="slip_number">{order.number}</div>
              <dl className="meta_list">
                <div><dt>{format_text("Name")}</dt><dd>{order.customer_name}</dd></div>
                <div><dt>C.N</dt><dd>{order.contact_number}</dd></div>
                <div><dt>{format_text("Address")}</dt><dd title={order.address}>{order.address}</dd></div>
              </dl>
            </section>
            <OrderTimeline order={order} />
            {order.status === "preparing" ? (
              <div className="ticket_panel" aria-live="polite">
                <strong>{format_text(order.ahead_orders === 0 ? "You are first in line" : `${order.ahead_orders} ${order.ahead_orders === 1 ? "order" : "orders"} ahead of you`)}</strong>
                <span className="muted">{format_text(`About ${order.eta_minutes} min until it reaches the dock.`)}</span>
                <ul className="plain_list task_list">
                  {order.tasks.map((task) => (
                    <li key={task.station}><span>{format_text(task.station)}</span><StatusTag value={task.status} label={task.status === "waiting" ? `Waiting · ${task.ahead} ahead` : task.status === "preparing" ? "Preparing" : task.status === "done" ? "Done" : "Cancelled"} /></li>
                  ))}
                </ul>
              </div>
            ) : null}
            {order.status === "ready" ? <div className="ticket_panel ticket_panel_go" aria-live="assertive"><strong>{format_text("Your order is on the dock")}</strong><span>{format_text(`Claim it now. Say T.N. ${order.number}.`)}</span></div> : null}
            {order.status === "claimed" ? <Banner kind="success">Claimed. Thank you for ordering fresh dairy.</Banner> : null}
            <TableWrapper label="Items">
              <table className="order_table">
                <thead><tr><th>Item</th><th data-align="center">Qty</th><th data-align="center">Price</th><th data-align="center">Subtotal</th></tr></thead>
                <tbody>
                  {order.items.map((item) => <tr key={item.product_id}><td>{item.name} <span className="muted">{item.unit}</span></td><td data-align="center" data-numeric>{item.quantity}</td><td data-align="center" data-numeric>{format_money(item.price_minor)}</td><td data-align="center" data-numeric>{format_money(item.line_total_minor)}</td></tr>)}
                </tbody>
              </table>
            </TableWrapper>
            <dl className="meta_list sheet_totals"><div className="summary_total"><dt>{format_text("Total")}</dt><dd>{format_money(order.total_minor)}</dd></div></dl>
            <div className="sheet_actions">
              {order.status === "preparing" ? <Button variant="danger" onClick={() => set_cancel_open(true)}>Cancel Order</Button> : null}
              <Link href="/" className="button button_primary">{format_text("Order More")}</Link>
            </div>
            <ConfirmDialog open={cancel_open} title="Cancel Order" message="You will leave the queue and lose your place." action_label="Cancel Order" danger loading={busy} onConfirm={() => void cancel()} onClose={() => set_cancel_open(false)} />
          </>
        ) : null}
      </div>
    </PublicLayout>
  );
}
