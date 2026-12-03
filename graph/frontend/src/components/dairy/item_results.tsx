import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, MapPinned, Phone, Store as StoreIcon } from 'lucide-react';
import { EmptyState, Skeleton } from '../ui/feedback';
import { Stars } from '../ui/stars';
import { stock_label, type DairyItemResult, type DairyMatch } from '../../lib/dairy';
import { format_distance, format_duration, format_price } from '../../lib/format';
import { item_color } from '../../lib/item_colors';

interface ItemBlockProps {
  index: number;
  result: DairyItemResult | undefined;
  loading: boolean;
  selected_store: string | null;
  has_origin: boolean;
  on_select: (store_id: string) => void;
}

const COLLAPSED = 3;

function MatchOption({ match, quantity, active, has_origin, on_select }: { match: DairyMatch; quantity: number; active: boolean; has_origin: boolean; on_select: () => void }) {
  return (
    <li>
      <div className={`match-option${active ? ' match-option-active' : ''}`}>
        <button type="button" className="match-main" aria-pressed={active} onClick={on_select}>
          <span className="match-store">
            <StoreIcon size={16} aria-hidden="true" />
            <span className="match-store-name">{match.store.name}</span>
            <span className={`badge ${match.store.isOpen ? 'badge-success' : ''}`}>{match.store.isOpen ? 'Open' : 'Closed'}</span>
          </span>
          <span className="match-product">
            {[match.productName, match.brand, match.sizeLabel].filter(Boolean).join(' · ')}
          </span>
          <span className="match-numbers">
            <strong>{format_price(match.total)}</strong>
            <span className="match-muted">{quantity > 1 ? `${format_price(match.price)} Each` : 'Total'}</span>
            <span className={match.enough ? 'match-stock' : 'match-stock match-stock-low'}>{stock_label(match, quantity)}</span>
          </span>
          {has_origin && match.distanceM !== null && (
            <span className="match-trip">
              <MapPinned size={14} aria-hidden="true" />
              {format_distance(match.distanceM)}
              <Clock size={14} aria-hidden="true" />
              {format_duration(match.durationS)}
              {!match.routed && <span className="match-muted">Estimated</span>}
            </span>
          )}
        </button>
        <div className="match-links">
          {match.store.phone && (
            <a className="btn btn-ghost btn-sm" href={`tel:${match.store.phone}`} aria-label={`Call ${match.store.name}`}>
              <Phone size={16} aria-hidden="true" />
              Call
            </a>
          )}
          <Link className="btn btn-ghost btn-sm" to={`/store/${match.store.id}`}>
            View Store
          </Link>
          {match.store.reviewCount > 0 && <Stars value={match.store.averageRating} size={14} />}
        </div>
      </div>
    </li>
  );
}

export function ItemBlock({ index, result, loading, selected_store, has_origin, on_select }: ItemBlockProps) {
  const [expanded, set_expanded] = useState(false);
  if (!result && !loading) return null;
  const style = { ['--item-color' as string]: item_color(index) };

  return (
    <section className="item-block" style={style} aria-busy={loading}>
      <header className="item-head">
        <span className="list-index" aria-hidden="true">
          {index + 1}
        </span>
        <h3>{result?.name ?? 'Searching'}</h3>
        {result && <span className="item-qty">Qty {result.quantity}</span>}
        {result && <span className="item-count">{result.total === 1 ? '1 Seller' : `${result.total} Sellers`}</span>}
      </header>
      {loading && !result ? (
        <div className="item-loading">
          <Skeleton height="4.5rem" />
          <Skeleton height="4.5rem" />
        </div>
      ) : result && result.matches.length === 0 ? (
        <EmptyState icon={<StoreIcon size={28} />} title="No Sellers Found" message={`No seller has ${result.name} in stock.`} />
      ) : result ? (
        <>
          <ul className="match-options">
            {result.matches.slice(0, expanded ? result.matches.length : COLLAPSED).map(match => (
              <MatchOption key={match.store.id} match={match} quantity={result.quantity} active={selected_store === match.store.id} has_origin={has_origin} on_select={() => on_select(match.store.id)} />
            ))}
          </ul>
          {result.matches.length > COLLAPSED && (
            <button type="button" className="btn btn-ghost btn-sm item-more" onClick={() => set_expanded(value => !value)}>
              {expanded ? 'Show Fewer' : `Show ${result.matches.length - COLLAPSED} More`}
            </button>
          )}
        </>
      ) : null}
    </section>
  );
}

interface OverallSummaryProps {
  rows: { name: string; match: DairyMatch | null; quantity: number }[];
}

export function OverallSummary({ rows }: OverallSummaryProps) {
  const found = rows.filter(row => row.match);
  if (rows.length === 0) return null;
  const sellers = new Set(found.map(row => row.match!.store.id)).size;
  const cost = found.reduce((sum, row) => sum + row.match!.total, 0);
  const distance = found.reduce((sum, row) => sum + (row.match!.distanceM ?? 0), 0);
  const has_distance = found.some(row => row.match!.distanceM !== null);
  return (
    <section className="dairy-card dairy-overall" aria-label="Summary">
      <dl className="overall-stats">
        <div>
          <dt>Items Found</dt>
          <dd>
            {found.length} of {rows.length}
          </dd>
        </div>
        <div>
          <dt>Sellers</dt>
          <dd>{sellers}</dd>
        </div>
        <div>
          <dt>Total Cost</dt>
          <dd>{format_price(cost)}</dd>
        </div>
        {has_distance && (
          <div>
            <dt>Trip Total</dt>
            <dd>{format_distance(distance)}</dd>
          </div>
        )}
      </dl>
    </section>
  );
}
