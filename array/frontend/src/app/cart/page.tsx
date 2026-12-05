"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Banner } from "@/components/common/banner";
import { Button } from "@/components/common/button";
import { EmptyState } from "@/components/common/empty_state";
import { IconButton } from "@/components/common/icon_button";
import { PageHead } from "@/components/common/page_head";
import { QuantityStepper } from "@/components/common/quantity_stepper";
import { Row } from "@/components/common/row";
import { SectionHead } from "@/components/common/section_head";
import { SelectField } from "@/components/common/select_field";
import { TableWrapper } from "@/components/common/table_wrapper";
import { TextAreaField } from "@/components/common/text_area_field";
import { TextField } from "@/components/common/text_field";
import { use_toast } from "@/components/common/toast";
import { api_data } from "@/services/api_service";
import { apply_api_error } from "@/shared/utils/error_utils";
import { format_money } from "@/shared/utils/formatters";
import { use_auth } from "@/state/auth_context";
import { use_cart } from "@/state/cart_context";
import type { Order } from "@/types/api";

const METHODS = [{ value: "cod", label: "Cash On Delivery" }, { value: "online", label: "Online Payment" }];

export default function CartPage() {
  const cart = use_cart();
  const { user } = use_auth();
  const router = useRouter();
  const toast = use_toast();
  const [name, set_name] = useState("");
  const [contact, set_contact] = useState("");
  const [address, set_address] = useState("");
  const [notes, set_notes] = useState("");
  const [method, set_method] = useState("cod");
  const [errors, set_errors] = useState<Record<string, string>>({});
  const [busy, set_busy] = useState(false);

  useEffect(() => {
    if (!user) return;
    set_name((value) => value || user.full_name);
    set_contact((value) => value || user.phone || "");
  }, [user]);

  const place = async (event: React.FormEvent) => {
    event.preventDefault();
    if (busy) return;
    if (!user) { router.push("/login?next=/cart"); return; }
    const next: Record<string, string> = {};
    if (name.trim().length < 2) next.customer_name = "Enter Your Name";
    if (!/^[0-9+\- ]{7,20}$/.test(contact.trim())) next.contact_number = "Enter A Valid Contact Number";
    if (address.trim().length < 5) next.address = "Enter Your Delivery Address";
    set_errors(next);
    if (Object.keys(next).length) return;
    set_busy(true);
    try {
      const order = await api_data<Order>("/orders", { method: "POST", body: { items: cart.items.map((line) => ({ product_id: line.product_id, quantity: line.quantity })), customer_name: name, contact_number: contact, address, notes, payment_method: method } });
      cart.clear();
      toast.show("success", `Order ${order.order_no} Placed`);
      router.push("/orders");
    } catch (error) {
      apply_api_error(error, set_errors, (message) => toast.show("error", message));
    } finally {
      set_busy(false);
    }
  };

  if (cart.items.length === 0) {
    return (
      <>
        <PageHead title="Your Cart" />
        <EmptyState icon="cart" title="Your Cart Is Empty" body="Add some dairy products to get started." action={<Link href="/" className="button button_primary">Browse Products</Link>} />
      </>
    );
  }

  return (
    <>
      <PageHead title="Checkout" subtitle="Review your items and confirm the delivery details." actions={<Link href="/" className="button button_secondary">Add More Items</Link>} />
      <Row justify="center" wrap fill className="card_grid">
        <section className="card card_form" aria-label="Items">
          <SectionHead title="Your Items" />
          <TableWrapper label="Cart Items">
            <table className="data_table" style={{ minWidth: "34rem" }}>
              <thead><tr><th data-align="left">Product</th><th>Price</th><th>Quantity</th><th>Total</th><th>Remove</th></tr></thead>
              <tbody>
                {cart.items.map((line) => (
                  <tr key={line.product_id}>
                    <td data-align="left" title={`${line.name}, ${line.unit}`}>{line.name} <span className="muted">{line.unit}</span></td>
                    <td>{format_money(line.price_cents)}</td>
                    <td><QuantityStepper value={line.quantity} max={line.stock} label={line.name} onChange={(value) => cart.set_quantity(line.product_id, value)} /></td>
                    <td>{format_money(line.price_cents * line.quantity)}</td>
                    <td><IconButton icon="trash" danger label={`Remove ${line.name}`} onClick={() => cart.remove(line.product_id)} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableWrapper>
          <div className="total_line"><span>Total</span><span>{format_money(cart.total_cents)}</span></div>
        </section>
        <form className="card card_form" onSubmit={place} noValidate>
          <SectionHead title="Delivery Details" />
          <div>
            {!user && <Banner kind="info"><Link href="/login?next=/cart">Log in</Link> or <Link href="/register">register</Link> to place your order.</Banner>}
            <TextField label="Name" value={name} onChange={set_name} error={errors.customer_name} autoComplete="name" maxLength={120} />
            <TextField label="Contact Number" value={contact} onChange={set_contact} error={errors.contact_number} inputMode="tel" autoComplete="tel" maxLength={20} />
            <TextAreaField label="Address" value={address} onChange={set_address} error={errors.address} autoComplete="street-address" maxLength={300} rows={3} />
            <TextField label="Notes" value={notes} onChange={set_notes} error={errors.notes} maxLength={300} />
            <SelectField label="Payment" value={method} onChange={set_method} options={METHODS} error={errors.payment_method} />
          </div>
          <Row justify="between" fill><Button type="submit" variant="primary" icon="check" loading={busy}>{`Place Order · ${format_money(cart.total_cents)}`}</Button></Row>
        </form>
      </Row>
    </>
  );
}
