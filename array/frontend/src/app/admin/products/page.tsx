"use client";
import { useState } from "react";
import { RoleGuard } from "@/components/auth/role_guard";
import { Button } from "@/components/common/button";
import { DataBoundary } from "@/components/common/data_boundary";
import { FilterSelect } from "@/components/common/filter_select";
import { IconButton } from "@/components/common/icon_button";
import { PageHead } from "@/components/common/page_head";
import { StatusTag } from "@/components/common/status_tag";
import { TableWrapper } from "@/components/common/table_wrapper";
import { TextField } from "@/components/common/text_field";
import { ProductFormModal } from "@/components/shop/product_form_modal";
import { api_data, query_string } from "@/services/api_service";
import { use_async_data } from "@/shared/hooks/use_async_data";
import { format_money, format_number } from "@/shared/utils/formatters";
import type { Category, Product } from "@/types/api";

function Products() {
  const [search, set_search] = useState("");
  const [q, set_q] = useState("");
  const [category_id, set_category_id] = useState("");
  const [form, set_form] = useState<Product | "new" | null>(null);
  const categories = use_async_data((signal) => api_data<Category[]>("/categories?scope=all", { signal }), []);
  const products = use_async_data((signal) => api_data<Product[]>("/products" + query_string({ scope: "all", q, category_id }), { signal }), [q, category_id]);
  const rows = products.data ?? [];
  return (
    <>
      <PageHead title="Products" subtitle="Product information, prices and photos." actions={<Button variant="primary" icon="plus" onClick={() => set_form("new")} disabled={(categories.data ?? []).length === 0}>Add Product</Button>} />
      <form className="card toolbar toolbar_wrap" role="search" onSubmit={(event) => { event.preventDefault(); set_q(search.trim()); }}>
        <TextField compact label="Search Products" type="search" value={search} onChange={set_search} autoComplete="off" />
        <IconButton icon="search" label="Search" type="submit" className="icon_button_primary" />
        <FilterSelect label="Filter By Category" value={category_id} onChange={set_category_id} options={[{ value: "", label: "All Categories" }, ...(categories.data ?? []).map((c) => ({ value: String(c.id), label: c.name }))]} />
      </form>
      <DataBoundary status={products.status} error={products.error} onRetry={products.reload} is_empty={rows.length === 0} empty_title="No Products Yet" empty_body="Add a category first, then add your products.">
        <TableWrapper label="Products">
          <table className="data_table" style={{ minWidth: "50rem" }}>
            <thead><tr><th data-align="left">Product</th><th data-align="left">Category</th><th>Unit</th><th>Price</th><th>Stock</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.id}>
                  <td data-align="left" title={p.name}>{p.name}</td>
                  <td data-align="left">{p.category_name}</td>
                  <td>{p.unit}</td>
                  <td>{format_money(p.price_cents)}</td>
                  <td>{format_number(p.stock)}</td>
                  <td><StatusTag status={p.is_active ? "active" : "inactive"} /></td>
                  <td><IconButton icon="edit" label={`Edit ${p.name}`} onClick={() => set_form(p)} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableWrapper>
      </DataBoundary>
      {form && <ProductFormModal product={form === "new" ? null : form} categories={categories.data ?? []} onClose={() => set_form(null)} onSaved={() => { products.reload(); categories.reload(); }} />}
    </>
  );
}

export default function ProductsPage() {
  return <RoleGuard roles={["admin"]}><Products /></RoleGuard>;
}
