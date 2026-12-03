import { Link, useNavigate } from 'react-router-dom';
import { AsyncView } from '../components/async_view';
import { EmptyState } from '../components/empty_state';
import { ArrowRightIcon, StarIcon } from '../components/icons';
import { PageHead } from '../components/page_head';
import { CardGridSkeleton } from '../components/skeleton';
import { StackTrail } from '../components/stack_trail';
import { use_auth } from '../context/auth_context';
import { use_picks } from '../context/picks_context';
import { use_async } from '../hooks/use_async';
import { use_document_title } from '../hooks/use_document_title';
import { api } from '../lib/api';
import { format_money, plural } from '../lib/format';

export function BoardPage() {
  const navigate = useNavigate();
  const { is_admin } = use_auth();
  const { picks, has, toggle, clear } = use_picks();
  const state = use_async(() => api.get_board(), []);
  use_document_title('Dairy Board');

  return (
    <>
      <StackTrail levels={[{ label: 'Dairy Board' }]} />
      <PageHead title="Dairy Board" subtitle="Star the products you want, then press OK for a summary." />
      <AsyncView state={state} skeleton={<CardGridSkeleton />}>
        {(columns) =>
          columns.length === 0 ? (
            <EmptyState
              title="No Dairy Yet"
              message={is_admin ? 'Press Next to add the first category and product.' : 'Nothing has been added yet. Please check back later.'}
            />
          ) : (
            <ul className="board">
              {columns.map(({ category, products }) => (
                <li key={category.id} className="board_column">
                  <Link to={`/categories/${category.id}`} className="board_head" title={category.name}>
                    <span className="board_head_name">{category.name}</span>
                    <span className="board_head_meta">{`${plural(category.brand_count, 'brand')} · ${plural(category.product_count, 'product')}`}</span>
                  </Link>
                  {products.length === 0 ? (
                    <p className="board_empty">No products yet.</p>
                  ) : (
                    <ul className="board_items">
                      {products.map((product) => (
                        <li key={product.id} className={`board_item${has(product.id) ? ' board_item_picked' : ''}`}>
                          <button
                            type="button"
                            className="board_pick"
                            aria-pressed={has(product.id)}
                            aria-label={`${has(product.id) ? 'Remove' : 'Pick'} ${product.name}`}
                            onClick={() => toggle(product.id)}
                          >
                            <StarIcon filled={has(product.id)} />
                          </button>
                          <Link to={`/products/${product.id}`} className="board_item_main" title={product.name}>
                            <span className="board_item_name">{product.name}</span>
                            <span className="board_item_sub">{`${product.brand_name} · ${format_money(product.price_php)}`}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          )
        }
      </AsyncView>
      <div className="board_bar" role="region" aria-label="Your picks">
        <span className="board_bar_count" aria-live="polite">
          {plural(picks.length, 'product')} picked
        </span>
        <div className="board_bar_actions">
          {picks.length > 0 && (
            <button type="button" className="button" onClick={clear}>
              Clear
            </button>
          )}
          <button type="button" className="button button_primary" disabled={picks.length === 0} onClick={() => navigate('/summary')}>
            OK
          </button>
          {is_admin && (
            <button type="button" className="button" onClick={() => navigate('/input')}>
              Next
              <ArrowRightIcon />
            </button>
          )}
        </div>
      </div>
    </>
  );
}
