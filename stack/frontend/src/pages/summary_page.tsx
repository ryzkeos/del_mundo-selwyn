import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AsyncView } from '../components/async_view';
import { BackButton } from '../components/back_button';
import { EmptyState } from '../components/empty_state';
import { PageHead } from '../components/page_head';
import { TrashIcon } from '../components/icons';
import { CardGridSkeleton } from '../components/skeleton';
import { use_picks } from '../context/picks_context';
import { use_ui } from '../context/ui_context';
import { use_async } from '../hooks/use_async';
import { use_document_title } from '../hooks/use_document_title';
import { api } from '../lib/api';
import { format_date, format_day, format_grams, format_money, plural } from '../lib/format';
import { load_saved, store_saved, type SavedSummary } from '../lib/saved_summaries';

export function SummaryPage() {
  const navigate = useNavigate();
  const { notify, confirm } = use_ui();
  const { picks, replace, toggle, clear } = use_picks();
  const [saved, set_saved] = useState<SavedSummary[]>(() => load_saved());
  const key = picks.join(',');
  const state = use_async(() => (picks.length === 0 ? Promise.resolve([]) : api.get_summary(picks)), [key]);
  use_document_title('Summary');

  const save = () => {
    const entry: SavedSummary = { id: crypto.randomUUID(), saved_at: new Date().toISOString(), product_ids: picks };
    set_saved(store_saved([entry, ...saved]));
    notify('Saved', 'success');
  };

  const remove_saved = async (entry: SavedSummary) => {
    const accepted = await confirm({ title: 'Delete Saved Summary', message: 'Delete this saved summary?', confirm_label: 'Delete' });
    if (!accepted) return;
    set_saved(store_saved(saved.filter((item) => item.id !== entry.id)));
    notify('Summary Deleted', 'success');
  };

  return (
    <>
      <BackButton />
      <PageHead title="Summary" subtitle="Everything you picked on the dairy board." />
      <AsyncView state={state} skeleton={<CardGridSkeleton count={2} />}>
        {(products) => {
          if (products.length === 0) {
            return (
              <EmptyState
                title="Nothing Picked"
                message="Star some products on the dairy board first."
                action={
                  <button type="button" className="button button_primary" onClick={() => navigate('/browse')}>
                    Go To Board
                  </button>
                }
              />
            );
          }
          const total = products.reduce((sum, product) => sum + (product.price_php ?? 0), 0);
          const categories = [...new Set(products.map((product) => product.category_name))];
          return (
            <>
              <dl className="info_grid">
                <div className="info_item">
                  <dt>Products</dt>
                  <dd>{products.length}</dd>
                </div>
                <div className="info_item">
                  <dt>Categories</dt>
                  <dd>{categories.length}</dd>
                </div>
                <div className="info_item">
                  <dt>Total Price</dt>
                  <dd>{format_money(total)}</dd>
                </div>
              </dl>
              {categories.map((category) => (
                <section key={category} className="section" aria-label={category}>
                  <h2 className="section_title">{category}</h2>
                  <div className="table_wrap">
                    <table className="data_table summary_table">
                      <thead>
                        <tr>
                          <th scope="col">Product</th>
                          <th scope="col">Brand</th>
                          <th scope="col">Pack</th>
                          <th scope="col">Price</th>
                          <th scope="col">Stock</th>
                          <th scope="col">Next Expiry</th>
                          <th scope="col">
                            <span className="visually_hidden">Remove</span>
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {products
                          .filter((product) => product.category_name === category)
                          .map((product) => (
                            <tr key={product.id}>
                              <td className="cell_truncate" title={product.name}>
                                <Link to={`/products/${product.id}`}>{product.name}</Link>
                              </td>
                              <td className="cell_truncate" title={product.brand_name}>
                                {product.brand_name}
                              </td>
                              <td>{format_grams(product.pack_size_g)}</td>
                              <td>{format_money(product.price_php)}</td>
                              <td>{plural(product.stock, 'pack')}</td>
                              <td>{product.next_expiry ? format_day(product.next_expiry) : '—'}</td>
                              <td>
                                <button type="button" className="icon_button" aria-label={`Remove ${product.name}`} onClick={() => toggle(product.id)}>
                                  <TrashIcon />
                                </button>
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              ))}
              <div className="page_actions summary_actions">
                <button type="button" className="button button_primary" onClick={save}>
                  Save Summary
                </button>
                <button type="button" className="button" onClick={clear}>
                  Clear Picks
                </button>
              </div>
            </>
          );
        }}
      </AsyncView>

      <section className="section" aria-labelledby="saved_heading">
        <h2 id="saved_heading" className="section_title">
          Saved
        </h2>
        {saved.length === 0 ? (
          <EmptyState title="Nothing Saved" message="Press Save Summary to keep a copy on this device." />
        ) : (
          <ul className="saved_list">
            {saved.map((entry) => (
              <li key={entry.id} className="saved_row">
                <span className="saved_main">
                  <strong>{format_date(entry.saved_at)}</strong>
                  <span className="saved_sub">{plural(entry.product_ids.length, 'product')}</span>
                </span>
                <button type="button" className="button" onClick={() => replace(entry.product_ids)}>
                  Open
                </button>
                <button type="button" className="icon_button" aria-label="Delete saved summary" onClick={() => void remove_saved(entry)}>
                  <TrashIcon />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
