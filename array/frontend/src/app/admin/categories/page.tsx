"use client";
import { useState } from "react";
import { RoleGuard } from "@/components/auth/role_guard";
import { Button } from "@/components/common/button";
import { CheckboxField } from "@/components/common/checkbox_field";
import { ConfirmDialog } from "@/components/common/confirm_dialog";
import { DataBoundary } from "@/components/common/data_boundary";
import { IconButton } from "@/components/common/icon_button";
import { Modal } from "@/components/common/modal";
import { PageHead } from "@/components/common/page_head";
import { Row } from "@/components/common/row";
import { StatusTag } from "@/components/common/status_tag";
import { TableWrapper } from "@/components/common/table_wrapper";
import { TextField } from "@/components/common/text_field";
import { use_toast } from "@/components/common/toast";
import { api_data } from "@/services/api_service";
import { use_async_data } from "@/shared/hooks/use_async_data";
import { apply_api_error } from "@/shared/utils/error_utils";
import type { Category } from "@/types/api";

function CategoryForm({ category, onClose, onSaved }: { category: Category | null; onClose: () => void; onSaved: () => void }) {
  const toast = use_toast();
  const [name, set_name] = useState(category?.name ?? "");
  const [description, set_description] = useState(category?.description ?? "");
  const [order, set_order] = useState(String(category?.sort_order ?? 0));
  const [active, set_active] = useState(category ? category.is_active === 1 : true);
  const [errors, set_errors] = useState<Record<string, string>>({});
  const [busy, set_busy] = useState(false);
  const save = async () => {
    if (busy) return;
    if (name.trim().length < 2) { set_errors({ name: "Enter The Category Name" }); return; }
    set_busy(true);
    try {
      await api_data(category ? `/categories/${category.id}` : "/categories", { method: category ? "PATCH" : "POST", body: { name, description, sort_order: Number(order) || 0, is_active: active } });
      toast.show("success", category ? "Category Saved" : "Category Added");
      onSaved();
      onClose();
    } catch (error) {
      apply_api_error(error, set_errors, (message) => toast.show("error", message));
    } finally {
      set_busy(false);
    }
  };
  return (
    <Modal open title={category ? `Edit ${category.name}` : "Add Category"} onClose={onClose} footer={<><Button onClick={onClose}>Cancel</Button><Button variant="primary" icon="check" loading={busy} onClick={save}>Save Category</Button></>}>
      <TextField label="Category Name" value={name} onChange={set_name} error={errors.name} maxLength={60} />
      <TextField label="Description" value={description} onChange={set_description} error={errors.description} maxLength={200} />
      <TextField label="Display Order" type="number" min={0} value={order} onChange={set_order} error={errors.sort_order} />
      <CheckboxField label="Shown In The Shop" checked={active} onChange={set_active} />
    </Modal>
  );
}

function Categories() {
  const toast = use_toast();
  const list = use_async_data((signal) => api_data<Category[]>("/categories?scope=all", { signal }), []);
  const [form, set_form] = useState<Category | "new" | null>(null);
  const [remove, set_remove] = useState<Category | null>(null);
  const [busy, set_busy] = useState(false);
  const rows = list.data ?? [];
  const confirm_remove = async () => {
    if (!remove) return;
    set_busy(true);
    try {
      await api_data(`/categories/${remove.id}`, { method: "DELETE" });
      toast.show("success", "Category Deleted");
      set_remove(null);
      list.reload();
    } catch (error) {
      apply_api_error(error, () => undefined, (message) => toast.show("error", message));
    } finally {
      set_busy(false);
    }
  };
  return (
    <>
      <PageHead title="Categories" subtitle="Group your products on the shop page." actions={<Button variant="primary" icon="plus" onClick={() => set_form("new")}>Add Category</Button>} />
      <DataBoundary status={list.status} error={list.error} onRetry={list.reload} is_empty={rows.length === 0} empty_title="No Categories Yet" empty_body="Add categories like Milk, Cheese or Yogurt." empty_action={<Button variant="primary" icon="plus" onClick={() => set_form("new")}>Add Category</Button>}>
        <TableWrapper label="Categories">
          <table className="data_table">
            <thead><tr><th data-align="left">Category</th><th data-align="left">Description</th><th>Order</th><th>Products</th><th>In Stock</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {rows.map((c) => (
                <tr key={c.id}>
                  <td data-align="left" title={c.name}>{c.name}</td>
                  <td data-align="left" title={c.description ?? undefined}>{c.description ?? "-"}</td>
                  <td>{c.sort_order}</td><td>{c.product_count}</td><td>{c.in_stock_count}</td>
                  <td><StatusTag status={c.is_active ? "active" : "inactive"} /></td>
                  <td><Row justify="center"><IconButton icon="edit" label={`Edit ${c.name}`} onClick={() => set_form(c)} /><IconButton icon="trash" danger label={`Delete ${c.name}`} onClick={() => set_remove(c)} /></Row></td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableWrapper>
      </DataBoundary>
      {form && <CategoryForm category={form === "new" ? null : form} onClose={() => set_form(null)} onSaved={list.reload} />}
      <ConfirmDialog open={remove !== null} title="Delete Category" message={remove ? `Delete ${remove.name}? This only works when it has no products.` : ""} confirm_label="Delete" danger loading={busy} onConfirm={confirm_remove} onClose={() => set_remove(null)} />
    </>
  );
}

export default function CategoriesPage() {
  return <RoleGuard roles={["admin"]}><Categories /></RoleGuard>;
}
