"use client";
import { useState } from "react";
import { RoleGuard } from "@/components/auth/role_guard";
import { Button } from "@/components/common/button";
import { DataBoundary } from "@/components/common/data_boundary";
import { Modal } from "@/components/common/modal";
import { PageHead } from "@/components/common/page_head";
import { Row } from "@/components/common/row";
import { StatCard } from "@/components/common/stat_card";
import { StatusTag } from "@/components/common/status_tag";
import { TabButtons } from "@/components/common/tab_buttons";
import { TableWrapper } from "@/components/common/table_wrapper";
import { TextField } from "@/components/common/text_field";
import { use_toast } from "@/components/common/toast";
import { api_data } from "@/services/api_service";
import { use_async_data } from "@/shared/hooks/use_async_data";
import { apply_api_error } from "@/shared/utils/error_utils";
import { format_number } from "@/shared/utils/formatters";
import type { Product } from "@/types/api";

const stock_state = (p: Product) => (p.stock <= 0 ? "sold_out" : p.stock <= p.low_stock_level ? "low_stock" : "in_stock");

function StockModal({ product, onClose, onSaved }: { product: Product; onClose: () => void; onSaved: () => void }) {
  const toast = use_toast();
  const [mode, set_mode] = useState("add");
  const [quantity, set_quantity] = useState("");
  const [note, set_note] = useState("");
  const [errors, set_errors] = useState<Record<string, string>>({});
  const [busy, set_busy] = useState(false);
  const save = async () => {
    if (busy) return;
    const value = Number(quantity);
    if (quantity === "" || !Number.isInteger(value) || value < (mode === "add" ? 1 : 0)) { set_errors({ quantity: mode === "add" ? "Enter 1 Or More" : "Enter 0 Or More" }); return; }
    set_busy(true);
    try {
      await api_data(`/products/${product.id}/stock`, { method: "POST", body: { mode, quantity: value, note } });
      toast.show("success", mode === "add" ? "Stock Replenished" : "Stock Updated");
      onSaved();
      onClose();
    } catch (error) {
      apply_api_error(error, set_errors, (message) => toast.show("error", message));
    } finally {
      set_busy(false);
    }
  };
  return (
    <Modal open title={`Stock: ${product.name}`} onClose={onClose} footer={<><Button onClick={onClose}>Cancel</Button><Button variant="primary" icon="check" loading={busy} onClick={save}>Save Stock</Button></>}>
      <div className="stack">
        <p className="muted">Current stock: {format_number(product.stock)} {product.unit}</p>
        <TabButtons label="Stock Action" items={[{ value: "add", label: "Replenish" }, { value: "set", label: "Set Stock" }]} value={mode} onChange={set_mode} />
        <TextField label={mode === "add" ? "Quantity To Add" : "New Stock"} type="number" min={0} value={quantity} onChange={set_quantity} error={errors.quantity} />
        <TextField label="Note" value={note} onChange={set_note} error={errors.note} maxLength={120} />
      </div>
    </Modal>
  );
}

function Inventory() {
  const list = use_async_data((signal) => api_data<Product[]>("/products?scope=all", { signal }), []);
  const [target, set_target] = useState<Product | null>(null);
  const rows = (list.data ?? []).filter((p) => p.is_active === 1);
  const low = rows.filter((p) => stock_state(p) === "low_stock").length;
  const sold = rows.filter((p) => stock_state(p) === "sold_out").length;
  return (
    <>
      <PageHead title="Inventory" subtitle="Replenish stock and watch what is running low." />
      <Row justify="around" wrap fill className="stat_grid">
        <StatCard label="Products" value={format_number(rows.length)} />
        <StatCard label="Low Stock" value={format_number(low)} tone="warning" />
        <StatCard label="Sold Out" value={format_number(sold)} tone="error" />
      </Row>
      <DataBoundary status={list.status} error={list.error} onRetry={list.reload} is_empty={rows.length === 0} empty_title="No Products Yet" empty_body="Add products first, then manage their stock here.">
        <TableWrapper label="Inventory">
          <table className="data_table">
            <thead><tr><th data-align="left">Product</th><th data-align="left">Category</th><th>Unit</th><th>Stock</th><th>Low Level</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.id}>
                  <td data-align="left" title={p.name}>{p.name}</td><td data-align="left">{p.category_name}</td><td>{p.unit}</td>
                  <td>{format_number(p.stock)}</td><td>{format_number(p.low_stock_level)}</td><td><StatusTag status={stock_state(p)} /></td>
                  <td><Button onClick={() => set_target(p)}>Replenish</Button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableWrapper>
      </DataBoundary>
      {target && <StockModal product={target} onClose={() => set_target(null)} onSaved={list.reload} />}
    </>
  );
}

export default function InventoryPage() {
  return <RoleGuard roles={["admin"]}><Inventory /></RoleGuard>;
}
