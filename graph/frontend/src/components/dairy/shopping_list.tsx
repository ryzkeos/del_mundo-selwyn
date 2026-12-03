import { Plus, Search, ShoppingBasket, Trash2 } from 'lucide-react';
import { Spinner } from '../ui/feedback';
import { TextField } from '../ui/field';
import { new_item, type ListItem } from '../../lib/dairy';
import { item_color } from '../../lib/item_colors';

export const ITEM_SUGGESTIONS = ['Fresh Milk', 'Cheese', 'Yogurt', 'Butter', 'Cream', 'Ice Cream', 'Evaporated Milk', 'Condensed Milk', 'Powdered Milk', 'Chocolate Milk', 'Kesong Puti', 'Mozzarella'];

interface ShoppingListProps {
  items: ListItem[];
  errors: Record<string, string>;
  busy: Set<string>;
  on_change: (items: ListItem[]) => void;
  on_find: (ids: string[]) => void;
}

export function ShoppingList({ items, errors, busy, on_change, on_find }: ShoppingListProps) {
  const update = (id: string, patch: Partial<ListItem>) => on_change(items.map(item => (item.id === id ? { ...item, ...patch } : item)));
  const remove = (id: string) => on_change(items.length > 1 ? items.filter(item => item.id !== id) : [new_item()]);
  const any_busy = busy.size > 0;

  return (
    <section className="dairy-card" aria-labelledby="list_title">
      <header className="dairy-card-head">
        <span className="dairy-card-icon" aria-hidden="true">
          <ShoppingBasket size={20} />
        </span>
        <h2 id="list_title">Shopping List</h2>
        <span className="dairy-card-count">{items.length} of 10</span>
      </header>
      <datalist id="item_suggestions">
        {ITEM_SUGGESTIONS.map(name => (
          <option key={name} value={name} />
        ))}
      </datalist>
      <ol className="list-rows">
        {items.map((item, index) => (
          <li key={item.id} className="list-row" style={{ ['--item-color' as string]: item_color(index) }}>
            <span className="list-index" aria-hidden="true">
              {index + 1}
            </span>
            <TextField
              label="Item"
              list="item_suggestions"
              value={item.name}
              onChange={event => update(item.id, { name: event.target.value })}
              error={errors[item.id]}
              maxLength={80}
              wrapper_class="list-name"
              onKeyDown={event => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  on_find([item.id]);
                }
              }}
            />
            <TextField
              label="Qty"
              type="number"
              inputMode="numeric"
              min="1"
              max="1000"
              step="1"
              value={item.quantity}
              onChange={event => update(item.id, { quantity: event.target.value })}
              wrapper_class="list-qty"
            />
            <button type="button" className="btn btn-route btn-sm list-find" disabled={busy.has(item.id)} onClick={() => on_find([item.id])} aria-label={`Find ${item.name || `Item ${index + 1}`}`}>
              {busy.has(item.id) ? <Spinner label="Finding" /> : <Search size={16} aria-hidden="true" />}
              Find
            </button>
            <button type="button" className="icon-btn list-remove" aria-label={`Remove ${item.name || `Item ${index + 1}`}`} onClick={() => remove(item.id)}>
              <Trash2 size={18} aria-hidden="true" />
            </button>
          </li>
        ))}
      </ol>
      <div className="dairy-card-actions dairy-card-actions-split">
        <button type="button" className="btn btn-outline" disabled={items.length >= 10} onClick={() => on_change([...items, new_item()])}>
          <Plus size={18} aria-hidden="true" />
          Add Item
        </button>
        <button type="button" className="btn btn-primary" disabled={any_busy} onClick={() => on_find(items.map(item => item.id))}>
          {any_busy ? <Spinner label="Finding" /> : <Search size={18} aria-hidden="true" />}
          {any_busy ? 'Finding' : 'Find All Items'}
        </button>
      </div>
    </section>
  );
}
