import { useEffect, useState } from "react";
import { Button } from "@/components/common/button";
import { DateField } from "@/components/common/date_field";
import { EmptyState } from "@/components/common/empty_state";
import { ErrorState } from "@/components/common/error_state";
import { IconButton } from "@/components/common/icon_button";
import { PageHead } from "@/components/common/page_head";
import { Row } from "@/components/common/row";
import { SelectField } from "@/components/common/select_field";
import { Skeleton } from "@/components/common/skeleton";
import { StatusTag } from "@/components/common/status_tag";
import { TableWrapper } from "@/components/common/table_wrapper";
import { TextField } from "@/components/common/text_field";
import { OrderDetail } from "@/components/feature/order_detail";
import { AppLayout } from "@/layouts/app_layout";
import { api_get, query_string } from "@/services/api_service";
import { use_async_data } from "@/shared/hooks/use_async_data";
import { format_clock, format_date, format_money } from "@/shared/utils/formatters";
import type { Order } from "@/types/models";

const PAGE_SIZE = 12;

export default function AdminOrdersPage() {
  const [date, set_date] = useState("");
  const [status, set_status] = useState("");
  const [search, set_search] = useState("");
  const [debounced, set_debounced] = useState("");
  const [offset, set_offset] = useState(0);
  const [selected, set_selected] = useState<Order | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => { set_debounced(search.trim()); set_offset(0); }, 300);
    return () => window.clearTimeout(timer);
  }, [search]);

  const orders = use_async_data((signal) => api_get<{ orders: Order[]; total: number }>(`/orders${query_string({ date, status, q: debounced, limit: PAGE_SIZE, offset })}`, signal), [date, status, debounced, offset], 8000);
  const total = orders.data?.total ?? 0;
  const pages = Math.max(Math.ceil(total / PAGE_SIZE), 1);
  const page = Math.min(Math.floor(offset / PAGE_SIZE) + 1, pages);
  const list = orders.data?.orders ?? [];

  return (
    <AppLayout roles={["admin"]}>
      <PageHead title="Orders" subtitle="Every T.N. placed, with its progress." />
      <div className="filter_row">
        <DateField label="Date" min_year={new Date().getFullYear() - 2} max_year={new Date().getFullYear()} value={date} onChange={(value) => { set_date(value); set_offset(0); }} />
        <SelectField label="Status" value={status} onChange={(value) => { set_status(value); set_offset(0); }} options={["preparing", "ready", "claimed", "cancelled"].map((value) => ({ value, label: value }))} placeholder="All" />
        <TextField label="Search T.N. Or Name" type="search" value={search} onChange={set_search} />
      </div>
      {orders.status === "loading" ? <Skeleton rows={6} /> : null}
      {orders.status === "error" ? <ErrorState message={orders.error?.message ?? ""} onRetry={orders.reload} /> : null}
      {orders.status === "success" && list.length === 0 ? <EmptyState icon="cart" title="No Orders Found" body="Try another date or filter." /> : null}
      {list.length > 0 ? (
        <>
          <TableWrapper label="Orders">
            <table>
              <thead><tr><th data-align="center">T.N.</th><th>Customer</th><th>Items</th><th data-align="center">Total</th><th data-align="center">Status</th><th data-align="center">Placed</th><th data-align="center">View</th></tr></thead>
              <tbody>
                {list.map((order) => (
                  <tr key={order.id}>
                    <td data-align="center"><strong>{order.number}</strong></td>
                    <td title={order.customer_name}>{order.customer_name}</td>
                    <td title={order.items.map((item) => `${item.quantity}× ${item.name}`).join(", ")}>{order.items.map((item) => `${item.quantity}× ${item.name}`).join(", ")}</td>
                    <td data-align="center" data-numeric>{format_money(order.total_minor)}</td>
                    <td data-align="center"><StatusTag value={order.status} /></td>
                    <td data-align="center" data-numeric>{format_date(order.created_at)} {format_clock(order.created_at)}</td>
                    <td data-align="center"><span className="table_actions"><IconButton icon="eye" label="View Order" onClick={() => set_selected(order)} /></span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableWrapper>
          <Row justify="between">
            <Button disabled={offset === 0} onClick={() => set_offset(Math.max(offset - PAGE_SIZE, 0))}>Previous</Button>
            <span className="pager_label muted" aria-live="polite">{page} / {pages}</span>
            <Button disabled={offset + PAGE_SIZE >= total} onClick={() => set_offset(offset + PAGE_SIZE)}>Next</Button>
          </Row>
        </>
      ) : null}
      {selected ? <OrderDetail key={selected.id} order={selected} onClose={() => set_selected(null)} onChanged={() => { set_selected(null); orders.reload(); }} /> : null}
    </AppLayout>
  );
}
