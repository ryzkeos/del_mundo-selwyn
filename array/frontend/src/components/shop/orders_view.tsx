"use client";
import { useState } from "react";
import { ConfirmDialog } from "@/components/common/confirm_dialog";
import { DataBoundary } from "@/components/common/data_boundary";
import { DetailList } from "@/components/common/detail_list";
import { FilterSelect } from "@/components/common/filter_select";
import { IconButton } from "@/components/common/icon_button";
import { Modal } from "@/components/common/modal";
import { PageHead } from "@/components/common/page_head";
import { Pagination } from "@/components/common/pagination";
import { Row } from "@/components/common/row";
import { StatusTag } from "@/components/common/status_tag";
import { TableWrapper } from "@/components/common/table_wrapper";
import { TextField } from "@/components/common/text_field";
import { use_toast } from "@/components/common/toast";
import { api, api_data, query_string } from "@/services/api_service";
import { use_async_data } from "@/shared/hooks/use_async_data";
import { apply_api_error } from "@/shared/utils/error_utils";
import { format_datetime, format_money } from "@/shared/utils/formatters";
import type { Order, OrderStatus, Paged } from "@/types/api";

const STATUS_OPTIONS = [{ value: "", label: "All Orders" }, { value: "pending", label: "Pending" }, { value: "preparing", label: "Preparing" }, { value: "delivered", label: "Delivered" }, { value: "cancelled", label: "Cancelled" }];
const NEXT: Record<string, { status: OrderStatus; label: string; icon: string } | undefined> = { pending: { status: "preparing", label: "Prepare", icon: "timer" }, preparing: { status: "delivered", label: "Deliver", icon: "truck" } };
const PAGE_SIZE = 12;

export function OrdersView({ admin }: { admin: boolean }) {
  const toast = use_toast();
  const [search, set_search] = useState("");
  const [q, set_q] = useState("");
  const [status, set_status] = useState("");
  const [page, set_page] = useState(1);
  const [detail, set_detail] = useState<Order | null>(null);
  const [cancel, set_cancel] = useState<Order | null>(null);
  const [busy, set_busy] = useState(false);
  const list = use_async_data((signal) => api<Paged<Order>>("/orders" + query_string({ scope: admin ? "all" : "", q, status, page, page_size: PAGE_SIZE }), { signal }), [admin, q, status, page]);
  const rows = list.data?.data ?? [];

  const act = async (order: Order, next: OrderStatus) => {
    set_busy(true);
    try {
      await api_data(`/orders/${order.id}/status`, { method: "POST", body: { status: next } });
      toast.show("success", next === "cancelled" ? "Order Cancelled" : `Order ${next === "preparing" ? "Is Being Prepared" : "Delivered"}`);
      set_cancel(null);
      list.reload();
    } catch (error) {
      apply_api_error(error, () => undefined, (message) => toast.show("error", message));
    } finally {
      set_busy(false);
    }
  };

  const open = async (order: Order) => {
    try { set_detail(await api_data<Order>(`/orders/${order.id}`)); } catch (error) { apply_api_error(error, () => undefined, (message) => toast.show("error", message)); }
  };

  return (
    <>
      <PageHead title={admin ? "Orders" : "My Orders"} subtitle={admin ? "Prepare, deliver and track every order." : "Track your orders and their delivery."} />
      <form className="card toolbar" role="search" onSubmit={(event) => { event.preventDefault(); set_q(search.trim()); set_page(1); }}>
        <TextField compact label="Search" type="search" value={search} onChange={set_search} autoComplete="off" />
        <IconButton icon="search" label="Search" type="submit" className="icon_button_primary" />
        <FilterSelect label="Filter By Status" value={status} onChange={(value) => { set_status(value); set_page(1); }} options={STATUS_OPTIONS} />
      </form>
      <DataBoundary status={list.status} error={list.error} onRetry={list.reload} is_empty={rows.length === 0} empty_title="No Orders Found" empty_body={admin ? "Orders appear here as customers check out." : "Your orders will show here after checkout."}>
        <TableWrapper label="Orders">
          <table className="data_table" style={{ minWidth: "54rem" }}>
            <thead><tr><th data-align="left">Order</th>{admin && <th data-align="left">Customer</th>}<th>Items</th><th>Total</th><th>Payment</th><th>Status</th><th>Placed</th><th>Actions</th></tr></thead>
            <tbody>
              {rows.map((order) => {
                const next = admin ? NEXT[order.status] : undefined;
                const can_cancel = admin ? order.status === "pending" || order.status === "preparing" : order.status === "pending";
                return (
                  <tr key={order.id}>
                    <td data-align="left">{order.order_no}</td>
                    {admin && <td data-align="left" title={`${order.customer_name}, ${order.contact_number}`}>{order.customer_name}</td>}
                    <td>{order.item_count}</td>
                    <td>{format_money(order.total_cents)}</td>
                    <td><Row justify="center"><span>{order.payment_method === "cod" ? "COD" : "Online"}</span><StatusTag status={order.payment_status} /></Row></td>
                    <td><StatusTag status={order.status} /></td>
                    <td>{format_datetime(order.created_at)}</td>
                    <td><Row justify="center"><IconButton icon="eye" label="View Order" onClick={() => open(order)} />{next && <IconButton icon={next.icon} label={`${next.label} Order`} className="icon_button_primary" disabled={busy} onClick={() => act(order, next.status)} />}{can_cancel && <IconButton icon="close" label="Cancel Order" danger onClick={() => set_cancel(order)} />}</Row></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </TableWrapper>
        <Pagination page={page} page_size={PAGE_SIZE} total={list.data?.meta.total ?? 0} onChange={set_page} />
      </DataBoundary>
      <Modal open={detail !== null} title={detail ? `Order ${detail.order_no}` : "Order"} onClose={() => set_detail(null)}>
        {detail && (
          <div className="stack">
            <DetailList items={[["Status", detail.status], ["Customer", detail.customer_name], ["Contact", detail.contact_number], ["Address", detail.address], ["Payment", `${detail.payment_method === "cod" ? "Cash On Delivery" : "Online Payment"} (${detail.payment_status})`], ["Notes", detail.notes], ["Placed", format_datetime(detail.created_at)]]} />
            <TableWrapper label="Order Items">
              <table className="data_table" style={{ minWidth: "24rem" }}>
                <thead><tr><th data-align="left">Product</th><th>Price</th><th>Qty</th><th>Total</th></tr></thead>
                <tbody>{detail.items.map((item) => <tr key={item.id}><td data-align="left" title={item.product_name}>{item.product_name} <span className="muted">{item.unit}</span></td><td>{format_money(item.price_cents)}</td><td>{item.quantity}</td><td>{format_money(item.line_total_cents)}</td></tr>)}</tbody>
              </table>
            </TableWrapper>
            <div className="total_line"><span>Total</span><span>{format_money(detail.total_cents)}</span></div>
          </div>
        )}
      </Modal>
      <ConfirmDialog open={cancel !== null} title="Cancel Order" message={cancel ? `Cancel ${cancel.order_no}? The items go back to stock.` : ""} confirm_label="Cancel Order" danger loading={busy} onConfirm={() => cancel && act(cancel, "cancelled")} onClose={() => set_cancel(null)} />
    </>
  );
}
