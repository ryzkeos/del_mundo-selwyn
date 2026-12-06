import { useMemo, useState } from "react";
import { EmptyState } from "@/components/common/empty_state";
import { ErrorState } from "@/components/common/error_state";
import { Skeleton } from "@/components/common/skeleton";
import { TextField } from "@/components/common/text_field";
import { ProductCard } from "@/components/feature/product_card";
import { APP_TAGLINE } from "@/config/app_config";
import { PublicLayout } from "@/layouts/public_layout";
import { api_get } from "@/services/api_service";
import { use_async_data } from "@/shared/hooks/use_async_data";
import { format_text } from "@/shared/utils/format_text";
import type { ShopCategory, ShopProduct } from "@/types/models";

export default function ShopPage() {
  const [category_id, set_category_id] = useState<number | null>(null);
  const [search, set_search] = useState("");
  const categories = use_async_data((signal) => api_get<{ categories: ShopCategory[] }>("/shop/categories", signal), []);
  const products = use_async_data((signal) => api_get<{ products: ShopProduct[] }>("/shop/products", signal), [], 10000);

  const list = useMemo(() => {
    const term = search.trim().toLowerCase();
    return (products.data?.products ?? []).filter((product) => (!category_id || product.category_id === category_id) && (!term || `${product.name} ${product.description ?? ""}`.toLowerCase().includes(term)));
  }, [products.data, category_id, search]);

  const tabs = categories.data?.categories ?? [];
  const total = tabs.reduce((sum, item) => sum + item.product_count, 0);

  return (
    <PublicLayout>
      <section className="shop_hero">
        <h1>{format_text("Fresh dairy, delivered cold")}</h1>
        <p className="muted">{format_text(APP_TAGLINE)}</p>
      </section>

      <nav className="category_tabs" aria-label="Categories">
        <button type="button" className={["category_tab", category_id === null ? "category_tab_active" : ""].join(" ")} aria-pressed={category_id === null} onClick={() => set_category_id(null)}>{format_text("All")} <span className="category_count">{total}</span></button>
        {tabs.map((tab) => (
          <button key={tab.id} type="button" className={["category_tab", category_id === tab.id ? "category_tab_active" : ""].join(" ")} aria-pressed={category_id === tab.id} onClick={() => set_category_id(tab.id)}>
            {format_text(tab.name)} <span className="category_count">{tab.product_count}</span>
          </button>
        ))}
      </nav>

      <div className="filter_row">
        <TextField label="Search Products" type="search" value={search} onChange={set_search} />
      </div>

      {products.status === "loading" ? <Skeleton rows={3} height="14rem" /> : null}
      {products.status === "error" ? <ErrorState message={products.error?.message ?? ""} onRetry={products.reload} /> : null}
      {products.status === "success" && list.length === 0 ? <EmptyState icon="search" title="No Products Found" body="Try another category or search." /> : null}
      <div className="product_grid">
        {list.map((product) => <ProductCard key={product.id} product={product} />)}
      </div>
    </PublicLayout>
  );
}
