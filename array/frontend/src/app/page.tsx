"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { DataBoundary } from "@/components/common/data_boundary";
import { FilterSelect } from "@/components/common/filter_select";
import { IconButton } from "@/components/common/icon_button";
import { PageHead } from "@/components/common/page_head";
import { SectionHead } from "@/components/common/section_head";
import { TextField } from "@/components/common/text_field";
import { ProductTile } from "@/components/shop/product_tile";
import { api_data, query_string } from "@/services/api_service";
import { use_async_data } from "@/shared/hooks/use_async_data";
import { format_money, format_number } from "@/shared/utils/formatters";
import { use_cart } from "@/state/cart_context";
import type { Category, Product } from "@/types/api";

export default function ShopPage() {
  const cart = use_cart();
  const [search, set_search] = useState("");
  const [q, set_q] = useState("");
  const [category_id, set_category_id] = useState("");
  const categories = use_async_data((signal) => api_data<Category[]>("/categories", { signal }), []);
  const products = use_async_data((signal) => api_data<Product[]>("/products" + query_string({ q, category_id }), { signal }), [q, category_id]);
  const groups = useMemo(() => (categories.data ?? []).map((category) => ({ category, items: (products.data ?? []).filter((p) => p.category_id === category.id) })).filter((group) => group.items.length > 0), [categories.data, products.data]);
  return (
    <>
      <PageHead title="Shop" subtitle="Fresh dairy products delivered to your door." />
      <form className="card toolbar toolbar_wrap" role="search" onSubmit={(event) => { event.preventDefault(); set_q(search.trim()); }}>
        <TextField compact label="Search Products" type="search" value={search} onChange={set_search} autoComplete="off" />
        <IconButton icon="search" label="Search" type="submit" className="icon_button_primary" />
        <FilterSelect label="Filter By Category" value={category_id} onChange={set_category_id} options={[{ value: "", label: "All Categories" }, ...(categories.data ?? []).map((c) => ({ value: String(c.id), label: c.name }))]} />
      </form>
      <DataBoundary status={products.status} error={products.error} onRetry={products.reload} is_empty={groups.length === 0} empty_title="No Products Found" empty_body="Try another search or category." skeleton_lines={4}>
        {groups.map(({ category, items }) => (
          <section key={category.id} className="card" aria-label={category.name}>
            <SectionHead title={category.name} note={`${format_number(items.length)} Products`} />
            <div className="product_grid">{items.map((product) => <ProductTile key={product.id} product={product} />)}</div>
          </section>
        ))}
      </DataBoundary>
      {cart.count > 0 && (
        <div className="cart_bar" role="status">
          <span className="cart_name">{cart.count} {cart.count === 1 ? "item" : "items"} · {format_money(cart.total_cents)}</span>
          <Link href="/cart" className="button button_primary">View Cart</Link>
        </div>
      )}
    </>
  );
}
