import { useState } from "react";
import { EmptyState } from "@/components/common/empty_state";
import { ErrorState } from "@/components/common/error_state";
import { PageHead } from "@/components/common/page_head";
import { SectionHead } from "@/components/common/section_head";
import { SelectField } from "@/components/common/select_field";
import { Skeleton } from "@/components/common/skeleton";
import { StatusTag } from "@/components/common/status_tag";
import { TableWrapper } from "@/components/common/table_wrapper";
import { BarChart } from "@/components/feature/bar_chart";
import { QueueLine } from "@/components/feature/queue_line";
import { AppLayout } from "@/layouts/app_layout";
import { api_get } from "@/services/api_service";
import { use_async_data } from "@/shared/hooks/use_async_data";
import { format_text } from "@/shared/utils/format_text";
import { format_minutes, format_money } from "@/shared/utils/formatters";
import type { ReportSummary, StationState } from "@/types/models";

export default function AdminDashboardPage() {
  const [days, set_days] = useState("7");
  const report = use_async_data((signal) => api_get<ReportSummary>(`/reports/summary?days=${days}`, signal), [days], 8000);
  const stations = use_async_data((signal) => api_get<{ stations: StationState[] }>("/stations", signal), [], 4000);
  const data = report.data;

  return (
    <AppLayout roles={["admin"]}>
      <PageHead title="Dashboard" subtitle="Monitor sales and the order queue." />
      <div className="filter_row"><SelectField label="Period" value={days} onChange={set_days} options={[{ value: "7", label: "Last 7 days" }, { value: "14", label: "Last 14 days" }, { value: "30", label: "Last 30 days" }]} /></div>
      {report.status === "loading" ? <Skeleton rows={3} height="5rem" /> : null}
      {report.status === "error" ? <ErrorState message={report.error?.message ?? ""} onRetry={report.reload} /> : null}
      {data ? (
        <>
          <div className="stat_grid">
            <div className="stat_card"><span className="muted">{format_text("Total sales")}</span><span className="stat_value stat_small">{format_money(data.totals.revenue_minor)}</span></div>
            <div className="stat_card"><span className="muted">{format_text("Orders")}</span><span className="stat_value">{data.totals.orders}</span></div>
            <div className="stat_card"><span className="muted">{format_text("Items sold")}</span><span className="stat_value">{data.totals.items_sold}</span></div>
            <div className="stat_card"><span className="muted">{format_text("Avg order")}</span><span className="stat_value stat_small">{format_money(data.totals.average_minor)}</span></div>
            <div className="stat_card"><span className="muted">{format_text("Avg prep time")}</span><span className="stat_value stat_small">{format_minutes(data.totals.avg_prepare)}</span></div>
          </div>
          <div className="page_block">
            <SectionHead title="Station Lines Now" note="Front to rear" />
            {stations.status === "success" && (stations.data?.stations.length ?? 0) === 0 ? <EmptyState icon="box" title="No Stations" body="Add categories to create stations." /> : null}
            <div className="display_panel" role="table" aria-label="Stations">
              {(stations.data?.stations ?? []).map((station) => (
                <div key={station.id} className={["display_row", "admin_line_row", station.now_preparing ? "display_row_live" : ""].join(" ")} role="row">
                  <div className="display_cell display_cell_counter" role="cell"><h2>{format_text(station.name)}</h2></div>
                  <div className="display_cell display_cell_now" role="cell">{station.now_preparing ? <span className="display_number">{station.now_preparing.number}</span> : <span className="display_idle">{format_text("Idle")}</span>}<span className="display_services">{station.staff?.name ?? "No staff"}</span></div>
                  <div className="display_cell display_cell_line" role="cell"><QueueLine items={station.waiting.map((task) => ({ number: task.number, name: task.customer_name }))} max={6} /></div>
                  <div className="display_cell display_cell_count" role="cell"><span className="display_count">{station.waiting.length}</span><span className="display_cell_label">{format_text("Waiting")}</span></div>
                </div>
              ))}
            </div>
          </div>
          <section className="info_card" aria-label="Sales by day"><SectionHead title="Sales By Day" /><BarChart label="Sales per day" data={data.daily.map((row) => ({ label: row.date.slice(5), value: Math.round(row.revenue_minor / 100) }))} every={days === "7" ? 1 : 3} /></section>
          <div className="table_row">
            <div className="table_cell"><SectionHead title="Top Products" /><TableWrapper label="Top products"><table><thead><tr><th>Product</th><th data-align="center">Qty</th><th data-align="center">Sales</th></tr></thead><tbody>{data.top_products.map((row) => <tr key={`${row.name}_${row.unit}`}><td>{row.name} <span className="muted">{row.unit}</span></td><td data-align="center" data-numeric>{row.quantity}</td><td data-align="center" data-numeric>{format_money(row.revenue_minor)}</td></tr>)}</tbody></table></TableWrapper></div>
            <div className="table_cell"><SectionHead title="Sales By Category" /><TableWrapper label="Sales by category"><table><thead><tr><th>Category</th><th data-align="center">Qty</th><th data-align="center">Sales</th></tr></thead><tbody>{data.by_category.map((row) => <tr key={row.name}><td>{row.name}</td><td data-align="center" data-numeric>{row.quantity}</td><td data-align="center" data-numeric>{format_money(row.revenue_minor)}</td></tr>)}</tbody></table></TableWrapper></div>
          </div>
          <p className="muted">{format_text("Orders cancelled in this period")}: {data.totals.cancelled} · <StatusTag value="ready" label={`${data.totals.ready} on dock`} /></p>
        </>
      ) : null}
    </AppLayout>
  );
}
