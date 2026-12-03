import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AsyncView } from '../components/async_view';
import { BackButton } from '../components/back_button';
import { EmptyState } from '../components/empty_state';
import { FormModal } from '../components/form_modal';
import { PlusIcon } from '../components/icons';
import { PageHead } from '../components/page_head';
import { CardGridSkeleton } from '../components/skeleton';
import { use_auth } from '../context/auth_context';
import { use_ui } from '../context/ui_context';
import { use_async } from '../hooks/use_async';
import { use_document_title } from '../hooks/use_document_title';
import { api } from '../lib/api';
import {
  brand_fields, brand_initial, brand_payload,
  category_fields, category_initial, category_payload,
  product_fields, product_initial, product_payload,
} from '../lib/forms';

type Dialog = 'category' | 'brand' | 'product' | null;

export function InputPage() {
  const { is_admin, is_ready } = use_auth();
  const { notify } = use_ui();
  const board = use_async(() => (is_admin ? api.list_categories() : Promise.resolve([])), [is_admin]);
  const [category_id, set_category_id] = useState('');
  const [brand_id, set_brand_id] = useState('');
  const [dialog, set_dialog] = useState<Dialog>(null);
  const [added, set_added] = useState<{ id: string; name: string } | null>(null);
  const detail = use_async(() => (category_id ? api.get_category(category_id) : Promise.resolve(null)), [category_id]);
  use_document_title('Input Info');

  if (!is_ready) return null;
  if (!is_admin) {
    return (
      <>
        <BackButton />
        <EmptyState title="Admins Only" message="Only an admin can input new information." />
      </>
    );
  }

  const brands = detail.data?.brands ?? [];

  return (
    <>
      <BackButton />
      <PageHead title="Input Info" subtitle="Add a category, a brand or a product to the system." />
      <AsyncView state={board} skeleton={<CardGridSkeleton count={2} />}>
        {(categories) => (
          <section className="section input_panel" aria-label="Input info">
            <div className="input_steps">
              <div className="input_step">
                <label htmlFor="input_category">1. Category</label>
                <select
                  id="input_category"
                  value={category_id}
                  onChange={(event) => {
                    set_category_id(event.target.value);
                    set_brand_id('');
                  }}
                >
                  <option value="">Choose a category</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
                <button type="button" className="button" onClick={() => set_dialog('category')}>
                  <PlusIcon />
                  New Category
                </button>
              </div>
              <div className="input_step">
                <label htmlFor="input_brand">2. Brand</label>
                <select id="input_brand" value={brand_id} disabled={!category_id} onChange={(event) => set_brand_id(event.target.value)}>
                  <option value="">{category_id ? 'Choose a brand' : 'Pick a category first'}</option>
                  {brands.map((brand) => (
                    <option key={brand.id} value={brand.id}>
                      {brand.name}
                    </option>
                  ))}
                </select>
                <button type="button" className="button" disabled={!category_id} onClick={() => set_dialog('brand')}>
                  <PlusIcon />
                  New Brand
                </button>
              </div>
              <div className="input_step">
                <span className="input_label">3. Product</span>
                <button type="button" className="button button_primary" disabled={!brand_id} onClick={() => set_dialog('product')}>
                  <PlusIcon />
                  New Product
                </button>
              </div>
            </div>
            {added && (
              <p className="input_done" role="status">
                Saved. <Link to={`/products/${added.id}`}>Open {added.name}</Link> to add its batches.
              </p>
            )}
          </section>
        )}
      </AsyncView>

      {dialog === 'category' && (
        <FormModal
          title="Add Category"
          fields={category_fields}
          initial={category_initial(null)}
          submit_label="Add Category"
          on_submit={async (values) => {
            await api.save('categories', null, category_payload(values));
            notify('Category Added', 'success');
            board.reload();
          }}
          on_close={() => set_dialog(null)}
        />
      )}
      {dialog === 'brand' && category_id && (
        <FormModal
          title="Add Brand"
          fields={brand_fields}
          initial={brand_initial(null)}
          submit_label="Add Brand"
          on_submit={async (values) => {
            await api.save('brands', null, brand_payload(values, category_id));
            notify('Brand Added', 'success');
            detail.reload();
          }}
          on_close={() => set_dialog(null)}
        />
      )}
      {dialog === 'product' && brand_id && (
        <FormModal
          title="Add Product"
          fields={product_fields(brands)}
          initial={product_initial(null, brand_id)}
          submit_label="Add Product"
          on_submit={async (values) => {
            const created = await api.save('products', null, product_payload(values));
            set_added({ id: created.id, name: values.name ?? 'the product' });
            notify('Product Added', 'success');
          }}
          on_close={() => set_dialog(null)}
        />
      )}
    </>
  );
}
