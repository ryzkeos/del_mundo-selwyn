"use client";
import { useState } from "react";
import { RoleGuard } from "@/components/auth/role_guard";
import { DataBoundary } from "@/components/common/data_boundary";
import { DateField } from "@/components/common/date_field";
import { PageHead } from "@/components/common/page_head";
import { Row } from "@/components/common/row";
import { SectionHead } from "@/components/common/section_head";
import { StatCard } from "@/components/common/stat_card";
import { TableWrapper } from "@/components/common/table_wrapper";
import { api_data, query_string } from "@/services/api_service";
import { use_async_data } from "@/shared/hooks/use_async_data";
import { format_text } from "@/shared/utils/format_text";
import { format_money, format_number, next_day_iso, start_of_day_iso } from "@/shared/utils/formatters";
import type { SalesReport } from "@/types/api";

function ReportTable({ title, heads, rows }: { title: string; heads: { head: string; left?: boolean }[]; rows: (string | number)[][] }) {
  return (
    <section className="card card_fill">
      <SectionHead title={title} />
      <TableWrapper label={title}>
        <table className="data_table" style={{ minWidth: "22rem" }}>
          <thead><tr>{heads.map((h) => <th key={h.head} data-align={h.left ? "left" : undefined}>{h.head}</th>)}</tr></thead>
          <tbody>{rows.map((row, index) => <tr key={index}>{row.map((cell, i) => <td key={i} data-align={heads[i].left ? "left" : undefined} title={String(cell)}>{cell}</td>)}</tr>)}</tbody>
        </table>
      </TableWrapper>
    </section>
  );
}

function Sales() {
  const [from, set_from] = useState("");
  const [to, set_to] = useState("");
  const invalid = Boolean(from && to && from > to);
  const report = use_async_data((signal) => (invalid ? Promise.resolve(null) : api_data<SalesReport>("/reports/sales" + query_string({ from: from ? start_of_day_iso(from) : "", to: to ? next_day_iso(to) : "" }), { signal })), [from, to, invalid]);
  const data = report.data;
  return (
    <>
      <PageHead title="Sales" subtitle="Monitor sales by category, product and payment method." />
      <div className="card"><div className="form_row"><DateField label="From" value={from} onChange={set_from} /><DateField label="To" value={to} onChange={set_to} error={invalid ? "End Date Must Be After The Start Date" : undefined} /></div></div>
      <DataBoundary status={report.status} error={report.error} onRetry={report.reload} is_empty={!data} empty_title="Pick A Valid Date Range">
        {data && (
          <>
            <Row justify="around" wrap fill className="stat_grid">
              <StatCard label="Sales" value={format_money(data.sales_cents)} tone="success" />
              <StatCard label="Collected" value={format_money(data.collected_cents)} tone="info" />
              <StatCard label="Orders" value={format_number(data.orders)} />
              <StatCard label="Items Sold" value={format_number(data.items)} />
            </Row>
            <Row justify="center" wrap fill className="card_grid">
              <ReportTable title="Sales Per Category" heads={[{ head: "Category", left: true }, { head: "Items" }, { head: "Sales" }]} rows={data.by_category.map((c) => [c.category_name, c.items, format_money(c.sales_cents)])} />
              <ReportTable title="Top Products" heads={[{ head: "Product", left: true }, { head: "Qty" }, { head: "Sales" }]} rows={data.top_products.map((p) => [`${p.product_name} (${p.unit})`, p.quantity, format_money(p.sales_cents)])} />
              <ReportTable title="Payment Methods" heads={[{ head: "Method", left: true }, { head: "Orders" }, { head: "Sales" }]} rows={data.by_method.map((m) => [m.method === "cod" ? "Cash On Delivery" : "Online Payment", m.orders, format_money(m.sales_cents)])} />
              <ReportTable title="Low Stock" heads={[{ head: "Product", left: true }, { head: "Category", left: true }, { head: "Stock" }]} rows={data.low_stock.map((p) => [p.product_name, p.category_name, p.stock])} />
              <ReportTable title="Order Status" heads={[{ head: "Status", left: true }, { head: "Orders" }, { head: "Total" }]} rows={data.by_status.map((s) => [format_text(s.status), s.orders, format_money(s.total_cents)])} />
            </Row>
          </>
        )}
      </DataBoundary>
    </>
  );
}

export default function SalesPage() {
  return <RoleGuard roles={["admin"]}><Sales /></RoleGuard>;
}
