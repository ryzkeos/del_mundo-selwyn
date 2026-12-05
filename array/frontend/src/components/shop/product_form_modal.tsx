"use client";
import { useRef, useState } from "react";
import { Button } from "@/components/common/button";
import { CheckboxField } from "@/components/common/checkbox_field";
import { Modal } from "@/components/common/modal";
import { ProductArt } from "@/components/common/product_art";
import { Row } from "@/components/common/row";
import { SelectField } from "@/components/common/select_field";
import { TextAreaField } from "@/components/common/text_area_field";
import { TextField } from "@/components/common/text_field";
import { use_toast } from "@/components/common/toast";
import { api_data } from "@/services/api_service";
import { apply_api_error } from "@/shared/utils/error_utils";
import { cents_to_input, money_to_cents } from "@/shared/utils/formatters";
import { IMAGE_TYPES, MAX_SOURCE_BYTES, file_to_cover_data_url } from "@/shared/utils/image_utils";
import type { Category, Product } from "@/types/api";

interface Props { product: Product | null; categories: Category[]; onClose: () => void; onSaved: () => void }

export function ProductFormModal({ product, categories, onClose, onSaved }: Props) {
  const toast = use_toast();
  const input = useRef<HTMLInputElement>(null);
  const [category_id, set_category_id] = useState(product ? String(product.category_id) : "");
  const [name, set_name] = useState(product?.name ?? "");
  const [unit, set_unit] = useState(product?.unit ?? "");
  const [price, set_price] = useState(product ? cents_to_input(product.price_cents) : "");
  const [stock, set_stock] = useState("0");
  const [low, set_low] = useState(String(product?.low_stock_level ?? 5));
  const [description, set_description] = useState(product?.description ?? "");
  const [active, set_active] = useState(product ? product.is_active === 1 : true);
  const [version, set_version] = useState(product?.image_version ?? null);
  const [errors, set_errors] = useState<Record<string, string>>({});
  const [busy, set_busy] = useState(false);

  const save = async () => {
    if (busy) return;
    const next: Record<string, string> = {};
    if (!category_id) next.category_id = "Choose A Category";
    if (name.trim().length < 2) next.name = "Enter The Product Name";
    if (unit.trim().length < 2) next.unit = "Enter The Unit, Like 1 L";
    if (price === "" || !Number.isFinite(money_to_cents(price)) || money_to_cents(price) < 0) next.price_cents = "Enter The Price";
    set_errors(next);
    if (Object.keys(next).length) return;
    set_busy(true);
    try {
      const body = { category_id: Number(category_id), name, unit, description, price_cents: money_to_cents(price), low_stock_level: Number(low) || 0, is_active: active, ...(product ? {} : { stock: Number(stock) || 0 }) };
      await api_data(product ? `/products/${product.id}` : "/products", { method: product ? "PATCH" : "POST", body });
      toast.show("success", product ? "Product Saved" : "Product Added");
      onSaved();
      onClose();
    } catch (error) {
      apply_api_error(error, set_errors, (message) => toast.show("error", message));
    } finally {
      set_busy(false);
    }
  };

  const upload = async (file: File | undefined) => {
    if (!file || !product) return;
    if (!IMAGE_TYPES.includes(file.type)) { toast.show("error", "Use A PNG, JPEG Or WebP Image"); return; }
    if (file.size > MAX_SOURCE_BYTES) { toast.show("error", "Use An Image Under 8 MB"); return; }
    set_busy(true);
    try {
      const image = await file_to_cover_data_url(file, 480, 480);
      const result = await api_data<{ image_version: string }>(`/products/${product.id}/image`, { method: "PUT", body: { image } });
      set_version(result.image_version);
      toast.show("success", "Image Updated");
      onSaved();
    } catch (error) {
      apply_api_error(error, () => undefined, (message) => toast.show("error", message));
    } finally {
      set_busy(false);
    }
  };

  const remove_image = async () => {
    if (!product) return;
    set_busy(true);
    try {
      await api_data(`/products/${product.id}/image`, { method: "DELETE" });
      set_version(null);
      onSaved();
    } catch (error) {
      apply_api_error(error, () => undefined, (message) => toast.show("error", message));
    } finally {
      set_busy(false);
    }
  };

  return (
    <Modal open title={product ? `Edit ${product.name}` : "Add Product"} onClose={onClose} footer={<><Button onClick={onClose}>Cancel</Button><Button variant="primary" icon="check" loading={busy} onClick={save}>Save Product</Button></>}>
      {product && (
        <div className="product_image_row">
          <div className="product_image_preview"><ProductArt id={product.id} name={product.name} version={version} /></div>
          <Row justify="between" fill>
            <Button icon="upload" disabled={busy} onClick={() => input.current?.click()}>Upload</Button>
            <Button icon="trash" disabled={!version || busy} onClick={remove_image}>Remove</Button>
          </Row>
          <input ref={input} type="file" accept={IMAGE_TYPES.join(",")} tabIndex={-1} aria-hidden="true" onChange={(event) => { upload(event.target.files?.[0]); event.target.value = ""; }} />
        </div>
      )}
      <SelectField label="Category" value={category_id} onChange={set_category_id} options={categories.map((c) => ({ value: String(c.id), label: c.name }))} error={errors.category_id} />
      <div className="form_row">
        <TextField label="Product Name" value={name} onChange={set_name} error={errors.name} maxLength={80} />
        <TextField label="Unit" value={unit} onChange={set_unit} error={errors.unit} maxLength={30} />
      </div>
      <div className="form_row">
        <TextField label="Price (PHP)" type="number" step="0.01" min={0} value={price} onChange={set_price} error={errors.price_cents} />
        {!product && <TextField label="Opening Stock" type="number" min={0} value={stock} onChange={set_stock} error={errors.stock} />}
        <TextField label="Low Stock Level" type="number" min={0} value={low} onChange={set_low} error={errors.low_stock_level} />
      </div>
      <TextAreaField label="Description" value={description} onChange={set_description} error={errors.description} maxLength={400} rows={3} />
      <CheckboxField label="Available In The Shop" checked={active} onChange={set_active} />
    </Modal>
  );
}
