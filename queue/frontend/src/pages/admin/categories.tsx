import { useState } from "react";
import { Button } from "@/components/common/button";
import { ConfirmDialog } from "@/components/common/confirm_dialog";
import { EmptyState } from "@/components/common/empty_state";
import { ErrorState } from "@/components/common/error_state";
import { IconButton } from "@/components/common/icon_button";
import { PageHead } from "@/components/common/page_head";
import { Skeleton } from "@/components/common/skeleton";
import { StatusTag } from "@/components/common/status_tag";
import { TableWrapper } from "@/components/common/table_wrapper";
import { use_toast } from "@/components/common/toast";
import { CategoryForm } from "@/components/feature/category_form";
import { AppLayout } from "@/layouts/app_layout";
import { api_get, api_request } from "@/services/api_service";
import { use_async_data } from "@/shared/hooks/use_async_data";
import { error_message } from "@/shared/utils/form_utils";
import type { CategoryRecord, ManagedUser } from "@/types/models";

export default function AdminCategoriesPage() {
  const toast = use_toast();
  const categories = use_async_data((signal) => api_get<{ categories: CategoryRecord[] }>("/categories", signal), []);
  const staff = use_async_data((signal) => api_get<{ users: ManagedUser[] }>("/users?role=staff", signal), []);
  const [form, set_form] = useState<{ category: CategoryRecord | null } | null>(null);
  const [remove_target, set_remove_target] = useState<CategoryRecord | null>(null);
  const [busy, set_busy] = useState(false);
  const list = categories.data?.categories ?? [];

  async function remove() {
    if (!remove_target) return;
    set_busy(true);
    try {
      await api_request("DELETE", `/categories/${remove_target.id}`);
      toast("Category deleted.");
      categories.reload();
    } catch (error) {
      toast(error_message(error), "error");
    } finally {
      set_remove_target(null);
      set_busy(false);
    }
  }

  return (
    <AppLayout roles={["admin"]}>
      <PageHead title="Categories" subtitle="Each category is a station with its own queue." actions={<Button variant="primary" icon="plus" onClick={() => set_form({ category: null })}>New Category</Button>} />
      {categories.status === "loading" ? <Skeleton rows={4} /> : null}
      {categories.status === "error" ? <ErrorState message={categories.error?.message ?? ""} onRetry={categories.reload} /> : null}
      {categories.status === "success" && list.length === 0 ? <EmptyState icon="queue" title="No Categories Yet" body="Add Milk, Cheese, and the rest." /> : null}
      {list.length > 0 ? (
        <TableWrapper label="Categories">
          <table>
            <thead><tr><th data-align="center">Order</th><th>Name</th><th>Station Staff</th><th data-align="center">Products</th><th data-align="center">Status</th><th data-align="center">Actions</th></tr></thead>
            <tbody>
              {list.map((category) => (
                <tr key={category.id}>
                  <td data-align="center" data-numeric>{category.sort_order}</td>
                  <td>{category.name}</td>
                  <td>{category.staff_name ?? "None"}</td>
                  <td data-align="center" data-numeric>{category.product_count}</td>
                  <td data-align="center"><StatusTag value={category.active ? "active" : "inactive"} /></td>
                  <td data-align="center"><span className="table_actions"><IconButton icon="edit" label="Edit Category" onClick={() => set_form({ category })} /><IconButton icon="trash" label="Delete Category" danger onClick={() => set_remove_target(category)} /></span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableWrapper>
      ) : null}
      {form ? <CategoryForm key={form.category?.id ?? "new"} initial={form.category} staff={staff.data?.users ?? []} onClose={() => set_form(null)} onSaved={() => { set_form(null); categories.reload(); }} /> : null}
      <ConfirmDialog open={Boolean(remove_target)} title="Delete Category" message={`${remove_target?.name ?? ""} will be removed. Categories with products cannot be deleted.`} action_label="Delete Category" danger loading={busy} onClose={() => set_remove_target(null)} onConfirm={() => void remove()} />
    </AppLayout>
  );
}
