import { useRouter } from "next/router";
import { useState } from "react";
import { BackLink } from "@/components/common/back_link";
import { Button } from "@/components/common/button";
import { PageHead } from "@/components/common/page_head";
import { TextField } from "@/components/common/text_field";
import { use_toast } from "@/components/common/toast";
import { PublicLayout } from "@/layouts/public_layout";
import { api_post } from "@/services/api_service";
import { apply_api_error } from "@/shared/utils/form_utils";

export default function TrackPage() {
  const router = useRouter();
  const toast = use_toast();
  const [number, set_number] = useState("");
  const [contact, set_contact] = useState("");
  const [errors, set_errors] = useState<Record<string, string>>({});
  const [busy, set_busy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    set_busy(true);
    set_errors({});
    try {
      const result = await api_post<{ token: string }>("/shop/track", { number, contact_number: contact });
      await router.push(`/order/${result.token}`);
    } catch (error) {
      apply_api_error(error, set_errors, toast);
    } finally {
      set_busy(false);
    }
  }

  return (
    <PublicLayout>
      <div className="narrow_frame">
        <BackLink href="/" />
        <PageHead title="Track Order" subtitle="Enter your T.N. and contact number." />
        <form className="card" onSubmit={(event) => void submit(event)} noValidate>
          <TextField label="T.N. (Like T-014)" value={number} onChange={set_number} error={errors.number} autoCapitalize="characters" />
          <TextField label="Contact Number" type="tel" value={contact} onChange={set_contact} error={errors.contact_number} />
          <Button type="submit" variant="primary" icon="search" loading={busy}>Find My Order</Button>
        </form>
      </div>
    </PublicLayout>
  );
}
