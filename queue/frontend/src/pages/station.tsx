import { useEffect, useState } from "react";
import { Button } from "@/components/common/button";
import { EmptyState } from "@/components/common/empty_state";
import { ErrorState } from "@/components/common/error_state";
import { PageHead } from "@/components/common/page_head";
import { Row } from "@/components/common/row";
import { SectionHead } from "@/components/common/section_head";
import { SelectField } from "@/components/common/select_field";
import { Skeleton } from "@/components/common/skeleton";
import { StatusTag } from "@/components/common/status_tag";
import { TableWrapper } from "@/components/common/table_wrapper";
import { use_toast } from "@/components/common/toast";
import { AppLayout } from "@/layouts/app_layout";
import { api_get, api_post } from "@/services/api_service";
import { use_async_data } from "@/shared/hooks/use_async_data";
import { error_message } from "@/shared/utils/form_utils";
import { format_text } from "@/shared/utils/format_text";
import { format_clock } from "@/shared/utils/formatters";
import { use_auth } from "@/state/auth_context";
import type { StationState } from "@/types/models";

function elapsed(since: string | null, now: number): string {
  if (!since) return "0:00";
  const seconds = Math.max(Math.floor((now - new Date(since).getTime()) / 1000), 0);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

export default function StationPage() {
  const { user } = use_auth();
  const toast = use_toast();
  const [selected, set_selected] = useState("");
  const [busy, set_busy] = useState(false);
  const [now, set_now] = useState(() => Date.now());
  const data = use_async_data((signal) => api_get<{ stations: StationState[] }>("/stations", signal), [], 3000);
  const stations = data.data?.stations ?? [];

  useEffect(() => {
    if (!selected && stations.length > 0) set_selected(String(stations[0]!.id));
  }, [stations, selected]);

  useEffect(() => {
    const timer = window.setInterval(() => set_now(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const station = stations.find((item) => String(item.id) === selected) ?? null;
  const current = station?.now_preparing ?? null;

  async function run(action: string) {
    if (!station) return;
    set_busy(true);
    try {
      await api_post(`/stations/${station.id}/${action}`);
      if (action === "done") toast("Order part finished.");
      data.reload();
    } catch (error) {
      toast(error_message(error), "error");
    } finally {
      set_busy(false);
    }
  }

  return (
    <AppLayout roles={["staff", "admin"]}>
      <PageHead title={station ? `${station.name} Station` : "Stations"} subtitle={station?.staff ? `Run by ${station.staff.name}` : "Prepare the next order in line."} />
      {data.status === "loading" ? <Skeleton rows={4} /> : null}
      {data.status === "error" ? <ErrorState message={data.error?.message ?? ""} onRetry={data.reload} /> : null}
      {data.status === "success" && stations.length === 0 ? <EmptyState icon="box" title="No Station Assigned" body={user?.role === "admin" ? "Create categories first." : "Ask an admin to assign a station to you."} /> : null}
      {user?.role === "admin" && stations.length > 0 ? <div className="filter_row"><SelectField label="Station" value={selected} onChange={set_selected} options={stations.map((item) => ({ value: String(item.id), label: `${item.name} (${item.waiting.length} waiting)` }))} /></div> : null}
      {station ? (
        <div className="console_grid">
          <div className="console_main">
            <section className={["serving_panel", current ? "serving_panel_live" : ""].join(" ")} aria-label="Now preparing" aria-live="polite">
              <span className="muted">{format_text("Now preparing")}</span>
              {current ? (
                <>
                  <span className="serving_number">{current.number}</span>
                  <span className="serving_name">{current.customer_name}</span>
                  <span className="muted">{current.items?.map((item) => `${item.quantity}× ${item.name} ${item.unit}`).join(", ")} · {elapsed(current.started_at, now)}</span>
                </>
              ) : <span className="serving_empty">{format_text(station.waiting.length > 0 ? `${station.waiting.length} waiting. Prepare the next order.` : "No orders waiting")}</span>}
            </section>
            <Row justify="between">
              <Button variant="primary" icon="box" loading={busy} disabled={Boolean(current) || station.waiting.length === 0} title={current ? "Finish the current order first." : station.waiting.length === 0 ? "Nobody is waiting." : undefined} onClick={() => void run("prepare_next")}>Prepare Next</Button>
              <Button icon="check" disabled={!current || busy} onClick={() => void run("done")}>Done</Button>
            </Row>
            <div className="stat_grid">
              <div className="stat_card"><span className="muted">{format_text("Waiting")}</span><span className="stat_value">{station.waiting.length}</span></div>
              <div className="stat_card"><span className="muted">{format_text("Done today")}</span><span className="stat_value">{station.done_count}</span></div>
              <div className="stat_card"><span className="muted">{format_text("Avg time")}</span><span className="stat_value stat_small">{station.avg_task_minutes}m</span></div>
            </div>
          </div>
          <div className="console_line">
            <SectionHead title="Line" note={`${station.waiting.length} waiting`} />
            {station.waiting.length === 0 ? <EmptyState icon="queue" title="Nobody In Line" body="New orders join at the rear." /> : (
              <TableWrapper label="Waiting orders">
                <table>
                  <thead><tr><th data-align="center">Pos</th><th data-align="center">T.N.</th><th>Customer</th><th>Items</th><th data-align="center">Placed</th></tr></thead>
                  <tbody>
                    {station.waiting.map((task, index) => (
                      <tr key={task.id} className={index === 0 ? "row_next" : ""}>
                        <td data-align="center" data-numeric>{index === 0 ? <StatusTag value="waiting" label="Next" /> : index + 1}</td>
                        <td data-align="center"><strong>{task.number}</strong></td>
                        <td title={task.customer_name}>{task.customer_name}</td>
                        <td title={task.items?.map((item) => `${item.quantity}× ${item.name}`).join(", ")}>{task.items?.map((item) => `${item.quantity}× ${item.name}`).join(", ")}</td>
                        <td data-align="center" data-numeric>{format_clock(task.created_at)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </TableWrapper>
            )}
          </div>
        </div>
      ) : null}
    </AppLayout>
  );
}
