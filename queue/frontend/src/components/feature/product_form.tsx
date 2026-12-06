import { useRef, useState } from "react";
import { Button } from "@/components/common/button";
import { CheckboxField } from "@/components/common/checkbox_field";
import { Modal } from "@/components/common/modal";
import { SelectField } from "@/components/common/select_field";
import { TextField } from "@/components/common/text_field";
import { use_toast } from "@/components/common/toast";
import { ProductThumb } from "@/components/feature/product_thumb";
import { api_patch, api_post, api_put, api_request } from "@/services/api_service";
import { apply_api_error } from "@/shared/utils/form_utils";
import { format_text } from "@/shared/utils/format_text";
import { from_minor, to_minor } from "@/shared/utils/formatters";
import { AVATAR_MAX_FILE_BYTES, AVATAR_TYPES, square_resize } from "@/shared/utils/image_utils";
import type { CategoryRecord, ProductRecord } from "@/types/models";

export function ProductForm({ initial, categories, onClose, onSaved }: { initial: ProductRecord | null; categories: CategoryRecord[]; onClose: () => void; onSaved: () => void }) {
  const toast = use_toast();
  const input = useRef<HTMLInputElement>(null);
  const [values, set_values] = useState({ category_id: initial ? String(initial.category_id) : "", name: initial?.name ?? "", unit: initial?.unit ?? "", price: from_minor(initial?.price_minor), description: initial?.description ?? "", active: initial?.active ?? true });
  const [photo, set_photo] = useState<string | null>(null);
  const [remove_photo, set_remove_photo] = useState(false);
  const [errors, set_errors] = useState<Record<string, string>>({});
  const [busy, set_busy] = useState(false);
  const set = <K extends keyof typeof values>(key: K) => (value: (typeof values)[K]) => set_values((current) => ({ ...current, [key]: value }));

  async function pick(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!AVATAR_TYPES.includes(file.type) || file.size > AVATAR_MAX_FILE_BYTES) {
      toast("Use a JPG, PNG, or WEBP photo under 8 MB.", "error");
      return;
    }
    try {
      set_photo(await square_resize(file, 480));
      set_remove_photo(false);
    } catch {
      toast("This photo could not be read.", "error");
    }
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    set_busy(true);
    set_errors({});
    const price_minor = to_minor(values.price);
    const payload = { category_id: values.category_id ? Number(values.category_id) : undefined, name: values.name, unit: values.unit, price_minor: price_minor === null ? undefined : price_minor, description: values.description || null, active: values.active };
    try {
      const result = initial ? await api_patch<{ product: ProductRecord }>(`/products/${initial.id}`, payload) : await api_post<{ product: ProductRecord }>("/products", payload);
      if (photo) await api_put(`/products/${result.product.id}/image`, { image: photo });
      else if (remove_photo && initial) await api_request("DELETE", `/products/${initial.id}/image`);
      toast(initial ? "Product saved." : "Product created.");
      onSaved();
    } catch (error) {
      apply_api_error(error, set_errors, toast);
    } finally {
      set_busy(false);
    }
  }

  const has_photo = Boolean(photo) || (Boolean(initial) && (initial?.image_version ?? 0) > 0 && !remove_photo);

  return (
    <Modal open title={initial ? "Edit Product" : "New Product"} onClose={onClose} wide footer={<><Button onClick={onClose} disabled={busy} grow>Cancel</Button><Button variant="primary" type="submit" form="product_form" loading={busy} grow>{initial ? "Save Changes" : "Create Product"}</Button></>}>
      <form id="product_form" className="form_grid" onSubmit={(event) => void submit(event)} noValidate>
        <div className="field_wide product_photo">
          {photo ? <img src={photo} alt="New product" className="product_photo_img" /> : initial && !remove_photo ? <ProductThumb id={initial.id} name={initial.name} image_version={initial.image_version} size="6rem" /> : <ProductThumb id={0} name={values.name || "?"} image_version={0} size="6rem" />}
          <div className="product_photo_actions">
            <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => void pick(event)} tabIndex={-1} aria-hidden="true" />
            <Button onClick={() => input.current?.click()}>{has_photo ? "Change Photo" : "Add Photo"}</Button>
            {has_photo ? <Button variant="text" onClick={() => { set_photo(null); set_remove_photo(true); }}>Remove Photo</Button> : null}
          </div>
        </div>
        <SelectField label="Category (Station)" value={values.category_id} onChange={set("category_id")} options={categories.filter((item) => item.active).map((item) => ({ value: String(item.id), label: item.name }))} placeholder="Select" error={errors.category_id} />
        <TextField label="Name" value={values.name} onChange={set("name")} error={errors.name} maxLength={80} />
        <TextField label="Unit (Like 1 L)" value={values.unit} onChange={set("unit")} error={errors.unit} maxLength={30} />
        <TextField label="Price (PHP)" inputMode="decimal" value={values.price} onChange={set("price")} error={errors.price_minor} />
        <TextField className="field_wide" label="Description" multiline rows={3} value={values.description} onChange={set("description")} error={errors.description} maxLength={400} />
        <CheckboxField label={format_text("Available to customers")} checked={values.active} onChange={set("active")} />
      </form>
    </Modal>
  );
}
