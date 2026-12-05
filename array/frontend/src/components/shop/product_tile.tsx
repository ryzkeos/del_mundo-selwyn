"use client";
import { Button } from "@/components/common/button";
import { ProductArt } from "@/components/common/product_art";
import { QuantityStepper } from "@/components/common/quantity_stepper";
import { format_money } from "@/shared/utils/formatters";
import { use_cart } from "@/state/cart_context";
import type { Product } from "@/types/api";

export function ProductTile({ product }: { product: Product }) {
  const cart = use_cart();
  const line = cart.items.find((item) => item.product_id === product.id);
  const sold_out = product.stock <= 0;
  const low = !sold_out && product.stock <= product.low_stock_level;
  return (
    <article className={`product_tile ${sold_out ? "product_tile_sold" : ""}`} aria-label={`${product.name}, ${product.unit}`}>
      <div className="product_tile_art">
        <ProductArt id={product.id} name={product.name} version={product.image_version} />
        {sold_out && <span className="product_cross" aria-hidden="true" />}
      </div>
      <div className="product_tile_body">
        <h3 className="product_tile_name" title={product.name}>{product.name}</h3>
        <p className="muted product_tile_unit">{product.unit}</p>
        <p className="product_price">{format_money(product.price_cents)}</p>
        <div className="product_tile_tag">{sold_out ? <span className="status_tag status_tag_error">Sold Out</span> : low ? <span className="status_tag status_tag_warning">Only {product.stock} Left</span> : null}</div>
        {sold_out ? <Button disabled>Sold Out</Button> : line ? <QuantityStepper value={line.quantity} max={product.stock} label={product.name} onChange={(value) => cart.set_quantity(product.id, value)} /> : <Button variant="primary" icon="plus" onClick={() => cart.add(product)}>Add</Button>}
      </div>
    </article>
  );
}
