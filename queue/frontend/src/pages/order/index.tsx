import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { Button } from "@/components/common/button";
import { EmptyState } from "@/components/common/empty_state";
import { IconButton } from "@/components/common/icon_button";
import { PageHead } from "@/components/common/page_head";
import { TableWrapper } from "@/components/common/table_wrapper";
import { TextField } from "@/components/common/text_field";
import { use_toast } from "@/components/common/toast";
import { QuantityStepper } from "@/components/feature/quantity_stepper";
import { LAST_ORDER_STORAGE_KEY } from "@/config/app_config";
import { PublicLayout } from "@/layouts/public_layout";
import { api_post } from "@/services/api_service";
import { apply_api_error } from "@/shared/utils/form_utils";
import { format_text } from "@/shared/utils/format_text";
import { format_money } from "@/shared/utils/formatters";
import { use_cart } from "@/state/cart_context";
import type { Order } from "@/types/models";

const CUSTOMER_KEY = "cream_cart_customer";

export default function OrderSheetPage() {
  const router = useRouter();
  const toast = use_toast();
  const cart = use_cart();
  const [values, set_values] = useState({ customer_name: "", contact_number: "", address: "", notes: "" });
  const [errors, set_errors] = useState<Record<string, string>>({});
  const [busy, set_busy] = useState(false);
  const set = (key: keyof typeof values) => (value: string) => set_values((current) => ({ ...current, [key]: value }));

  useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(CUSTOMER_KEY) ?? "null") as Partial<typeof values> | null;
      if (saved) set_values((current) => ({ ...current, customer_name: saved.customer_name ?? "", contact_number: saved.contact_number ?? "", address: saved.address ?? "" }));
    } catch {}
  }, []);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (busy || cart.items.length === 0) return;
    set_busy(true);
    set_errors({});
    try {
      const result = await api_post<{ order: Order }>("/shop/orders", { ...values, notes: values.notes || null, items: cart.items.map((line) => ({ product_id: line.product_id, quantity: line.quantity })) });
      try {
        window.localStorage.setItem(CUSTOMER_KEY, JSON.stringify({ customer_name: values.customer_name, contact_number: values.contact_number, address: values.address }));
        window.localStorage.setItem(LAST_ORDER_STORAGE_KEY, result.order.token);
      } catch {}
      cart.clear();
      await router.push(`/order/${result.order.token}`);
    } catch (error) {
      apply_api_error(error, set_errors, toast);
    } finally {
      set_busy(false);
    }
  }

  return (
    <PublicLayout>
      <div className="narrow_frame narrow_wide">
        <PageHead title="Order Sheet" subtitle="Fill in your details, check your items, and take a T.N." />
        {cart.ready && cart.items.length === 0 ? (
          <EmptyState icon="cart" title="Your Order Is Empty" body="Pick dairy products from the shop first." action={<Link href="/" className="button button_primary">{format_text("Browse Products")}</Link>} />
        ) : (
          <form className="card" onSubmit={(event) => void submit(event)} noValidate>
            <div className="form_grid">
              <TextField label="Name" autoComplete="name" value={values.customer_name} onChange={set("customer_name")} error={errors.customer_name} maxLength={80} />
              <TextField label="Contact Number (C.N)" type="tel" autoComplete="tel" value={values.contact_number} onChange={set("contact_number")} error={errors.contact_number} />
              <TextField className="field_wide" label="Address" autoComplete="street-address" value={values.address} onChange={set("address")} error={errors.address} maxLength={240} />
            </div>
            <TableWrapper label="Order items">
              <table className="order_table">
                <thead><tr><th>Item</th><th data-align="center">Qty</th><th data-align="center">Price</th><th data-align="center">Subtotal</th><th data-align="center">Remove</th></tr></thead>
                <tbody>
                  {cart.items.map((line) => (
                    <tr key={line.product_id}>
                      <td title={`${line.name} ${line.unit}`}>{line.name} <span className="muted">{line.unit}</span></td>
                      <td data-align="center"><QuantityStepper value={line.quantity} max={50} label={line.name} onChange={(value) => cart.set_quantity(line.product_id, value)} /></td>
                      <td data-align="center" data-numeric>{format_money(line.price_minor)}</td>
                      <td data-align="center" data-numeric>{format_money(line.price_minor * line.quantity)}</td>
                      <td data-align="center"><span className="table_actions"><IconButton icon="trash" label={`Remove ${line.name}`} danger onClick={() => cart.remove(line.product_id)} /></span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableWrapper>
            <p className="field_error" role={errors.items ? "alert" : undefined}>{errors.items ? format_text(errors.items) : ""}</p>
            <dl className="meta_list sheet_totals">
              <div className="summary_total"><dt>{format_text("Total")}</dt><dd>{format_money(cart.subtotal_minor)}</dd></div>
              <div><dt>T.N.</dt><dd className="muted">{format_text("Given when you place the order")}</dd></div>
            </dl>
            <TextField label="Notes (Optional)" value={values.notes} onChange={set("notes")} maxLength={200} />
            <div className="sheet_actions">
              <Link href="/" className="button">{format_text("Add Other Items")}</Link>
              <Button type="submit" variant="primary" icon="ticket" loading={busy}>Place Order</Button>
            </div>
          </form>
        )}
      </div>
    </PublicLayout>
  );
}
