import { useEffect, useState } from "react";
import { Button } from "@/components/common/button";
import { ConfirmDialog } from "@/components/common/confirm_dialog";
import { EmptyState } from "@/components/common/empty_state";
import { ErrorState } from "@/components/common/error_state";
import { IconButton } from "@/components/common/icon_button";
import { PageHead } from "@/components/common/page_head";
import { SelectField } from "@/components/common/select_field";
import { Skeleton } from "@/components/common/skeleton";
import { StatusTag } from "@/components/common/status_tag";
import { TableWrapper } from "@/components/common/table_wrapper";
import { TextField } from "@/components/common/text_field";
import { use_toast } from "@/components/common/toast";
import { ProductForm } from "@/components/feature/product_form";
import { ProductThumb } from "@/components/feature/product_thumb";
import { AppLayout } from "@/layouts/app_layout";
import { api_get, api_request, query_string } from "@/services/api_service";
import { use_async_data } from "@/shared/hooks/use_async_data";
import { error_message } from "@/shared/utils/form_utils";
import { format_money } from "@/shared/utils/formatters";
import type { CategoryRecord, ProductRecord } from "@/types/models";

export default function AdminProductsPage() {
  const toast = use_toast();
  const [category_id, set_category_id] = useState("");
  const [search, set_search] = useState("");
  const [debounced, set_debounced] = useState("");
  const [form, set_form] = useState<{ product: ProductRecord | null } | null>(null);
  const [remove_target, set_remove_target] = useState<ProductRecord | null>(null);
  const [busy, set_busy] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => set_debounced(search.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [search]);

  const categories = use_async_data((signal) => api_get<{ categories: CategoryRecord[] }>("/categories", signal), []);
  const products = use_async_data((signal) => api_get<{ products: ProductRecord[] }>(`/products${query_string({ category_id, q: debounced })}`, signal), [category_id, debounced]);
  const list = products.data?.products ?? [];

  async function remove() {
    if (!remove_target) return;
    set_busy(true);
    try {
      await api_request("DELETE", `/products/${remove_target.id}`);
      toast("Product deleted.");
      set_remove_target(null);
      products.reload();
    } catch (error) {
      toast(error_message(error), "error");
      set_remove_target(null);
    } finally {
      set_busy(false);
    }
  }

  return (
    <AppLayout roles={["admin"]}>
      <PageHead title="Products" subtitle="Product info shown to customers." actions={<Button variant="primary" icon="plus" onClick={() => set_form({ product: null })}>New Product</Button>} />
      <div className="filter_row">
        <TextField label="Search Products" type="search" value={search} onChange={set_search} />
        <SelectField label="Category" value={category_id} onChange={set_category_id} options={(categories.data?.categories ?? []).map((item) => ({ value: String(item.id), label: item.name }))} placeholder="All" />
      </div>
      {products.status === "loading" ? <Skeleton rows={6} /> : null}
      {products.status === "error" ? <ErrorState message={products.error?.message ?? ""} onRetry={products.reload} /> : null}
      {products.status === "success" && list.length === 0 ? <EmptyState icon="box" title="No Products Yet" body="Add the dairy products you sell." /> : null}
      {list.length > 0 ? (
        <TableWrapper label="Products">
          <table>
            <thead><tr><th data-align="center">Photo</th><th>Name</th><th>Category</th><th data-align="center">Unit</th><th data-align="center">Price</th><th data-align="center">Status</th><th data-align="center">Actions</th></tr></thead>
            <tbody>
              {list.map((product) => (
                <tr key={product.id}>
                  <td data-align="center"><ProductThumb id={product.id} name={product.name} image_version={product.image_version} size="2.5rem" /></td>
                  <td title={product.name}>{product.name}</td>
                  <td>{product.category_name}</td>
                  <td data-align="center">{product.unit}</td>
                  <td data-align="center" data-numeric>{format_money(product.price_minor)}</td>
                  <td data-align="center"><StatusTag value={product.active ? "active" : "inactive"} /></td>
                  <td data-align="center"><span className="table_actions"><IconButton icon="edit" label="Edit Product" onClick={() => set_form({ product })} /><IconButton icon="trash" label="Delete Product" danger onClick={() => set_remove_target(product)} /></span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableWrapper>
      ) : null}
      {form ? <ProductForm key={form.product?.id ?? "new"} initial={form.product} categories={categories.data?.categories ?? []} onClose={() => set_form(null)} onSaved={() => { set_form(null); products.reload(); }} /> : null}
      <ConfirmDialog open={Boolean(remove_target)} title="Delete Product" message={`${remove_target?.name ?? ""} will be removed. Products with order history cannot be deleted.`} action_label="Delete Product" danger loading={busy} onClose={() => set_remove_target(null)} onConfirm={() => void remove()} />
    </AppLayout>
  );
}
