import { useState } from "react";
import { Button } from "@/components/common/button";
import { EmptyState } from "@/components/common/empty_state";
import { ErrorState } from "@/components/common/error_state";
import { PageHead } from "@/components/common/page_head";
import { Skeleton } from "@/components/common/skeleton";
import { TableWrapper } from "@/components/common/table_wrapper";
import { use_toast } from "@/components/common/toast";
import { AppLayout } from "@/layouts/app_layout";
import { api_get, api_post } from "@/services/api_service";
import { use_async_data } from "@/shared/hooks/use_async_data";
import { error_message } from "@/shared/utils/form_utils";
import { format_clock, format_money } from "@/shared/utils/formatters";
import type { Order } from "@/types/models";

export default function DockPage() {
  const toast = use_toast();
  const dock = use_async_data((signal) => api_get<{ orders: Order[] }>("/dock", signal), [], 4000);
  const [busy, set_busy] = useState(0);
  const list = dock.data?.orders ?? [];

  async function claim(order: Order) {
    set_busy(order.id);
    try {
      await api_post(`/orders/${order.id}/claim`);
      toast(`${order.number} claimed.`);
      dock.reload();
    } catch (error) {
      toast(error_message(error), "error");
    } finally {
      set_busy(0);
    }
  }

  return (
    <AppLayout roles={["staff", "admin"]}>
      <PageHead title="Dock" subtitle="Finished orders waiting to be claimed. First ready, first handed over." />
      {dock.status === "loading" ? <Skeleton rows={4} /> : null}
      {dock.status === "error" ? <ErrorState message={dock.error?.message ?? ""} onRetry={dock.reload} /> : null}
      {dock.status === "success" && list.length === 0 ? <EmptyState icon="truck" title="Dock Is Empty" body="Orders appear here when every station has finished its part." /> : null}
      {list.length > 0 ? (
        <TableWrapper label="Orders on the dock">
          <table>
            <thead><tr><th data-align="center">T.N.</th><th>Customer</th><th>C.N</th><th>Items</th><th data-align="center">Total</th><th data-align="center">Ready</th><th data-align="center">Claim</th></tr></thead>
            <tbody>
              {list.map((order) => (
                <tr key={order.id}>
                  <td data-align="center"><strong>{order.number}</strong></td>
                  <td title={order.customer_name}>{order.customer_name}</td>
                  <td>{order.contact_number}</td>
                  <td title={order.items.map((item) => `${item.quantity}× ${item.name}`).join(", ")}>{order.items.map((item) => `${item.quantity}× ${item.name}`).join(", ")}</td>
                  <td data-align="center" data-numeric>{format_money(order.total_minor)}</td>
                  <td data-align="center" data-numeric>{order.ready_at ? format_clock(order.ready_at) : "–"}</td>
                  <td data-align="center"><Button variant="primary" icon="check" loading={busy === order.id} onClick={() => void claim(order)}>Claim</Button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableWrapper>
      ) : null}
    </AppLayout>
  );
}
