import { useState } from "react";
import { Button } from "@/components/common/button";
import { CheckboxField } from "@/components/common/checkbox_field";
import { Modal } from "@/components/common/modal";
import { SelectField } from "@/components/common/select_field";
import { TextField } from "@/components/common/text_field";
import { use_toast } from "@/components/common/toast";
import { api_patch, api_post } from "@/services/api_service";
import { apply_api_error } from "@/shared/utils/form_utils";
import type { CategoryRecord, ManagedUser } from "@/types/models";

export function CategoryForm({ initial, staff, onClose, onSaved }: { initial: CategoryRecord | null; staff: ManagedUser[]; onClose: () => void; onSaved: () => void }) {
  const toast = use_toast();
  const [values, set_values] = useState({ name: initial?.name ?? "", sort_order: String(initial?.sort_order ?? 0), staff_user_id: initial?.staff_user_id ? String(initial.staff_user_id) : "", active: initial?.active ?? true });
  const [errors, set_errors] = useState<Record<string, string>>({});
  const [busy, set_busy] = useState(false);
  const set = <K extends keyof typeof values>(key: K) => (value: (typeof values)[K]) => set_values((current) => ({ ...current, [key]: value }));

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    set_busy(true);
    set_errors({});
    const payload = { name: values.name, sort_order: values.sort_order === "" ? undefined : Number(values.sort_order), active: values.active, staff_user_id: values.staff_user_id ? Number(values.staff_user_id) : null };
    try {
      if (initial) await api_patch(`/categories/${initial.id}`, payload);
      else await api_post("/categories", payload);
      toast(initial ? "Category saved." : "Category created.");
      onSaved();
    } catch (error) {
      apply_api_error(error, set_errors, toast);
    } finally {
      set_busy(false);
    }
  }

  return (
    <Modal open title={initial ? "Edit Category" : "New Category"} onClose={onClose} footer={<><Button onClick={onClose} disabled={busy} grow>Cancel</Button><Button variant="primary" type="submit" form="category_form" loading={busy} grow>{initial ? "Save Changes" : "Create Category"}</Button></>}>
      <form id="category_form" onSubmit={(event) => void submit(event)} noValidate>
        <TextField label="Name" value={values.name} onChange={set("name")} error={errors.name} maxLength={40} />
        <TextField label="Sort Order" type="number" inputMode="numeric" value={values.sort_order} onChange={set("sort_order")} error={errors.sort_order} />
        <SelectField label="Station Staff" value={values.staff_user_id} onChange={set("staff_user_id")} options={staff.filter((item) => item.active).map((item) => ({ value: String(item.id), label: item.name }))} placeholder="No Staff" error={errors.staff_user_id} />
        <CheckboxField label="Station is active" checked={values.active} onChange={set("active")} />
      </form>
    </Modal>
  );
}
