import { useState } from "react";
import { Button } from "@/components/common/button";
import { use_toast } from "@/components/common/toast";
import { ProductThumb } from "@/components/feature/product_thumb";
import { QuantityStepper } from "@/components/feature/quantity_stepper";
import { format_text } from "@/shared/utils/format_text";
import { format_money } from "@/shared/utils/formatters";
import { use_cart } from "@/state/cart_context";
import type { ShopProduct } from "@/types/models";

export function ProductCard({ product }: { product: ShopProduct }) {
  const cart = use_cart();
  const toast = use_toast();
  const [quantity, set_quantity] = useState(1);

  function add() {
    cart.add({ product_id: product.id, name: product.name, unit: product.unit, price_minor: product.price_minor, image_version: product.image_version }, quantity);
    toast(`${product.name} added to your order.`);
    set_quantity(1);
  }

  return (
    <article className="product_card">
      <div className="product_media"><ProductThumb id={product.id} name={product.name} image_version={product.image_version} /></div>
      <div className="product_body">
        <span className="product_category">{format_text(product.category_name)}</span>
        <h3>{format_text(product.name)}</h3>
        <span className="muted">{product.unit}</span>
        {product.description ? <p className="product_desc muted">{product.description}</p> : null}
      </div>
      <div className="product_foot">
        <strong className="product_price">{format_money(product.price_minor)}</strong>
        <QuantityStepper value={quantity} max={50} label={product.name} onChange={set_quantity} />
        <Button variant="primary" icon="cart" onClick={add}>Add</Button>
      </div>
    </article>
  );
}
